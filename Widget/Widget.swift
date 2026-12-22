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
    let name: String
    let iconSystemName: String
    let colorName: String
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
    let todayTotal: Double
    let monthTotal: Double
    let monthlySalary: Double
    let currencyCode: String
    let topCategories: [CategoryRow]
    let money: DayMoney
    let usuals: [UsualTile]

    /// A one-tap tile. `undoId` is the expense it has just added.
    struct UsualTile {
        let usual: UsualExpense
        let icon: String
        let undoId: UUID?
    }

    struct CategoryRow: Identifiable {
        let id: UUID
        let name: String
        let icon: String
        let colorName: String
        let amount: Double
    }

    static var placeholder: SmartSpendEntry {
        SmartSpendEntry(
            date: .now,
            todayTotal: 42.50,
            monthTotal: 350.00,
            monthlySalary: 1200.00,
            currencyCode: "USD",
            topCategories: [
                CategoryRow(id: UUID(), name: "Food", icon: "fork.knife", colorName: "systemGreen", amount: 120),
                CategoryRow(id: UUID(), name: "Transport", icon: "car.fill", colorName: "systemBlue", amount: 80),
                CategoryRow(id: UUID(), name: "Shopping", icon: "bag.fill", colorName: "systemPurple", amount: 65),
            ],
            money: .sample(plan: 60, spent: 17.50),
            usuals: UsualTile.samples(amounts: [12, 9, 36])
        )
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

        var totals: [UUID: Double] = [:]
        for expense in ofMonth { totals[expense.categoryId, default: 0] += expense.amount }
        let topCategories = totals
            .sorted { $0.value > $1.value }
            .compactMap { id, amount in
                categories[id].map {
                    SmartSpendEntry.CategoryRow(id: id, name: $0.name, icon: $0.iconSystemName, colorName: $0.colorName, amount: amount)
                }
            }
            .prefix(3)

        return SmartSpendEntry(
            date: date,
            todayTotal: ofMonth.filter { calendar.isDate($0.date, inSameDayAs: date) }.reduce(0) { $0 + $1.amount },
            monthTotal: ofMonth.reduce(0) { $0 + $1.amount },
            monthlySalary: income,
            currencyCode: currencyCode,
            topCategories: Array(topCategories),
            money: DayMoney(on: date, income: income, expenses: expenses, bills: bills),
            usuals: usuals.map { usual, added in
                let shown = added.map { $0.date.addingTimeInterval(WidgetInbox.undoWindow) > date } ?? false
                return SmartSpendEntry.UsualTile(
                    usual: usual, icon: categories[usual.categoryId]?.iconSystemName ?? "tag", undoId: shown ? added?.id : nil)
            }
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
            LargeWidgetView(entry: entry)
                .padding(margins)
                .containerBackground(.fill.tertiary, for: .widget)
        case .accessoryCircular:
            SunCircularView(entry: entry).containerBackground(.fill.tertiary, for: .widget)
        case .accessoryRectangular:
            SunRectangularView(entry: entry).padding(margins).containerBackground(.fill.tertiary, for: .widget)
        case .accessoryInline:
            SunInlineView(entry: entry).containerBackground(.fill.tertiary, for: .widget)
        case .systemMedium:
            SunMediumView(entry: entry).containerBackground(for: .widget) { SunBackground() }
        default:
            SunSmallView(entry: entry).containerBackground(for: .widget) { SunBackground() }
        }
    }
}

// MARK: - Home Screen: Large

struct LargeWidgetView: View {
    let entry: SmartSpendEntry

    private var budgetProgress: Double {
        guard entry.monthlySalary > 0 else { return 0 }
        return min(entry.monthTotal / entry.monthlySalary, 1.0)
    }

    private var remaining: Double {
        max(entry.monthlySalary - entry.monthTotal, 0)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                VStack(alignment: .leading, spacing: 3) {
                    WidgetTopLine(title: "Cenzio", icon: "wallet.pass.fill")
                    Text(monthYearString(entry.date))
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(.secondary)
                }
                Spacer()
                Button(intent: OpenAddExpenseIntent()) {
                    Label(widgetText("widget_add"), systemImage: "plus")
                        .font(.system(size: 13, weight: .semibold))
                        .labelStyle(.titleAndIcon)
                        .padding(.horizontal, 11)
                        .frame(height: 31)
                        .foregroundStyle(.white)
                        .background(Color.accentColor, in: Capsule())
                }
                .buttonStyle(.plain)
            }

            HStack(spacing: 14) {
                WidgetValueBlock(title: widgetText("widget_today"), value: widgetAmount(entry.todayTotal, code: entry.currencyCode))
                Divider().opacity(0.35)
                WidgetValueBlock(title: widgetText("widget_this_month"), value: widgetAmount(entry.monthTotal, code: entry.currencyCode))
            }

            VStack(alignment: .leading, spacing: 7) {
                HStack {
                    Text(widgetText("widget_budget"))
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(.secondary)
                    Spacer()
                    Text(entry.monthlySalary > 0 ? String(format: widgetText("widget_left"), widgetAmount(remaining, code: entry.currencyCode)) : widgetText("widget_salary_not_set_short"))
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                }
                WidgetProgressBar(progress: budgetProgress)
            }

