import SwiftUI
import Combine
import AVFoundation

/// Recording, then speech-to-text (ElevenLabs through the Cenzio Worker, on-device Apple speech as fallback),
/// then one explicit GPT-6 Luna request through the Cenzio Worker. No local semantic fallback.
@MainActor
final class InlineVoiceExpenseController: ObservableObject {
    typealias Prepare = @MainActor (String, [UserCategory], Currency, Date, UUID) async throws -> VoiceDraftResponse
    /// v2 covers sending the recording to ElevenLabs for speech-to-text, so v1 users are asked again.
    static let consentKey = "voice.gpt6luna.textConsent.v2"
    @Published private(set) var isRecording = false
    @Published private(set) var isProcessing = false
    @Published private(set) var transcript = ""
    @Published private(set) var message: String?
    @Published private(set) var isVisible = false
    @Published private(set) var audioLevel: Float = 0
    @Published private(set) var needsAIConsent = false
    @Published private(set) var canRetry = false
    /// A short line that needs no answer (no expense found). Shown as a pill that hides itself.
    @Published private(set) var notice: String?
    /// Every draft of one voice input (one or more) is reviewed on one full-screen page.
    @Published var batch: VoiceExpenseBatch?
    private let speech = ExpenseSpeechRecorder()
    private let defaults: UserDefaults
    private let prepare: Prepare
    private var subscriptions = Set<AnyCancellable>()
    private var work: Task<Void, Never>?
    private var generation = UUID()
    private var requestID = UUID()
    private var reference = Date()

    /// True exactly while the overlay status card is on screen: it only appears when it needs an answer
    /// (a message, AI consent or a retry), never while recording or preparing, which the entry bar shows.
    var showsStatusCard: Bool {
        guard isVisible, batch == nil, !isRecording, !isProcessing else { return false }
        return message != nil || needsAIConsent || canRetry
    }

    /// True while the short notice pill is on screen.
    var showsNotice: Bool {
        notice != nil && batch == nil && !isRecording && !isProcessing && !showsStatusCard
    }

    func dismissNotice() { notice = nil }

    init(defaults: UserDefaults = .standard, prepare: @escaping Prepare = { text, categories, currency, reference, id in
        try await VoiceAPI.drafts(text: text, categories: categories, currency: currency, reference: reference, requestID: id)
    }) {
        self.defaults = defaults
        self.prepare = prepare
        speech.canUpload = { [weak self] in self?.hasConsent ?? false }
        speech.objectWillChange.sink { [weak self] in Task { @MainActor [weak self] in self?.refresh() } }.store(in: &subscriptions)
        NotificationCenter.default.publisher(for: UIApplication.didEnterBackgroundNotification)
            .sink { [weak self] _ in Task { @MainActor [weak self] in self?.cancel() } }.store(in: &subscriptions)
        NotificationCenter.default.publisher(for: AVAudioSession.interruptionNotification)
            .sink { [weak self] note in
                guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
                      AVAudioSession.InterruptionType(rawValue: raw) == .began else { return }
                Task { @MainActor [weak self] in self?.cancel() }
            }.store(in: &subscriptions)
    }

    func start() {
        guard !isRecording, !isProcessing else { return }
        work?.cancel()
        generation = UUID()
        requestID = UUID()
        reference = Date()
        batch = nil
        transcript = ""
        message = nil
        notice = nil
        needsAIConsent = false
        canRetry = false
        isVisible = true
        isRecording = true
        let identifier = generation
        work = Task { [weak self] in
            guard let self else { return }
            let locale = await VoiceRecognitionLocale.current()
            guard !Task.isCancelled, self.generation == identifier else { return }
            await self.speech.start(locale: locale)
            guard !Task.isCancelled, self.generation == identifier else { return }
            self.refresh()
        }
    }

    func stop() {
        guard isRecording, !isProcessing else { return }
        if speech.isAuthorizing { cancel(); return }
        work?.cancel()
        speech.finish()
        if speech.hasHeldRecording { askConsentForRecording() } else { finishTranscription() }
    }

