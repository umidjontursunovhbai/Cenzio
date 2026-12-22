import AppIntents
import Foundation
import WidgetKit

/// One tap on a widget tile: saves the expense without opening the app.
struct AddUsualExpenseIntent: AppIntent {
    static var title: LocalizedStringResource = "Add Usual Expense"
    static var openAppWhenRun: Bool = false
    static var isDiscoverable: Bool = false

    @Parameter(title: "Title") var expenseTitle: String
    @Parameter(title: "Amount") var amount: Double
    @Parameter(title: "Category") var categoryId: String

    init() {}

    init(_ usual: UsualExpense) {
        expenseTitle = usual.title
        amount = usual.amount
        categoryId = usual.categoryId.uuidString
    }

    func perform() async throws -> some IntentResult {
        if let id = UUID(uuidString: categoryId) {
            try WidgetInbox.live?.add(UsualExpense(title: expenseTitle, amount: amount, categoryId: id))
            // iOS reloads only the tapped widget; the others show the same money.
            WidgetCenter.shared.reloadAllTimelines()
        }
        return .result()
    }
}

/// The same tile within a minute: takes that expense back.
struct UndoUsualExpenseIntent: AppIntent {
    static var title: LocalizedStringResource = "Undo Usual Expense"
    static var openAppWhenRun: Bool = false
    static var isDiscoverable: Bool = false

    @Parameter(title: "Expense") var expenseId: String

    init() {}

    init(expenseId: UUID) {
        self.expenseId = expenseId.uuidString
    }

    func perform() async throws -> some IntentResult {
        if let id = UUID(uuidString: expenseId) {
            WidgetInbox.live?.remove(id)
            WidgetCenter.shared.reloadAllTimelines()
        }
        return .result()
    }
}
