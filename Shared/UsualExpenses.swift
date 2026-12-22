import Foundation

/// An expense the owner repeats, offered as a one-tap tile on the widget.
struct UsualExpense: Equatable {
    let title: String
    let amount: Double
    let categoryId: UUID

    /// The most repeated title and amount of the last 60 days, one amount per title.
    /// Bills are left out: they are recorded by themselves.
    static func pick(
        from expenses: [Expense],
        categoryIds: Set<UUID>,
        bills: [RecurringExpense],
        now: Date = Date(),
        calendar: Calendar = .current,
        limit: Int = 3
    ) -> [UsualExpense] {
        struct Key: Hashable { let title: String, amount: Double, categoryId: UUID }
        func key(_ title: String, _ amount: Double, _ categoryId: UUID) -> Key {
            Key(title: normalized(title), amount: amount, categoryId: categoryId)
        }
        let start = calendar.date(byAdding: .day, value: -60, to: now) ?? now
        let billKeys = Set(bills.map { key($0.title, $0.amount, $0.categoryId) })
        let recent = expenses.filter {
            !$0.id.isBillCharge && $0.date >= start && $0.date <= now && $0.amount > 0 && categoryIds.contains($0.categoryId)
                && !normalized($0.title).isEmpty
        }
        let groups = Dictionary(grouping: recent) { key($0.title, $0.amount, $0.categoryId) }
            .filter { $0.value.count >= 3 && !billKeys.contains($0.key) }
            .compactMap { item in item.value.max { $0.date < $1.date }.map { (count: item.value.count, last: $0) } }
            .sorted { ($0.count, $0.last.date) > ($1.count, $1.last.date) }

        var titles = Set<String>()
        return groups.filter { titles.insert(normalized($0.last.title)).inserted }
            .prefix(limit)
            .map { UsualExpense(title: $0.last.title, amount: $0.last.amount, categoryId: $0.last.categoryId) }
    }

    private static func normalized(_ title: String) -> String {
        title.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
    }
}
