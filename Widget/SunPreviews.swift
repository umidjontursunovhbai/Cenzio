import SwiftUI
import WidgetKit

private extension SmartSpendEntry {
    static func sample(_ money: DayMoney, code: String = "UZS", usuals: [UsualTile] = [], bills: ComingBills = ComingBills([], from: .now)) -> SmartSpendEntry {
        SmartSpendEntry(date: .now, monthTotal: 6_300_000, currencyCode: code, money: money,
                        week: .sample([420_000, 310_000, 690_000, 880_000, 240_000, 512_000, money.spent]), usuals: usuals, bills: bills)
    }

    /// Morning, an expense, half spent, almost gone, over today, over this month, no income.
    static let day: [SmartSpendEntry] = [0, 84_000, 378_250, 665_720, 820_500]
        .map { sample(.sample(plan: 756_500, spent: $0)) } + [sample(overMonth), sample(noIncome)]

    static let overMonth: DayMoney = {
        let calendar = Calendar.current
        let day = calendar.date(from: DateComponents(year: 2026, month: 1, day: 31, hour: 12)) ?? .now
        let earlier = calendar.date(byAdding: .day, value: -5, to: day) ?? day
        return DayMoney(on: day, income: 1_000_000, expenses: [Expense(title: "", amount: 1_240_000, categoryId: UUID(), date: earlier)], bills: [])
    }()

    static let noIncome = DayMoney.sample(plan: 0, spent: 129_000)
    static let long = sample(.sample(plan: 987_654_321, spent: 123_456_789), usuals: UsualTile.samples(amounts: [12_345_678, 45_000, 180_000]))
    static let dollars = sample(.sample(plan: 1_234.56, spent: 84.20), code: "USD", usuals: UsualTile.samples(amounts: [12.5, 9, 36]))
}

#Preview("Small", as: .systemSmall) {
    SmartSpendWidget()
} timelineProvider: {
    PreviewDay()
}

#Preview("Medium", as: .systemMedium) {
    SmartSpendWidget()
} timelineProvider: {
    PreviewDay()
}

#Preview("Large", as: .systemLarge) {
    SmartSpendWidget()
} timeline: {
    let amounts: [Double] = [28_000, 45_000, 180_000]
    SmartSpendEntry.sample(.sample(plan: 756_500, spent: 84_000), usuals: SmartSpendEntry.UsualTile.samples(amounts: amounts), bills: .sample(amounts: [99_000]))
    SmartSpendEntry.sample(.sample(plan: 756_500, spent: 820_500), usuals: SmartSpendEntry.UsualTile.samples(amounts: amounts, undo: 0))
    SmartSpendEntry.sample(SmartSpendEntry.noIncome)
}

#Preview("Bills small", as: .systemSmall) {
    BillsWidget()
} timeline: {
    SmartSpendEntry.sample(SmartSpendEntry.noIncome, bills: .sample(amounts: [99_000, 120_000]))
    SmartSpendEntry.sample(SmartSpendEntry.noIncome)
}

#Preview("Bills medium", as: .systemMedium) {
    BillsWidget()
} timeline: {
    SmartSpendEntry.sample(SmartSpendEntry.noIncome, bills: .sample(amounts: [99_000, 120_000]))
    SmartSpendEntry.sample(SmartSpendEntry.noIncome, bills: .sample(amounts: [99_000]))
    SmartSpendEntry.sample(SmartSpendEntry.noIncome)
}

#Preview("Circular", as: .accessoryCircular) {
    SmartSpendWidget()
} timelineProvider: {
    PreviewDay()
}

#Preview("Rectangular", as: .accessoryRectangular) {
    SmartSpendWidget()
} timelineProvider: {
    PreviewDay()
}

#Preview("Inline", as: .accessoryInline) {
    SmartSpendWidget()
} timelineProvider: {
    PreviewDay()
}

#Preview("Quick add", as: .systemMedium) {
    QuickAddWidget()
} timeline: {
    let amounts: [Double] = [28_000, 45_000, 180_000]
    SmartSpendEntry.sample(.sample(plan: 756_500, spent: 84_000), usuals: SmartSpendEntry.UsualTile.samples(amounts: amounts))
    SmartSpendEntry.sample(.sample(plan: 756_500, spent: 112_000), usuals: SmartSpendEntry.UsualTile.samples(amounts: amounts, undo: 0))
    SmartSpendEntry.sample(.sample(plan: 756_500, spent: 820_500), usuals: SmartSpendEntry.UsualTile.samples(amounts: amounts))
    SmartSpendEntry.sample(SmartSpendEntry.noIncome, usuals: SmartSpendEntry.UsualTile.samples(amounts: [28_000]))
    SmartSpendEntry.sample(.sample(plan: 756_500, spent: 84_000))
    SmartSpendEntry.long
    SmartSpendEntry.dollars
}

private struct PreviewDay: TimelineProvider {
    func placeholder(in context: Context) -> SmartSpendEntry { .placeholder }

    func getSnapshot(in context: Context, completion: @escaping (SmartSpendEntry) -> Void) { completion(.placeholder) }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SmartSpendEntry>) -> Void) {
        let entries = (SmartSpendEntry.day + [.long, .dollars]).enumerated().map { index, entry in
            SmartSpendEntry(date: .now.addingTimeInterval(Double(index) * 3), monthTotal: entry.monthTotal, currencyCode: entry.currencyCode,
                            money: entry.money, week: entry.week, usuals: entry.usuals, bills: entry.bills)
        }
        completion(Timeline(entries: entries, policy: .never))
    }
}