    /// No separate consent card: sending voice to the speech and AI services is covered by the
    /// privacy policy, so the recording goes straight to transcription.
    private var hasConsent: Bool { true }

    /// The recording stays on this iPhone until the person agrees to send it.
    private func askConsentForRecording() {
        guard !isProcessing, !needsAIConsent else { return }
        isRecording = false
        isVisible = true
        message = nil
        needsAIConsent = true
    }

    private func finishTranscription() {
        guard !isProcessing else { return }
        isRecording = false
        isProcessing = true
        let identifier = generation
        work = Task { [weak self] in
            guard let self else { return }
            while self.speech.isFinishing {
                do { try await Task.sleep(for: .milliseconds(100)) } catch { return }
                guard self.generation == identifier else { return }
            }
            guard !Task.isCancelled, self.generation == identifier else { return }
            self.refresh()
            self.isProcessing = false
            let text = self.speech.transcript.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !text.isEmpty else {
                // A silent recording with no message to show ends here; nothing is left on screen.
                if self.message == nil { self.isVisible = false }
                return
            }
            self.prepareRecognizedText(text)
        }
    }

    /// Also enables tests to exercise the actual AI handoff without opening a microphone.
    func prepareRecognizedText(_ text: String) {
        guard !isProcessing, !isRecording else { return }
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty, trimmed.count <= 4000 else { return }
        transcript = trimmed
        isVisible = true
        guard hasConsent else {
            needsAIConsent = true
            return
        }
        runAI()
    }

    func allowAI() {
        defaults.set(true, forKey: Self.consentKey)
        needsAIConsent = false
        if speech.hasHeldRecording {
            speech.transcribeHeldRecording()
            finishTranscription()
        } else {
            runAI()
        }
    }

    func retry() { guard canRetry, !isProcessing else { return }; runAI() }

    private func runAI() {
        guard !isProcessing, !transcript.isEmpty, hasConsent else { return }
        isProcessing = true
        canRetry = false
        message = nil // The inline processing label already shows progress.
        let identifier = generation
        let text = transcript
        let categories = DataManager.shared.userCategories
        let currency = DataManager.shared.user.currency
        work = Task { [weak self] in
            guard let self else { return }
            defer { if self.generation == identifier { self.isProcessing = false } }
            do {
                let response = try await self.prepare(text, categories, currency, self.reference, self.requestID)
                try Task.checkCancellation()
                guard self.generation == identifier else { return }
                let drafts = try VoiceAIReviewBatch.prefills(response: response, categories: categories, currency: currency.rawValue, reference: self.reference)
                self.message = response.unresolvedFields.isEmpty ? nil : response.unresolvedFields.joined(separator: "\n")
                if drafts.isEmpty {
                    // Nothing to answer here, so a short pill replaces the big card.
                    self.message = nil
                    self.isVisible = false
                    self.notice = VoiceAIReviewBatch.emptyNotice(response: response, currency: currency.rawValue)
                } else {
                    self.isVisible = false
                    self.batch = VoiceExpenseBatch(items: drafts)
                }
            } catch is CancellationError { }
            catch {
                guard self.generation == identifier else { return }
                self.message = error.localizedDescription
                self.canRetry = true
                // Deliberately no regex/keyword/category fallback.
            }
        }
    }

    #if DEBUG
    func showOverlayForTesting(state: String = "recording") {
        // Layout-only fixtures: no microphone, network request or expense write.
        // Keeping a transcript in every state proves that the HUD never exposes STT.
        transcript = "VOICE_UI_TEST_PRIVATE_TRANSCRIPT"
        isRecording = state == "recording" || state == "1"
        isProcessing = state == "processing"
        audioLevel = isRecording ? 0.55 : 0
        needsAIConsent = state == "consent"
        canRetry = state == "error"
        notice = state == "notice" ? voiceText("No expense found. Try again.", "Расход не найден. Попробуйте снова.") : nil
        message = canRetry ? "We couldn't prepare your expense. Please try again." : nil
        isVisible = true
    }
    #endif

    /// Saved or cancelled, the result page ends this voice input.
    func batchDidDismiss() {
        batch = nil
        cancel()
    }

