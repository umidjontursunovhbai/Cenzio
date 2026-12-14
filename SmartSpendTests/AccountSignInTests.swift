import Foundation
import Testing
@testable import SmartSpend

@Suite("Apple account display")
struct AccountSignInTests {
    @Test("Title prefers full name, then email, then Apple ID")
    func titleFallbacks() {
        #expect(AppleAccountDisplay.title(for: AppleAccount(userID: "u", fullName: "Ada Lovelace", email: "ada@example.com")) == "Ada Lovelace")
        #expect(AppleAccountDisplay.title(for: AppleAccount(userID: "u", fullName: "  ", email: "ada@example.com")) == "ada@example.com")
        #expect(AppleAccountDisplay.title(for: AppleAccount(userID: "u", fullName: nil, email: nil)) == "account_apple_id".localized)
        #expect(AppleAccountDisplay.title(for: nil) == "account_apple_id".localized)
    }

    @Test("Detail shows the email only when the title doesn't already")
    func detail() {
        #expect(AppleAccountDisplay.detail(for: AppleAccount(userID: "u", fullName: "Ada", email: "ada@example.com")) == "ada@example.com")
        #expect(AppleAccountDisplay.detail(for: AppleAccount(userID: "u", fullName: nil, email: "ada@example.com")) == nil)
        #expect(AppleAccountDisplay.detail(for: AppleAccount(userID: "u", fullName: nil, email: nil)) == nil)
        #expect(AppleAccountDisplay.detail(for: nil) == nil)
    }

    @Test("Display strings are localized, not raw keys")
    func localized() {
        #expect("account_apple_id".localized == "Apple ID")
    }
}
