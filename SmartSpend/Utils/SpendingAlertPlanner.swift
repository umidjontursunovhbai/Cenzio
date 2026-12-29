import Foundation

/// How the user's data changed. Only an expense the user or a bill has just added may send an alert;
/// imports, sync and budget edits only update what is already known.
enum SpendingChange {
    case entry, quiet
}

/// One message about this month's spending.
struct SpendingAlert: Equatable {
    enum Kind: String {
        /// Close to, or past, a category's budget.
        case near, over
        /// The whole month is well above the usual (see `UsualSpending`).
        case usual
    }

    let kind: Kind
    /// The budget's category; for `usual`, the one that grew most.
    let categoryId: UUID?
    /// Share of the budget used, or how much more than usual; rounded down.
    let percent: Int
    let key: String
}

/// Decides which spending alert to send, and remembers what was already said this month.
enum SpendingAlertPlanner {
    /// Alert key → when its message shows. A time still ahead means the message can be cancelled;
    /// one marked quietly gets the time it was marked.
    typealias Sent = [String: Date]

    struct Plan: Equatable {
        var send: SpendingAlert?
        /// Messages that are no longer true: pending ones must not show, shown ones go away.
        var cancel: [String] = []
        var sent: Sent
    }

    /// The same levels as the Budgets screen.
    static let nearShare = 0.8
    /// Sums of cents can miss a round number by a tiny fraction.
    private static let tolerance = 0.005

    static func plan(
        _ change: SpendingChange,
        expenses: [Expense],
        limits: [UUID: Double],
        /// Nil when there is nothing to compare with.
        usual: UsualSpending?,
        sent: Sent,
        delay: TimeInterval,
        now: Date = Date(),
        calendar: Calendar = .current
    ) -> Plan {
        let month = BudgetPeriodCalculator.monthInterval(containing: now, calendar: calendar)
        let spent = BudgetPeriodCalculator.totalsByCategory(for: expenses, in: month)
        let prefix = monthPrefix(now, calendar: calendar)

        var active: [String: SpendingAlert] = [:]
        for (id, limit) in limits where limit > 0 {
            let amount = spent[id] ?? 0
            guard amount >= limit * nearShare - tolerance else { continue }
            // Capped first: `Int` traps on a value it cannot hold, and amounts have no upper limit.
            let percent = Int(min((amount + tolerance) / limit * 100, 9_999).rounded(.down))
            func add(_ kind: SpendingAlert.Kind) {
                let key = "\(prefix)/\(kind.rawValue)/\(id.uuidString)"
                active[key] = SpendingAlert(kind: kind, categoryId: id, percent: percent, key: key)
            }
            add(.near)
            if amount > limit + tolerance { add(.over) }
        }

        let usualKey = "\(prefix)/\(SpendingAlert.Kind.usual.rawValue)"
        if let usual, usual.isHigh {
            active[usualKey] = SpendingAlert(kind: .usual, categoryId: usual.grewMost, percent: usual.percentMore, key: usualKey)
        }

        // Keys of past months are forgotten without touching their messages.
        let known = sent.filter { $0.key.hasPrefix(prefix + "/") }
        var plan = Plan(sent: known.filter { active[$0.key] != nil })
        plan.cancel = known.keys.filter { active[$0] == nil }
        // The usual total grows day by day, so this alert could switch off and on by itself.
        // Once shown, it is over only when spending is back at the usual.
        // Without a comparison (iCloud is still syncing) nothing changes.
        if let shownAt = known[usualKey], active[usualKey] == nil,
           usual.map({ shownAt <= now && $0.now > $0.usual }) ?? true {
            plan.sent[usualKey] = shownAt
            plan.cancel.removeAll { $0 == usualKey }
        }

        let new = active.values.filter { known[$0.key] == nil }
        new.forEach { plan.sent[$0.key] = now }
        guard change == .entry, let alert = new.min(by: isMoreUrgent) else {
            plan.cancel.sort()
            return plan
        }

        plan.send = alert
        // The month's alert and a budget's do not replace each other: the one that lost is
        // said at the next expense, if it is still true.
        for other in new where (other.kind == .usual) != (alert.kind == .usual) { plan.sent[other.key] = nil }
        plan.sent[alert.key] = now.addingTimeInterval(delay)
        if alert.kind == .over, let category = alert.categoryId {
            // "Over" replaces this category's earlier "close to the limit".
            let near = "\(prefix)/\(SpendingAlert.Kind.near.rawValue)/\(category.uuidString)"
            if known[near] != nil {
                plan.cancel.append(near)
                plan.sent[near] = now
            }
        }
        plan.cancel.sort()
        return plan
    }

    /// Over, then usual, then near; then the one furthest along. The key keeps ties stable.
    private static func isMoreUrgent(_ a: SpendingAlert, _ b: SpendingAlert) -> Bool {
        let order: [SpendingAlert.Kind] = [.over, .usual, .near]
        if a.kind != b.kind { return order.firstIndex(of: a.kind)! < order.firstIndex(of: b.kind)! }
        if a.percent != b.percent { return a.percent > b.percent }
        return a.key < b.key
    }

    private static func monthPrefix(_ date: Date, calendar: Calendar) -> String {
        let parts = calendar.dateComponents([.year, .month], from: date)
        return String(format: "%04d-%02d", parts.year ?? 0, parts.month ?? 0)
    }
}