    func cancel() {
        generation = UUID()
        work?.cancel()
        work = nil
        speech.cancel()
        isRecording = false
        isProcessing = false
        isVisible = false
        notice = nil
        audioLevel = 0
        needsAIConsent = false
        canRetry = false
    }

    private func refresh() {
        audioLevel = speech.audioLevel
        isRecording = speech.isRecording || speech.isAuthorizing
        if !speech.transcript.isEmpty { transcript = speech.transcript }
        if let spoken = speech.message, spoken == SpeechRecognitionFeedback.noSpeech {
            // Nothing was heard: a short pill that hides itself, not the big card.
            speech.message = nil
            message = nil
            isVisible = false
            notice = spoken
            return
        }
        if speech.isRecording || speech.isAuthorizing || speech.isFinishing || transcript.isEmpty { message = speech.message }
        if speech.isFinishing && !isProcessing { finishTranscription() }
        if speech.hasHeldRecording && !speech.isRecording { askConsentForRecording() }
    }
}

/// Validation of model output only; this does not infer expense fields locally.
enum VoiceAIReviewBatch {
    static func prefills(response: VoiceDraftResponse, categories: [UserCategory], currency: String, reference: Date) throws -> [VoiceExpensePrefill] {
        guard response.requiresReview, !response.saved, response.transactions.count <= 10 else { throw VoiceServiceError.invalidResponse }
        let allowed = Set(categories.map(\.id))
        return try response.transactions.filter { $0.canReviewAsExpense(currency: currency) }.map { draft in
            if let raw = draft.categoryID {
                guard let id = UUID(uuidString: raw), allowed.contains(id) else { throw VoiceServiceError.invalidResponse }
            }
            return VoiceExpensePrefill(draft: draft, referenceDate: reference, ledgerCurrency: currency)
        }
    }

    /// Why no draft could be reviewed: another currency, a person or account, or nothing found.
    static func emptyNotice(response: VoiceDraftResponse, currency: String) -> String {
        let expenses = response.transactions.filter { $0.kind == "expense" }
        if expenses.contains(where: { ($0.currency ?? currency) != currency }) {
            return voiceText("Only \(currency) expenses can be added by voice for now.",
                             "Голосом пока можно добавить только расходы в \(currency).",
                             "Hozircha ovoz bilan faqat \(currency) valyutasidagi xarajatlarni qo‘shish mumkin.")
        }
        if expenses.contains(where: { $0.accountReference != nil || $0.counterparty != nil }) {
            return voiceText("Expenses with a person or account can't be added by voice yet.",
                             "Расходы с человеком или счётом пока нельзя добавить голосом.",
                             "Shaxs yoki hisob bilan bog‘liq xarajatlarni hozircha ovoz bilan qo‘shib bo‘lmaydi.")
        }
        return voiceText("No expense found. Try again.", "Расход не найден. Попробуйте снова.", "Xarajat topilmadi. Qayta urinib ko‘ring.")
    }
}

