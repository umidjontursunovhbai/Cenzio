import Foundation
import Testing
@testable import SmartSpend

@Suite("Inline GPT expense handoff")
@MainActor
struct VoiceAIIntegrationTests {
    @Test("Voice locale follows the app language, then device languages, then en-US")
    func recognitionLocale() {
        let supported = ["en-US", "en-GB", "ru-RU", "de-DE"]
        #expect(VoiceRecognitionLocale.resolve(appLanguage: .english, preferredLanguages: ["ru-RU"], supported: supported) == "en-US")
        #expect(VoiceRecognitionLocale.resolve(appLanguage: .russian, preferredLanguages: ["en-US"], supported: supported) == "ru-RU")
        // Uzbek speech is not supported: the first supported device language wins.
        #expect(VoiceRecognitionLocale.resolve(appLanguage: .uzbek, preferredLanguages: ["uz-UZ", "ru-UZ", "en-US"], supported: supported) == "ru-RU")
        #expect(VoiceRecognitionLocale.resolve(appLanguage: .uzbek, preferredLanguages: ["uz-Latn-UZ", "en-GB"], supported: supported) == "en-GB")
        #expect(VoiceRecognitionLocale.resolve(appLanguage: .uzbek, preferredLanguages: ["uz-UZ"], supported: supported) == "en-US")
        #expect(VoiceRecognitionLocale.resolve(appLanguage: .russian, preferredLanguages: [], supported: ["en_US"]) == "en-US")
    }

    @Test("Empty results explain a foreign currency or a person instead of no expense")
    func emptyNotice() {
        func make(currency: String?, counterparty: String? = nil) -> VoiceDraftResponse {
            VoiceDraftResponse(transactions: [VoiceTransactionDraft(kind: "expense", amountDecimal: "5", currency: currency, title: "Taxi", categoryID: nil, dateExpression: nil, accountReference: nil, counterparty: counterparty, ambiguousFields: [])], unresolvedFields: [], requiresReview: true, saved: false)
        }
        let foreign = VoiceAIReviewBatch.emptyNotice(response: make(currency: "USD"), currency: "UZS")
        let person = VoiceAIReviewBatch.emptyNotice(response: make(currency: nil, counterparty: "Alice"), currency: "UZS")
        let none = VoiceAIReviewBatch.emptyNotice(response: VoiceDraftResponse(transactions: [], unresolvedFields: [], requiresReview: true, saved: false), currency: "UZS")
        #expect(foreign != person && person != none && foreign != none)
        #expect(foreign.contains("UZS"))
    }

    private func response(title: String = "AI-selected item", category: String? = nil, kind: String = "expense") -> VoiceDraftResponse {
        VoiceDraftResponse(transactions: [VoiceTransactionDraft(kind: kind, amountDecimal: "6000", currency: "UZS", title: title, categoryID: category, dateExpression: "yesterday", accountReference: nil, counterparty: nil, ambiguousFields: [])], unresolvedFields: [], requiresReview: true, saved: false)
    }

    @Test("Exact transcript goes to AI without a consent card")
    func consentAndHandoff() async throws {
        let suite = "SmartSpendTests.AI.\(UUID().uuidString)"
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        var received: String?
        let expected = VoiceDraftResponse(transactions: [VoiceTransactionDraft(kind: "expense", amountDecimal: "6000", currency: DataManager.shared.user.currency.rawValue, title: "AI-selected item", categoryID: nil, dateExpression: "yesterday", accountReference: nil, counterparty: nil, ambiguousFields: [])], unresolvedFields: [], requiresReview: true, saved: false)
        let controller = InlineVoiceExpenseController(defaults: defaults) { text, _, _, _, _ in
            received = text
            return expected
        }
        controller.prepareRecognizedText("I bought 2 kilo potato yesterday for 6000")
        #expect(!controller.needsAIConsent)
        for _ in 0..<100 where controller.isProcessing { try await Task.sleep(for: .milliseconds(10)) }
        #expect(received == "I bought 2 kilo potato yesterday for 6000")
        // Deliberately unlike any keyword-derived title: proves output comes from AI.
        // One draft opens the same result page as several.
        #expect(controller.batch?.items.count == 1)
        #expect(controller.batch?.items.first?.title == "AI-selected item")
        #expect(controller.batch?.items.first?.amount == 6000)
    }

    @Test("AI failure preserves text and never silently uses local parsing")
    func noFallback() async throws {
        let suite = "SmartSpendTests.AIFailure.\(UUID().uuidString)"
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        defaults.set(true, forKey: "voice.gpt6luna.textConsent.v2")
        let controller = InlineVoiceExpenseController(defaults: defaults) { _, _, _, _, _ in throw VoiceServiceError.provider }
        controller.prepareRecognizedText("for bus i spend 2500 today")
        for _ in 0..<100 where controller.isProcessing { try await Task.sleep(for: .milliseconds(10)) }
        #expect(controller.batch == nil)
        #expect(controller.canRetry)
        #expect(controller.transcript == "for bus i spend 2500 today")
    }

