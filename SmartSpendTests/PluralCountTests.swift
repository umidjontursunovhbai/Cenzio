import Foundation
import Testing
@testable import SmartSpend

@Suite("Plural counts", .serialized)
struct PluralCountTests {
    @Test("English picks one and other")
    func english() {
        withLanguage(.english) {
            #expect("exp_items_count_format".localized(count: 1) == "1 item")
            #expect("exp_items_count_format".localized(count: 2) == "2 items")
        }
    }

    @Test("Russian picks one, few and many in the app language")
    func russian() {
        withLanguage(.russian) {
            #expect("budget_expense_count".localized(count: 1) == "1 расход")
            #expect("budget_expense_count".localized(count: 2) == "2 расхода")
            #expect("budget_expense_count".localized(count: 5) == "5 расходов")
            #expect("budget_expense_count".localized(count: 21) == "21 расход")
        }
    }

    private func withLanguage(_ language: Language, _ body: () -> Void) {
        let previous = AppLanguage.override
        let systemLanguages = UserDefaults.standard.object(forKey: "AppleLanguages")
        AppLanguage.override = language
        body()
        AppLanguage.override = previous
        UserDefaults.standard.set(systemLanguages, forKey: "AppleLanguages")
    }
}
