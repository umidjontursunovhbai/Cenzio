import WidgetKit
import SwiftUI
import AppIntents

// MARK: - Lightweight mirror types for decoding app data

private let appGroupID = "group.ai.humblebee.smartspend"

private struct WUser: Codable {
    let currency: String
}

private struct WCategory: Codable {
    let id: UUID
    let iconSystemName: String
}

private struct WArchivedExpense: Codable {
    let id: UUID
}

private struct WMonthlySalary: Codable {
    let month: Int
    let year: Int
    let amount: Double
    let currency: String?
}

// MARK: - Language

/// The language picked in the app's Settings, or the iPhone's when none is picked.
var widgetLanguage: String {
    UserDefaults(suiteName: appGroupID)?.string(forKey: "appLanguage")
        ?? Bundle.main.preferredLocalizations.first ?? "en"
}

func widgetText(_ key: String) -> String {
    let bundle = Bundle.main.path(forResource: widgetLanguage, ofType: "lproj").flatMap(Bundle.init(path:)) ?? .main
    return bundle.localizedString(forKey: key, value: nil, table: nil)
}

// MARK: - Timeline Entry

struct SmartSpendEntry: TimelineEntry {
    let date: Date
    let monthTotal: Double
    let currencyCode: String
    let money: DayMoney
    let week: SpendingWeek
    let usuals: [UsualTile]
    let bills: ComingBills

    /// A one-tap tile. `undoId` is the expense it has just added.
    struct UsualTile {
        let usual: UsualExpense
        let icon: String
        let undoId: UUID?
    }

    static var placeholder: SmartSpendEntry {
        SmartSpendEntry(
            date: .now,
            monthTotal: 350.00,
            currencyCode: "USD",
            money: .sample(plan: 60, spent: 17.50),
            week: .sample([33, 25, 55, 70, 19, 41, 17.50]),
            usuals: UsualTile.samples(amounts: [12, 9, 36]),
            bills: .sample(amounts: [15, 24])
        )
    }
}

extension ComingBills {
    /// Two bills, 2 and 5 days from today.
    static func sample(amounts: [Double]) -> ComingBills {
        let today = Calendar.current.startOfDay(for: .now)
        let kinds = [("widget_sample_internet", 2), ("widget_sample_power", 5)]
        return ComingBills(zip(kinds, amounts).map { kind, amount in
            RecurringExpense(title: widgetText(kind.0), amount: amount, categoryId: UUID(), recurrenceType: .monthly,
                             startDate: Calendar.current.date(byAdding: .day, value: kind.1, to: today) ?? today)
        }, from: today)
    }
}

extension DayMoney {
    /// Sample for the widget gallery and previews: the last day of a month, so `plan` is the whole pool.
    static func sample(plan: Double, spent: Double) -> DayMoney {
        let day = Calendar.current.date(from: DateComponents(year: 2026, month: 1, day: 31, hour: 12)) ?? .now
        let expense = Expense(title: "", amount: spent, categoryId: UUID(), date: day)
        return DayMoney(on: day, income: plan, expenses: [expense], bills: [])
    }
}

extension SpendingWeek {
    /// One expense a day, today last.
    static func sample(_ amounts: [Double]) -> SpendingWeek {
        let now = Date.now
        let expenses = amounts.reversed().enumerated().filter { $0.element > 0 }.map { daysAgo, amount in
            Expense(title: "", amount: amount, categoryId: UUID(), date: Calendar.current.date(byAdding: .day, value: -daysAgo, to: now) ?? now)
        }
        return SpendingWeek(endingOn: now, expenses: expenses, withBills: true)
    }
}

extension SmartSpendEntry.UsualTile {
    static func samples(amounts: [Double], undo: Int? = nil) -> [Self] {
        let kinds = [("widget_sample_taxi", "truck"), ("widget_sample_lunch", "shopping-cart"), ("widget_sample_clothes", "shopping-bag")]
        return zip(kinds, amounts).enumerated().map { index, item in
            Self(usual: UsualExpense(title: widgetText(item.0.0), amount: item.1, categoryId: UUID()),
                 icon: item.0.1, undoId: index == undo ? UUID() : nil)
        }
    }
}

// MARK: - Timeline Provider

struct SmartSpendProvider: TimelineProvider {
    func placeholder(in context: Context) -> SmartSpendEntry { .placeholder }

    func getSnapshot(in context: Context, completion: @escaping (SmartSpendEntry) -> Void) {
        completion(context.isPreview ? .placeholder : StoredData(now: .now).entry(at: .now))
    }