struct InlineVoiceExpenseStatus: View {
    @ObservedObject var controller: InlineVoiceExpenseController
    @Environment(\.verticalSizeClass) private var verticalSizeClass
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// The last five mic levels, sampled every 100 ms, one per bar.
    @State private var levels: [CGFloat] = Array(repeating: 0, count: 5)
    private let tick = Timer.publish(every: 0.1, on: .main, in: .common).autoconnect()

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 8) {
                waveform

                Text(statusTitle)
                    .font(.subheadline.weight(.semibold))
                    .fixedSize(horizontal: false, vertical: true)
                    .accessibilityIdentifier("voice.status")
                Spacer(minLength: 0)

                Button { controller.cancel() } label: {
                    Image(systemName: "xmark").font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(.secondary).frame(width: 44, height: 44)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel(voiceText("Cancel voice entry", "Отменить голосовой ввод", "Ovozli kiritishni bekor qilish"))
                .accessibilityIdentifier("voice.overlay-close")
            }
            if hasDetails {
                // Sized from the first layout, so the card never changes height after it slides in.
                ViewThatFits(in: .vertical) {
                    details
                        .fixedSize(horizontal: false, vertical: true)
                    ScrollView {
                        details
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    .scrollBounceBehavior(.basedOnSize)
                }
                .frame(maxHeight: verticalSizeClass == .compact ? 96 : 200)
                .padding(.horizontal, 8)
                .padding(.top, 6)
                .padding(.bottom, 12)
            }
        }
        .padding(.horizontal, 10).padding(.vertical, 6)
        .frame(maxWidth: 340, alignment: .leading)
        .liquidGlassSurface(RoundedRectangle(cornerRadius: 28, style: .continuous))
        .elevatedBackdrop(RoundedRectangle(cornerRadius: 28, style: .continuous))
        .contentShape(RoundedRectangle(cornerRadius: 28, style: .continuous))
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("voice.overlay")
    }

    private var statusTitle: String {
        if controller.isRecording { return voiceText("Listening", "Слушаю", "Tinglayapman") }
        if controller.isProcessing { return voiceText("Preparing expense…", "Подготовка расхода…", "Xarajat tayyorlanmoqda…") }
        if controller.needsAIConsent { return voiceText("Prepare your expense", "Подготовить расход", "Xarajatni tayyorlash") }
        if controller.canRetry { return voiceText("Try once more", "Попробуйте ещё раз", "Qayta urinib ko‘ring") }
        return voiceText("Voice expense", "Голосовой расход", "Ovozli xarajat")
    }

    private var waveform: some View {
        HStack(spacing: 3) {
            ForEach(0..<5) { index in
                Capsule()
                    .fill(controller.isRecording ? Color.primary : Color.secondary)
                    .frame(width: 3, height: barHeight(index))
            }
        }
        .frame(width: 34, height: 34)
        .animation(reduceMotion ? nil : .easeOut(duration: 0.1), value: levels)
        .onReceive(tick) { _ in
            let level = controller.isRecording ? CGFloat(min(max(controller.audioLevel, 0), 1)) : 0
            levels = reduceMotion ? Array(repeating: level, count: 5) : Array(levels.dropFirst()) + [level]
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(voiceText("Microphone activity", "Уровень микрофона", "Mikrofon darajasi"))
        .accessibilityIdentifier("voice.waveform")
    }

    private func barHeight(_ index: Int) -> CGFloat {
        let weights: [CGFloat] = [0.45, 0.75, 1, 0.75, 0.45]
        // Each bar shows a different recent level, so the wave moves with the voice.
        let order = [1, 3, 4, 2, 0]
        return 5 + weights[index] * (5 + levels[order[index]] * 17)
    }

    private var hasDetails: Bool {
        guard !controller.isRecording, !controller.isProcessing else { return false }
        return controller.message != nil || controller.needsAIConsent || controller.canRetry
    }

    private var details: some View {
        VStack(alignment: .leading, spacing: 10) {
                if controller.canRetry {
                    Text(voiceText("Couldn't prepare this expense. Try again.", "Не удалось подготовить расход. Попробуйте снова.", "Xarajatni tayyorlab bo‘lmadi. Qayta urinib ko‘ring."))
                        .font(.footnote).foregroundStyle(.secondary)
                        .accessibilityIdentifier("voice.speech-message")
                } else if let message = controller.message {
                    Text(message).font(.footnote).foregroundStyle(.secondary)
                        .accessibilityIdentifier("voice.speech-message")
                }
                if controller.needsAIConsent {
                    Text(voiceText(
                        "Your recording is sent through Cenzio's server to ElevenLabs, only to turn your speech into text. Then the text, your category names, currency and date are sent to OpenRouter, which uses an OpenAI model, to prepare drafts. Your expense history stays on your iPhone. Nothing is saved until you tap Save.",
                        "Запись отправляется через сервер Cenzio в ElevenLabs только для того, чтобы превратить речь в текст. Затем текст, названия категорий, валюта и дата отправляются в OpenRouter, который использует модель OpenAI, для подготовки черновиков. История расходов остаётся на iPhone. Ничего не сохраняется, пока вы не нажмёте «Сохранить».",
                        "Yozuv Cenzio serveri orqali ElevenLabs’ga faqat nutqingizni matnga aylantirish uchun yuboriladi. Keyin matn, kategoriya nomlari, valyuta va sana qoralama tayyorlash uchun OpenAI modelidan foydalanadigan OpenRouter’ga yuboriladi. Xarajatlar tarixingiz iPhone’da qoladi. Saqlash tugmasini bosmaguningizcha hech narsa saqlanmaydi."
                    )).font(.footnote)
                    Link(voiceText("Privacy Policy", "Политика конфиденциальности", "Maxfiylik siyosati"), destination: VoiceAPI.privacyPolicyURL)
                        .font(.footnote)
                    Button { controller.allowAI() } label: {
                        Text(voiceText("Continue", "Продолжить", "Davom etish"))
                            .frame(minHeight: 44)
                            .contentShape(Rectangle())
                    }
                    .accessibilityIdentifier("voice.allow-ai")
                }
                if controller.canRetry {
                    Button { controller.retry() } label: {
                        Text(voiceText("Try again", "Попробовать снова", "Qayta urinish"))
                            .frame(minHeight: 44)
                            .contentShape(Rectangle())
                    }
                    .accessibilityIdentifier("voice.retry")
                }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// One line, no buttons: sits where the header is and hides itself after a few seconds.
struct InlineVoiceNoticePill: View {
    let text: String
    let onDismiss: () -> Void

    var body: some View {
        Text(text)
            .font(.footnote.weight(.medium))
            .foregroundStyle(.primary)
            .lineLimit(1)
            .minimumScaleFactor(0.85)
            .padding(.horizontal, 18)
            .frame(minHeight: 40)
            .liquidGlassSurface(Capsule())
            .elevatedBackdrop(Capsule())
            .overlay(Capsule().stroke(NightTheme.hair, lineWidth: 0.5))
            .frame(maxWidth: 340)
            .contentShape(Capsule())
            .onTapGesture(perform: onDismiss)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(text)
            .accessibilityAddTraits(.isStaticText)
            .accessibilityAction(named: voiceText("Dismiss", "Скрыть", "Yopish"), onDismiss)
            .accessibilityIdentifier("voice.notice")
    }
}

private struct VoiceExpenseOverlayModifier: ViewModifier {
    @ObservedObject var controller: InlineVoiceExpenseController
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOverEnabled
    @Environment(\.floatingTabBarClearance) private var tabBarClearance

    // Recording and processing already show on the entry bar; the card only appears when it needs an answer.
    func body(content: Content) -> some View {
        content.overlay(alignment: .top) {
            if controller.showsStatusCard {
                InlineVoiceExpenseStatus(controller: controller)
                    .padding(.horizontal, 16).padding(.top, 8)
                    .transition(reduceMotion ? .opacity : .move(edge: .top).combined(with: .opacity))
            }
        }
        // The pill sits above the entry bar's 44 pt buttons, so the month header stays visible.
        .overlay(alignment: .bottom) {
            if controller.showsNotice, let notice = controller.notice {
                InlineVoiceNoticePill(text: notice) { controller.dismissNotice() }
                    .padding(.horizontal, 16)
                    .padding(.bottom, 12 + 44 + 12 + tabBarClearance)
                    .transition(reduceMotion ? .opacity : .opacity.combined(with: .offset(y: 6)))
            }
        }
        .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: controller.showsStatusCard)
        .animation(reduceMotion ? nil : .easeOut(duration: 0.25), value: controller.showsNotice)
        .task(id: controller.notice) {
            guard let notice = controller.notice else { return }
            if voiceOverEnabled { AccessibilityNotification.Announcement(notice).post() }
            // VoiceOver users get longer to hear it before it goes.
            try? await Task.sleep(for: .seconds(voiceOverEnabled ? 6 : 3))
            guard !Task.isCancelled, controller.notice == notice else { return }
            controller.dismissNotice()
        }
    }
}

extension View {
    func voiceExpenseOverlay(controller: InlineVoiceExpenseController) -> some View {
        modifier(VoiceExpenseOverlayModifier(controller: controller))
    }
}
