import Foundation

/// This month so far against what the user usually spends by the same day.
/// "Usually" is the middle value of the last 3 full months, so one strange month does not move it.
struct UsualSpending: Equatable {
    /// This month's total through today, and the usual total by this day.
    let now: Double
    let usual: Double
    let isHigh: Bool
    /// The category that rose most over its own usual; nil when none rose.
    let grewMost: UUID?

    /// How much more than usual, in percent, rounded down.
    var percentMore: Int { Int(((now / usual - 1) * 100 + 1e-9).rounded(.down)) }

    private static let monthsBack = 3
    private static let monthsNeeded = 2
    /// A month with fewer expenses was hardly written down.
    private static let expensesNeeded = 5
    private static let highRatio = 1.3
    /// The rise must also matter for the whole month; early days are small and noisy.
    private static let shareOfFullMonth = 0.1
    /// Beyond this the amounts are most likely in different currencies.
    private static let comparableRatio = 10.0

    private struct Month {
        let start: Date
        /// The end of the same day of the month (the month's end when it is shorter).
        let cut: Date
        let end: Date
        var count = 0
        var total = 0.0
        var toDate = 0.0
        var largestToDate = 0.0
        var toDateByCategory: [UUID: Double] = [:]
        var largestByCategory: [UUID: Double] = [:]

        mutating func add(_ expense: Expense) {
            count += 1
            total += expense.amount
            largestByCategory[expense.categoryId] = max(largestByCategory[expense.categoryId] ?? 0, expense.amount)
            guard expense.date < cut else { return }
            toDate += expense.amount
            largestToDate = max(largestToDate, expense.amount)
            toDateByCategory[expense.categoryId, default: 0] += expense.amount
        }
    }

    /// Nil without enough history to compare with.
    init?(expenses: [Expense], on date: Date, calendar: Calendar = .current) {
        let thisStart = BudgetPeriodCalculator.monthInterval(containing: date, calendar: calendar).start
        let day = calendar.component(.day, from: date)
        // Newest first: this month, then the 3 before it.
        var months: [Month] = (0...Self.monthsBack).compactMap { back in
            guard let start = calendar.date(byAdding: .month, value: -back, to: thisStart),
                  let end = calendar.date(byAdding: .month, value: 1, to: start),
                  let cut = calendar.date(byAdding: .day, value: day, to: start) else { return nil }
            return Month(start: start, cut: min(cut, end), end: end)
        }
        guard months.count == Self.monthsBack + 1 else { return nil }
        let oldest = months[Self.monthsBack].start, newest = months[0].cut
        for expense in expenses where expense.date >= oldest && expense.date < newest {
            guard let index = months.firstIndex(where: { expense.date >= $0.start }) else { continue }
            months[index].add(expense)
        }

        let current = months[0]
        let past = months.dropFirst().filter { $0.count >= Self.expensesNeeded }
        guard past.count >= Self.monthsNeeded else { return nil }
        let usual = Self.median(past.map(\.toDate))
        guard usual > 0 else { return nil }

        func isHigh(_ amount: Double, over base: Double) -> Bool { amount >= base * Self.highRatio - 0.005 }

        // Rent paid a few days early: the largest expense is left out on both sides.
        let withoutLargest = isHigh(current.toDate - current.largestToDate,
                                    over: Self.median(past.map { $0.toDate - $0.largestToDate }))
        // One big purchase: the largest expense that no past month had anything like in its category.
        // Smaller ones cannot make the month high by themselves.
        let matters = Self.median(past.map(\.total)) * Self.shareOfFullMonth
        let oneOff = expenses.reduce(0.0) { largest, expense in
            guard expense.amount > largest, expense.amount >= matters, expense.date >= current.start, expense.date < current.cut,
                  !past.contains(where: { ($0.largestByCategory[expense.categoryId] ?? 0) >= expense.amount * 0.8 })
            else { return largest }
            return expense.amount
        }

        now = current.toDate
        self.usual = usual
        self.isHigh = isHigh(current.toDate, over: usual)
            && current.toDate - usual >= matters
            && current.toDate <= usual * Self.comparableRatio
            && withoutLargest
            && isHigh(current.toDate - oneOff, over: usual)
        grewMost = current.toDateByCategory
            .map { id, amount in (id: id, rise: amount - Self.median(past.map { $0.toDateByCategory[id] ?? 0 })) }
            .filter { $0.rise > 0 }
            .max { ($0.rise, $0.id.uuidString) < ($1.rise, $1.id.uuidString) }?.id
    }

    private static func median(_ values: [Double]) -> Double {
        let sorted = values.sorted()
        guard !sorted.isEmpty else { return 0 }
        let middle = sorted.count / 2
        return sorted.count.isMultiple(of: 2) ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle]
    }
}
