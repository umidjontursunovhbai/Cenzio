import Foundation
import Testing
@testable import SmartSpend

@Suite("Apple Pay purchase intent")
struct ApplePayPurchaseTests {
    @Test("Reads Wallet amounts", arguments: [
        ("$12.50", Currency.usd, 12.5),
        ("US$1,234.56", .usd, 1234.56),
        ("$5.00", .cad, 5),
        ("12,50 €", .eur, 12.5),
        ("1.234,56 €", .eur, 1234.56),
        ("125\u{00A0}000 UZS", .uzs, 125_000),
        ("45", .uzs, 45)
    ])
    func readsAmount(text: String, currency: Currency, expected: Double) throws {
        let value = try ApplePayAmount.value(from: text, expected: currency, locale: Locale(identifier: "en_US"))
        #expect(value == expected)
    }

    @Test("Rejects another currency", arguments: [("$12.50", Currency.uzs), ("12,50 €", .usd), ("500 UZS", .usd)])
    func rejectsOtherCurrency(text: String, currency: Currency) {
        #expect(throws: ExpenseIntentError.otherCurrency(currency)) {
            try ApplePayAmount.value(from: text, expected: currency, locale: Locale(identifier: "en_US"))
        }
    }

    @Test("Rejects refunds, zero and text without a number", arguments: ["-$5.00", "$0.00", "", "Apple"])
    func rejectsInvalid(text: String) {
        #expect(throws: ExpenseIntentError.invalidAmount) {
            try ApplePayAmount.value(from: text, expected: .usd, locale: Locale(identifier: "en_US"))
        }
    }

    @Test("Saves once through DataManager, notifies sync and survives relaunch")
    @MainActor
    func savesOnce() throws {
        let suite = "SmartSpendTests.ApplePay.\(UUID().uuidString)"
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let manager = DataManager(defaults: defaults, activityManager: GamificationManager(defaults: defaults))
        let category = UserCategory(name: "Food")
        manager.addUserCategory(category)
        var persisted = 0
        manager.onLocalDataPersisted = { persisted += 1 }

        let saved = try ExpenseIntentSaver.save(
            title: "Korzinka", amount: 12.5, categoryId: category.id, date: Date(), to: manager
        )
        #expect(manager.expenses == [saved])
        #expect(persisted == 1)
        #expect(throws: ExpenseIntentError.categoryMissing) {
            try ExpenseIntentSaver.save(title: "X", amount: 1, categoryId: UUID(), date: Date(), to: manager)
        }

        let restored = DataManager(defaults: defaults, activityManager: GamificationManager(defaults: defaults))
        #expect(restored.expenses.map(\.id) == [saved.id])
    }
}
