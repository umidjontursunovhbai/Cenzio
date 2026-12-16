import AppIntents
import Foundation

// These intents live in the app target only: they run in the app's process and save through
// DataManager, so a running app never overwrites the new expense and iCloud sync sees it.

struct ExpenseCategoryEntity: AppEntity {
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Expense Category"
    static var defaultQuery = ExpenseCategoryQuery()

    let id: UUID
    let name: String

    var displayRepresentation: DisplayRepresentation {
        DisplayRepresentation(title: "\(name)")
    }
}

struct ExpenseCategoryQuery: EntityQuery {
    @MainActor
    func entities(for identifiers: [UUID]) async throws -> [ExpenseCategoryEntity] {
        Self.allCategories().filter { identifiers.contains($0.id) }
    }

    @MainActor
    func suggestedEntities() async throws -> [ExpenseCategoryEntity] {
        let categories = Self.allCategories()
        guard !categories.isEmpty else { throw ExpenseIntentError.noCategories }
        return categories
    }

    @MainActor
    private static func allCategories() -> [ExpenseCategoryEntity] {
        DataManager.shared.userCategories
            .map { ExpenseCategoryEntity(id: $0.id, name: $0.name) }
            .sorted { $0.name.localizedCaseInsensitiveCompare($1.name) == .orderedAscending }
    }
}

struct QuickAddExpenseIntent: AppIntent {
    static var title: LocalizedStringResource = "Add Expense"
    static var description = IntentDescription(
        "Ask for the expense details and save it without opening Cenzio."
    )
    static var openAppWhenRun: Bool = false
    static var isDiscoverable: Bool = true

    @Parameter(title: "Name")
    var expenseTitle: String

    @Parameter(title: "Price")
    var amount: Double

    @Parameter(title: "Date")
    var date: Date

    @Parameter(title: "Category")
    var category: ExpenseCategoryEntity

    static var parameterSummary: some ParameterSummary {
        Summary(
            "Add \(\.$expenseTitle) for \(\.$amount) on \(\.$date) in \(\.$category)"
        )
    }

    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let title = expenseTitle.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !title.isEmpty else { throw ExpenseIntentError.invalidTitle }

        let expense = try ExpenseIntentSaver.save(
            title: title, amount: amount, categoryId: category.id, date: date, to: .shared
        )
        return .result(dialog: ExpenseIntentSaver.savedDialog(for: expense, currency: DataManager.shared.user.currency))
    }
}

/// Used by a Shortcuts "Transaction" (Wallet) personal automation: after an Apple Pay
/// purchase iOS passes the merchant and amount, and the user only picks a category.
struct LogApplePayPurchaseIntent: AppIntent {
    static var title: LocalizedStringResource = "Log Apple Pay Purchase"
    static var description = IntentDescription(
        "Save an Apple Pay purchase as an expense. Use it in a Transaction automation."
    )
    static var openAppWhenRun: Bool = false
    static var isDiscoverable: Bool = true

    @Parameter(title: "Merchant")
    var merchant: String

    /// Text, because Wallet passes a formatted amount with its currency ("$12.50", "12,50 €").
    @Parameter(title: "Amount")
    var amount: String

    @Parameter(title: "Category", requestValueDialog: IntentDialog("Which category?"))
    var category: ExpenseCategoryEntity

    static var parameterSummary: some ParameterSummary {
        Summary("Log \(\.$amount) at \(\.$merchant) in \(\.$category)")
    }

    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let currency = DataManager.shared.user.currency
        let value = try ApplePayAmount.value(from: amount, expected: currency)
        let name = merchant.trimmingCharacters(in: .whitespacesAndNewlines)

        let expense = try ExpenseIntentSaver.save(
            title: name.isEmpty ? "Apple Pay" : name,
            amount: value, categoryId: category.id, date: Date(), to: .shared
        )
        return .result(dialog: ExpenseIntentSaver.savedDialog(for: expense, currency: currency))
    }
}