    @Test("Several drafts open one result page and dismissal never brings back a popup")
    func directReviewFlow() async throws {
        let suite = "SmartSpendTests.DirectReview.\(UUID().uuidString)"
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        defaults.set(true, forKey: "voice.gpt6luna.textConsent.v2")
        func draft() -> VoiceTransactionDraft {
            VoiceTransactionDraft(kind: "expense", amountDecimal: "2500", currency: DataManager.shared.user.currency.rawValue, title: "Bus", categoryID: nil, dateExpression: "2026-10-20", accountReference: nil, counterparty: nil, ambiguousFields: [])
        }
        let controller = InlineVoiceExpenseController(defaults: defaults) { _, _, _, _, _ in
            VoiceDraftResponse(transactions: [draft(), draft()], unresolvedFields: [], requiresReview: true, saved: false)
        }
        controller.prepareRecognizedText("Two bus expenses")
        for _ in 0..<100 where controller.isProcessing { try await Task.sleep(for: .milliseconds(10)) }
        #expect(controller.batch?.items.count == 2)
        #expect(!controller.isVisible)
        // Saved or cancelled, the page ends this voice input: no second page, no popup.
        controller.batch = nil
        controller.batchDidDismiss()
        #expect(!controller.isVisible)
        #expect(controller.batch == nil)
    }

    @Test("Only existing model-selected categories and supported expenses reach review")
    func validation() throws {
        let groceries = UserCategory(name: "Groceries")
        let accepted = try VoiceAIReviewBatch.prefills(response: response(title: "2kg potato", category: groceries.id.uuidString), categories: [groceries], currency: "UZS", reference: Date())
        #expect(accepted.first?.categoryID == groceries.id)
        #expect(throws: VoiceServiceError.self) {
            try VoiceAIReviewBatch.prefills(response: response(category: UUID().uuidString), categories: [groceries], currency: "UZS", reference: Date())
        }
        #expect(try VoiceAIReviewBatch.prefills(response: response(kind: "income"), categories: [], currency: "UZS", reference: Date()).isEmpty)
    }

    @Test("Server speech-to-text errors fall back to on-device speech, cancellation does not")
    func serverFailureClassification() {
        #expect(SpeechToTextFallback.serverFailure(for: VoiceServiceError.connection) == .network)
        #expect(SpeechToTextFallback.serverFailure(for: VoiceServiceError.provider) == .service)
        #expect(SpeechToTextFallback.serverFailure(for: VoiceServiceError.notConnected) == .service)
        #expect(SpeechToTextFallback.serverFailure(for: VoiceServiceError.limited) == .service)
        #expect(SpeechToTextFallback.serverFailure(for: VoiceServiceError.invalidResponse) == .service)
        #expect(SpeechToTextFallback.serverFailure(for: CancellationError()) == nil)
        #expect(SpeechToTextFallback.serverFailure(for: URLError(.cancelled)) == nil)
    }

    @Test("Missing-model message only when the server answered but on-device cannot work")
    func fallbackOutcome() {
        #expect(SpeechToTextFallback.localFailure(for: LocalSpeechFailure.unsupportedLanguage) == .modelMissing)
        #expect(SpeechToTextFallback.localFailure(for: LocalSpeechFailure.modelDownloadFailed) == .modelDownloadFailed)
        #expect(SpeechToTextFallback.localFailure(for: LocalSpeechFailure.noSpeech) == .other)
        #expect(SpeechToTextFallback.outcome(server: .network, local: .modelMissing) == .network)
        #expect(SpeechToTextFallback.outcome(server: .network, local: .modelDownloadFailed) == .network)
        #expect(SpeechToTextFallback.outcome(server: .service, local: .modelMissing) == .missingModel)
        #expect(SpeechToTextFallback.outcome(server: .service, local: .modelDownloadFailed) == .modelDownloadFailed)
        #expect(SpeechToTextFallback.outcome(server: .network, local: .other) == .local)
        #expect(SpeechToTextFallback.outcome(server: .service, local: .other) == .local)
    }

    @Test("Without speech permission the server failure decides the message")
    func fallbackWithoutSpeechPermission() {
        #expect(SpeechToTextFallback.localFailure(for: LocalSpeechFailure.notAuthorized) == .notAuthorized)
        #expect(SpeechToTextFallback.outcome(server: .network, local: .notAuthorized) == .network)
        #expect(SpeechToTextFallback.outcome(server: .service, local: .notAuthorized) == .local)
    }
}