    /// Now, when each Undo goes away, and the new day at midnight. The app reloads the
    /// widget on every save, so nothing else needs a planned reload.
    func getTimeline(in context: Context, completion: @escaping (Timeline<SmartSpendEntry>) -> Void) {
        let now = Date()
        let data = StoredData(now: now)
        let calendar = Calendar.current
        let midnight = calendar.date(byAdding: .day, value: 1, to: calendar.startOfDay(for: now)) ?? now.addingTimeInterval(86_400)
        let undoEnds = Set(data.undoEnds.filter { $0 > now && $0 < midnight }).sorted()
        completion(Timeline(entries: ([now] + undoEnds + [midnight]).map(data.entry), policy: .after(midnight)))
    }
}

/// What the app and the widget taps have saved, read once for all entries of a timeline.
private struct StoredData {
    private let expenses: [Expense]
    private let currencyCode: String
    private let categories: [UUID: WCategory]
    private let salaries: [WMonthlySalary]
    private let bills: [RecurringExpense]
    private let usuals: [(usual: UsualExpense, added: Expense?)]

    init(now: Date) {
        let defaults = UserDefaults(suiteName: appGroupID) ?? UserDefaults.standard
        func read<T: Decodable>(_ key: String) -> T? {
            defaults.data(forKey: key).flatMap { try? JSONDecoder().decode(T.self, from: $0) }
        }
        let stored: [Expense] = read("expenses") ?? []
        let archived: [WArchivedExpense] = read("archivedExpenses") ?? []
        let categoryList: [WCategory] = read("userCategories") ?? []
        let user: WUser? = read("user")
        currencyCode = user?.currency ?? "USD"
        salaries = read("monthlySalaries") ?? []
        bills = read("recurringExpenses") ?? []
        categories = Dictionary(categoryList.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })

        // Taps the app has not taken yet. The app may have saved one and not deleted its file.
        let inbox = WidgetInbox.live
        let known = Set(stored.map(\.id)).union(archived.map(\.id))
        expenses = stored + (inbox?.expenses() ?? []).filter { !known.contains($0.id) }

        // Picked without the new taps, so tiles do not change places under the finger.
        usuals = UsualExpense.pick(from: stored, categoryIds: Set(categories.keys), bills: bills, now: now).map { usual in
            let added = inbox?.undoable(usual, now: now)
            return (usual, added.flatMap { known.contains($0.id) ? nil : $0 })
        }
    }

    var undoEnds: [Date] {
        usuals.compactMap { $0.added?.date.addingTimeInterval(WidgetInbox.undoWindow) }
    }

    func entry(at date: Date) -> SmartSpendEntry {
        let calendar = Calendar.current
        let month = calendar.dateComponents([.year, .month], from: date)
        let startOfMonth = BudgetPeriodCalculator.monthInterval(containing: date).start

        // Expenses dated later than the entry are not spent yet; the Dashboard leaves them out too.
        let ofMonth = expenses.filter { $0.date >= startOfMonth && $0.date <= date }

        // A salary saved in another currency is not comparable, same as on the Dashboard.
        let income = salaries
            .first { $0.month == month.month && $0.year == month.year && $0.currency == currencyCode }?.amount ?? 0

        let money = DayMoney(on: date, income: income, expenses: expenses, bills: bills)
        return SmartSpendEntry(
            date: date,
            monthTotal: ofMonth.reduce(0) { $0 + $1.amount },
            currencyCode: currencyCode,
            money: money,
            // With a plan, bills are not today's spending, so the buildings leave them out too.
            week: SpendingWeek(endingOn: date, expenses: expenses, withBills: money.state == .noIncome),
            usuals: usuals.map { usual, added in
                let shown = added.map { $0.date.addingTimeInterval(WidgetInbox.undoWindow) > date } ?? false
                return SmartSpendEntry.UsualTile(
                    usual: usual, icon: categories[usual.categoryId]?.iconSystemName ?? "tag", undoId: shown ? added?.id : nil)
            },
            bills: ComingBills(bills, from: date)
        )
    }
}

// MARK: - Root Entry View (dispatches by size)

struct SmartSpendWidgetView: View {
    let entry: SmartSpendEntry
    @Environment(\.widgetFamily) private var family
    @Environment(\.widgetContentMargins) private var margins

    var body: some View {
        switch family {
        case .systemLarge:
            SunLargeView(entry: entry).containerBackground(for: .widget) { SunBackground(shape: .large, mood: entry.money.mood) }
        case .accessoryCircular:
            SunCircularView(entry: entry).containerBackground(.fill.tertiary, for: .widget)
        case .accessoryRectangular:
            SunRectangularView(entry: entry).padding(margins).containerBackground(.fill.tertiary, for: .widget)
        case .accessoryInline:
            SunInlineView(entry: entry).containerBackground(.fill.tertiary, for: .widget)
        case .systemMedium:
            SunMediumView(entry: entry).containerBackground(for: .widget) { SunBackground(shape: .medium, mood: entry.money.mood) }
        default:
            SunSmallView(entry: entry).containerBackground(for: .widget) { SunBackground(shape: .small, mood: entry.money.mood) }
        }
    }
}