struct SmartSpendAppShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: QuickAddExpenseIntent(),
            phrases: [
                "Add an expense in \(.applicationName)",
                "Quick add an expense with \(.applicationName)",
                "Log an expense with \(.applicationName)"
            ],
            shortTitle: "Add Expense",
            systemImageName: "plus.circle.fill"
        )
    }

    static var shortcutTileColor: ShortcutTileColor { .blue }
}

enum ExpenseIntentSaver {
    @MainActor
    static func save(title: String, amount: Double, categoryId: UUID, date: Date,
                     to manager: DataManager) throws -> Expense {
        guard amount.isFinite, amount > 0 else { throw ExpenseIntentError.invalidAmount }
        // The category may have been deleted after the shortcut was set up.
        guard manager.userCategories.contains(where: { $0.id == categoryId }) else {
            throw ExpenseIntentError.categoryMissing
        }
        let expense = Expense(title: title, amount: amount, categoryId: categoryId, date: date)
        manager.addExpense(expense)
        return expense
    }

    static func savedDialog(for expense: Expense, currency: Currency) -> IntentDialog {
        let amount = AmountInputFormatter.formatValue(expense.amount)
        return IntentDialog(stringLiteral: String(
            format: "intent_saved_format".localized, expense.title, "\(amount) \(currency.rawValue)"
        ))
    }
}

/// Reads the amount text of a Wallet transaction.
enum ApplePayAmount {
    static func value(from text: String, expected: Currency, locale: Locale = .current) throws -> Double {
        guard let first = text.firstIndex(where: \.isWholeNumber),
              let last = text.lastIndex(where: \.isWholeNumber) else { throw ExpenseIntentError.invalidAmount }

        let label = text[..<first] + " " + text[text.index(after: last)...]
        // Refunds are not expenses.
        guard !label.contains(where: { "-\u{2212}(".contains($0) }) else { throw ExpenseIntentError.invalidAmount }

        let number = AmountInputFormatter.canonicalPastedNumber(String(text[first...last]))
        guard let value = Double(number), value.isFinite, value > 0 else { throw ExpenseIntentError.invalidAmount }

        // Cenzio keeps one currency, so a purchase in another one must not be saved as if it matched.
        let found = currencies(labelled: String(label), locale: locale)
        guard found.isEmpty || found.contains(expected) else {
            throw ExpenseIntentError.otherCurrency(expected)
        }
        return value
    }

    /// Every currency the label can mean ("$" is USD, CAD, AUD...). Empty when it is unknown.
    private static func currencies(labelled label: String, locale: Locale) -> Set<Currency> {
        let token = label.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard !token.isEmpty else { return [] }
        return Set(Currency.allCases.filter { currency in
            if token == currency.rawValue.lowercased() { return true }
            return [locale, currency.locale, Locale(identifier: "en_US")].contains { candidate in
                let formatter = NumberFormatter()
                formatter.numberStyle = .currency
                formatter.locale = candidate
                formatter.currencyCode = currency.rawValue
                return formatter.currencySymbol.lowercased() == token
            }
        })
    }
}

enum ExpenseIntentError: Error, Equatable, CustomLocalizedStringResourceConvertible {
    case invalidTitle
    case invalidAmount
    case noCategories
    case categoryMissing
    case otherCurrency(Currency)

    var localizedStringResource: LocalizedStringResource {
        let text: String
        switch self {
        case .invalidTitle: text = "intent_error_title".localized
        case .invalidAmount: text = "intent_error_amount".localized
        case .noCategories: text = "intent_error_no_categories".localized
        case .categoryMissing: text = "intent_error_category_missing".localized
        case .otherCurrency(let currency):
            text = String(format: "intent_error_currency_format".localized, currency.rawValue)
        }
        return LocalizedStringResource(stringLiteral: text)
    }
}
