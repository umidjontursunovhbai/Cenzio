import AppIntents
import Foundation

struct OpenAddExpenseIntent: AppIntent {
    static var title: LocalizedStringResource = "Open Add Expense"
    static var description = IntentDescription("Open SmartSpend to add a new expense.")
    static var openAppWhenRun: Bool = true
    static var isDiscoverable: Bool = false

    @available(iOS 26.0, *)
    static var supportedModes: IntentModes { .foreground(.immediate) }

    func perform() async throws -> some IntentResult {
        let defaults = UserDefaults(suiteName: "group.ai.humblebee.smartspend") ?? UserDefaults.standard
        defaults.set(true, forKey: "openAddExpense")
        defaults.synchronize()
        NotificationCenter.default.post(name: .smartSpendOpenAddExpense, object: nil)
        return .result()
    }
}

extension Notification.Name {
    static let smartSpendOpenAddExpense = Notification.Name("SmartSpend.OpenAddExpense")
}