// MARK: - Helpers

/// The whole amount in the app's language. So'm goes without its name, as it needs the room.
func sunAmount(_ amount: Double, code: String) -> String {
    let locale = Locale(identifier: widgetLanguage)
    if code == "UZS" {
        return amount.formatted(.number.precision(.fractionLength(0)).locale(locale))
    }
    let style = FloatingPointFormatStyle<Double>.Currency(code: code, locale: locale).presentation(.narrow)
    let isWhole = (amount * 100).rounded().truncatingRemainder(dividingBy: 100) == 0
    return amount.formatted(isWhole ? style.precision(.fractionLength(0)) : style)
}

/// "673K" for the round Lock Screen widget.
func shortAmount(_ amount: Double) -> String {
    if amount < 999.5 { return String(format: "%.0f", amount) }
    if amount < 999_500 { return String(format: "%.0fK", (amount / 1_000).rounded()) }
    return trimTrailingZero(String(format: "%.1fM", amount / 1_000_000))
}

private func trimTrailingZero(_ value: String) -> String {
    value
        .replacingOccurrences(of: ".0M", with: "M")
        .replacingOccurrences(of: ".0K", with: "K")
}

/// "today", "tomorrow", "in 5 days" in the app's language.
func dayText(_ day: Date, from now: Date) -> String {
    let formatter = RelativeDateTimeFormatter()
    formatter.locale = Locale(identifier: widgetLanguage)
    formatter.dateTimeStyle = .named
    let days = Calendar.current.dateComponents([.day], from: Calendar.current.startOfDay(for: now), to: day).day ?? 0
    return formatter.localizedString(from: DateComponents(day: days))
}

/// The app stores its own icon names; the widget has only SF Symbols.
/// Older categories hold an SF Symbol name already.
func symbolName(for icon: String) -> String {
    let symbols = [
        "tag": "tag.fill", "shopping-cart": "cart.fill", "shopping-bag": "bag.fill",
        "credit-card": "creditcard.fill", "banknotes": "banknote.fill", "home": "house.fill",
        "truck": "truck.box.fill", "building-storefront": "storefront.fill", "briefcase": "briefcase.fill",
        "academic-cap": "graduationcap.fill", "book-open": "book.fill", "musical-note": "music.note",
        "ticket": "ticket.fill", "heart": "heart.fill", "beaker": "flask.fill", "bolt": "bolt.fill",
        "fire": "flame.fill", "gift": "gift.fill", "cake": "birthday.cake.fill",
        "wrench": "wrench.adjustable.fill", "paint-brush": "paintbrush.fill", "phone": "phone.fill",
        "envelope": "envelope.fill", "flag": "flag.fill", "star": "star.fill"
    ]
    if let symbol = symbols[icon] { return symbol }
    return UIImage(systemName: icon) == nil ? "tag.fill" : icon
}

// MARK: - Widget Declaration

struct SmartSpendWidget: Widget {
    let kind = "SmartSpendWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: SmartSpendProvider()) { entry in
            SmartSpendWidgetView(entry: entry)
        }
        .configurationDisplayName("Cenzio")
        .description("Track your spending at a glance.")
        .supportedFamilies([
            .systemSmall, .systemMedium, .systemLarge,
            .accessoryCircular, .accessoryRectangular, .accessoryInline
        ])
        .contentMarginsDisabled()
    }
}

struct QuickAddWidget: Widget {
    static let kind = "CenzioQuickAddWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: Self.kind, provider: SmartSpendProvider()) { entry in
            QuickAddView(entry: entry)
                .containerBackground(for: .widget) { SunBackground(shape: .quickAdd, mood: entry.money.mood) }
        }
        .configurationDisplayName("Quick Add")
        .description("Save a usual expense with one tap.")
        .supportedFamilies([.systemMedium])
        .contentMarginsDisabled()
    }
}

struct BillsWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "CenzioBillsWidget", provider: SmartSpendProvider()) { entry in
            BillsWidgetView(entry: entry)
        }
        .configurationDisplayName("Next Bills")
        .description("See which bills are coming and when.")
        .supportedFamilies([.systemSmall, .systemMedium])
        .contentMarginsDisabled()
    }
}

private struct BillsWidgetView: View {
    let entry: SmartSpendEntry
    @Environment(\.widgetFamily) private var family

    var body: some View {
        if family == .systemMedium {
            BillsMediumView(entry: entry).containerBackground(for: .widget) { SunBackground(shape: .billsMedium) }
        } else {
            BillsSmallView(entry: entry).containerBackground(for: .widget) { SunBackground(shape: .billsSmall) }
        }
    }
}