            VStack(alignment: .leading, spacing: 9) {
                Text(widgetText("widget_top_categories"))
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(.secondary)

                if entry.topCategories.isEmpty {
                    Text(widgetText("widget_no_trends"))
                        .font(.system(size: 13, weight: .medium))
                        .foregroundStyle(.secondary)
                } else {
                    VStack(spacing: 7) {
                        ForEach(entry.topCategories.prefix(3)) { category in
                            WidgetCategoryLine(category: category, currencyCode: entry.currencyCode)
                        }
                    }
                }
            }

            Spacer(minLength: 0)
        }
        .padding(16)
    }
}

// MARK: - Home Screen Shared Components

private struct WidgetTopLine: View {
    let title: String
    let icon: String

    var body: some View {
        HStack(spacing: 7) {
            Image(systemName: icon)
                .font(.system(size: 13, weight: .semibold))
                .foregroundStyle(Color.accentColor)
            Text(title)
                .font(.system(size: 13, weight: .semibold))
                .foregroundStyle(.primary)
                .lineLimit(1)
                .minimumScaleFactor(0.75)
        }
    }
}

private struct WidgetValueBlock: View {
    let title: String
    let value: String

    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(title)
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(.secondary)
                .lineLimit(1)
            Text(value)
                .font(.system(size: 24, weight: .semibold, design: .rounded))
                .foregroundStyle(.primary)
                .minimumScaleFactor(0.5)
                .lineLimit(1)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

private struct WidgetProgressBar: View {
    let progress: Double

    private var safeProgress: Double {
        min(max(progress, 0), 1)
    }

    private var progressColor: Color {
        if safeProgress > 0.85 { return .red }
        if safeProgress > 0.65 { return .orange }
        return Color.accentColor
    }

    var body: some View {
        GeometryReader { proxy in
            ZStack(alignment: .leading) {
                Capsule()
                    .fill(.secondary.opacity(0.18))
                Capsule()
                    .fill(progressColor)
                    .frame(width: max(proxy.size.width * safeProgress, 5))
            }
        }
        .frame(height: 5)
    }
}

private struct WidgetCategoryLine: View {
    let category: SmartSpendEntry.CategoryRow
    let currencyCode: String

    var body: some View {
        HStack(spacing: 9) {
            Image(systemName: symbolName(for: category.icon))
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(colorFromName(category.colorName))
                .frame(width: 20)

            Text(category.name)
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(.primary)
                .lineLimit(1)

            Spacer(minLength: 8)

            Text(widgetAmount(category.amount, code: currencyCode))
                .font(.system(size: 13, weight: .semibold, design: .rounded))
                .foregroundStyle(.primary)
                .minimumScaleFactor(0.7)
                .lineLimit(1)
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

private func widgetAmount(_ amount: Double, code: String) -> String {
    let compact = compactAmountWithDecimal(amount)
    if code == "UZS" {
        return "\(compact) so'm"
    }
    return "\(currencySymbol(for: code))\(compact)"
}

private func compactAmountWithDecimal(_ amount: Double) -> String {
    let absAmount = abs(amount)
    if absAmount >= 1_000_000 {
        return trimTrailingZero(String(format: "%.1fM", amount / 1_000_000))
    }
    if absAmount >= 1_000 {
        return trimTrailingZero(String(format: "%.1fK", amount / 1_000))
    }
    return trimTrailingZero(String(format: "%.0f", amount))
}

private func trimTrailingZero(_ value: String) -> String {
    value
        .replacingOccurrences(of: ".0M", with: "M")
        .replacingOccurrences(of: ".0K", with: "K")
}

private func currencySymbol(for code: String) -> String {
    let formatter = NumberFormatter()
    formatter.numberStyle = .currency
    formatter.currencyCode = code
    return formatter.currencySymbol ?? "\(code) "
}

private func monthYearString(_ date: Date) -> String {
    let f = DateFormatter()
    f.locale = Locale(identifier: widgetLanguage)
    f.dateFormat = "LLLL yyyy"
    let text = f.string(from: date)
    return text.prefix(1).uppercased() + text.dropFirst()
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

private func colorFromName(_ name: String) -> Color {
    switch name {
    case "systemRed":    return .red
    case "systemOrange": return .orange
    case "systemYellow": return .yellow
    case "systemGreen":  return .green
    case "systemMint":   return Color(.systemMint)
    case "systemTeal":   return .teal
    case "systemCyan":   return .cyan
    case "systemBlue":   return .blue
    case "systemIndigo": return .indigo
    case "systemPurple": return .purple
    case "systemPink":   return .pink
    case "systemBrown":  return .brown
    case "systemGray":   return .gray
    default:             return .blue
    }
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
                .containerBackground(for: .widget) { QuickAddBackground() }
        }
        .configurationDisplayName("Quick Add")
        .description("Save a usual expense with one tap.")
        .supportedFamilies([.systemMedium])
        .contentMarginsDisabled()
    }
}
