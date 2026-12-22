import Foundation
import Speech
import AVFoundation
import Combine

@MainActor
final class ExpenseSpeechRecorder: ObservableObject {
    @Published private(set) var transcript = ""
    @Published private(set) var isRecording = false
    @Published private(set) var isFinishing = false
    @Published private(set) var isAuthorizing = false
    @Published var message: String?
    @Published private(set) var audioLevel: Float = 0
    /// A finished recording kept on this iPhone until the person agrees to send it.
    @Published private(set) var hasHeldRecording = false
    /// True when the person agreed to send the recording for speech-to-text.
    /// Without it, `finish()` keeps the recording and waits for `transcribeHeldRecording()`.
    var canUpload: @MainActor () -> Bool = { false }
    private var recorder: AVAudioRecorder?
    private var recordingURL: URL?
    private var locale = VoiceRecognitionLocale.fallback
    private var peakPower: Float = -160
    private var generation = UUID()
    private var finishingTask: Task<Void, Never>?
    private var meterTask: Task<Void, Never>?

    func start(locale: String) async {
        cancel()
        let identifier = UUID()
        generation = identifier
        isAuthorizing = true
        defer { if generation == identifier { isAuthorizing = false } }
        message = nil
        transcript = ""
        self.locale = locale
        // The server turns speech into text, so a denial here does not stop the recording.
        // On-device speech is only the fallback: its permission and model are checked after
        // the server fails.
        _ = await withCheckedContinuation { continuation in
            SFSpeechRecognizer.requestAuthorization { continuation.resume(returning: $0) }
        }
        guard !Task.isCancelled, generation == identifier else { return }
        let microphone = await AVAudioApplication.requestRecordPermission()
        guard !Task.isCancelled, generation == identifier else { return }
        guard microphone else {
            message = voiceText("Allow Microphone access for Cenzio in iPhone Settings, then try recording again.", "Разрешите доступ к микрофону для Cenzio в настройках iPhone, затем повторите запись.", "iPhone sozlamalarida Cenzio uchun mikrofonga ruxsat bering, keyin qayta yozib ko‘ring.")
            return
        }
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.record, mode: .default)
            try session.setActive(true)
            if let builtIn = session.availableInputs?.first(where: { $0.portType == .builtInMic }) {
                try session.setPreferredInput(builtIn)
            }
            // AAC in an .m4a file: small enough to upload (about 250 KB for the 55 s limit)
            // and readable by the on-device fallback.
            let url = FileManager.default.temporaryDirectory.appendingPathComponent("smartspend-voice-\(UUID().uuidString).m4a")
            recordingURL = url
            let capture = try AVAudioRecorder(url: url, settings: [
                AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 16000,
                AVNumberOfChannelsKey: 1, AVEncoderBitRateKey: 32000,
                AVEncoderAudioQualityKey: AVAudioQuality.high.rawValue
            ])
            capture.isMeteringEnabled = true
            guard capture.prepareToRecord(), capture.record() else { throw LocalSpeechFailure.emptyRecording }
            try? FileManager.default.setAttributes([.protectionKey: FileProtectionType.completeUnlessOpen], ofItemAtPath: url.path)
            recorder = capture
            peakPower = -160
            isRecording = true
            isAuthorizing = false
            meterTask = Task { [weak self] in
                while !Task.isCancelled {
                    try? await Task.sleep(for: .milliseconds(120))
                    guard !Task.isCancelled, let self, self.generation == identifier, let capture = self.recorder else { return }
                    capture.updateMeters()
                    self.peakPower = max(self.peakPower, capture.peakPower(forChannel: 0))
                    self.audioLevel = min(1, pow(10, capture.averagePower(forChannel: 0) / 30))
                    if capture.currentTime >= 55 { self.finish(); return }
                }
            }
        } catch {
            cancel()
            message = voiceText("Cannot start the microphone. Close other recording apps and try again.", "Не удалось включить микрофон. Закройте другие приложения записи и повторите.", "Mikrofonni yoqib bo‘lmadi. Ovoz yozayotgan boshqa ilovalarni yoping va qayta urinib ko‘ring.")
        }
    }

    func finish() {
        guard isRecording else { return }
        recorder?.stop()
        recorder = nil
        meterTask?.cancel()
        meterTask = nil
        audioLevel = 0
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        isRecording = false
        guard recordingURL != nil else { return }
        if canUpload() { transcribe() } else { hasHeldRecording = true }
    }

    /// Turns a recording kept while waiting for consent into text.
    func transcribeHeldRecording() {
        guard hasHeldRecording, !isRecording else { return }
        hasHeldRecording = false
        transcribe()
    }

    /// ElevenLabs speech-to-text through the Cenzio worker first; on-device Apple speech if that fails.
    private func transcribe() {
        isFinishing = true
        let identifier = generation
        guard let url = recordingURL else { isFinishing = false; return }
        let selectedLocale = locale
        finishingTask = Task { [weak self] in
            guard let self else { return }
            defer {
                try? FileManager.default.removeItem(at: url)
                if self.generation == identifier {
                    self.recordingURL = nil
                    self.isFinishing = false
                }
            }
            let serverFailure: SpeechToTextFallback.ServerFailure
            do {
                let text = try await VoiceAPI.transcribe(fileURL: url, contentType: "audio/mp4")
                guard !Task.isCancelled, self.generation == identifier else { return }
                if text.isEmpty {
                    self.message = SpeechRecognitionFeedback.noSpeech
                } else {
                    self.transcript = text
                    self.message = nil
                }
                return
            } catch {
                guard !Task.isCancelled, self.generation == identifier,
                      let failure = SpeechToTextFallback.serverFailure(for: error) else { return }
                serverFailure = failure
            }
            do {
                guard SFSpeechRecognizer.authorizationStatus() == .authorized else { throw LocalSpeechFailure.notAuthorized }
                guard await VoiceRecognitionLocale.isUsable(selectedLocale) else { throw LocalSpeechFailure.unsupportedLanguage }
                guard !Task.isCancelled, self.generation == identifier else { return }
                let text = try await LocalExpenseTranscriber.transcribe(fileURL: url, locale: selectedLocale) { [weak self] status in
                    guard self?.generation == identifier else { return }
                    self?.message = status
                }
                guard !Task.isCancelled, self.generation == identifier else { return }
                self.transcript = text
                self.message = nil
            } catch {
                guard !Task.isCancelled, self.generation == identifier else { return }
                switch SpeechToTextFallback.outcome(server: serverFailure, local: SpeechToTextFallback.localFailure(for: error)) {
                case .network:
                    self.message = SpeechToTextFallback.networkMessage
                case .missingModel:
                    self.message = VoiceRecognitionLocale.missingModelMessage(selectedLocale)
                case .modelDownloadFailed:
                    self.message = VoiceRecognitionLocale.modelDownloadFailedMessage
                case .local:
                    // Microphone access was checked before recording, so silence means nobody spoke.
                    if self.peakPower < -70 || SpeechRecognitionFeedback.isNoSpeech(error) {
                        self.message = SpeechRecognitionFeedback.noSpeech
                    } else if error is LocalSpeechFailure {
                        self.message = voiceText("Audio was recorded, but speech could not be turned into text. Please try again.", "Звук записан, но речь не распознана. Попробуйте ещё раз.", "Ovoz yozildi, lekin nutqni matnga aylantirib bo‘lmadi. Qayta urinib ko‘ring.")
                    } else {
                        self.message = SpeechRecognitionFeedback.message(for: error as NSError)
                    }
                }
            }
        }
    }

    func cancel() {
        generation = UUID()
        meterTask?.cancel()
        finishingTask?.cancel()
        meterTask = nil
        finishingTask = nil
        recorder?.stop()
        recorder = nil
        if let url = recordingURL { try? FileManager.default.removeItem(at: url) }
        recordingURL = nil
        hasHeldRecording = false
        audioLevel = 0
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        isRecording = false
        isFinishing = false
        isAuthorizing = false
    }

}

enum SpeechRecognitionFeedback {
    static var noSpeech: String {
        voiceText("No speech heard. Try again.", "Речь не слышна. Попробуйте ещё раз.", "Ovoz eshitilmadi. Qayta urinib ko‘ring.")
    }

    /// The recording worked, but there was no speech in it.
    static func isNoSpeech(_ error: Error) -> Bool {
        switch error as? LocalSpeechFailure {
        case .noSpeech, .emptyRecording: true
        default: false
        }
    }

    static func message(for error: NSError) -> String {
        switch (error.domain, error.code) {
        case ("kLSRErrorDomain", 102):
            return voiceText("The speech model is not installed. Enable Dictation in iPhone Settings → General → Keyboard, let its download finish, then retry.", "Модель речи не установлена. Включите диктовку: Настройки → Основные → Клавиатура, дождитесь загрузки и повторите.", "Nutq modeli o‘rnatilmagan. iPhone Sozlamalar → Asosiy → Klaviatura bo‘limida Diktovkani yoqing, yuklanishini kuting va qayta urinib ko‘ring.")
        case ("kLSRErrorDomain", 201):
            return voiceText("Dictation is disabled. Enable it in iPhone Settings → General → Keyboard, then retry.", "Диктовка отключена. Включите её: Настройки → Основные → Клавиатура, затем повторите.", "Diktovka o‘chirilgan. Uni iPhone Sozlamalar → Asosiy → Klaviatura bo‘limida yoqing va qayta urinib ko‘ring.")
        case ("kAFAssistantErrorDomain", 1700):
            return voiceText("Allow Speech Recognition for Cenzio in iPhone Settings, then retry.", "Разрешите распознавание речи для Cenzio в настройках iPhone и повторите.", "iPhone sozlamalarida Cenzio uchun nutqni aniqlashga ruxsat bering va qayta urinib ko‘ring.")
        case ("kAFAssistantErrorDomain", 1110):
            return noSpeech
        case ("kAFAssistantErrorDomain", 1101), ("kAFAssistantErrorDomain", 1107):
            return voiceText("The iPhone speech service stopped. Start a new recording to try again.", "Служба распознавания iPhone остановилась. Начните новую запись.", "iPhone nutq xizmati to‘xtadi. Qayta urinish uchun yangi yozuv boshlang.")
        default:
            // Never surface raw provider descriptions that may include user data.
            return voiceText("Speech recognition stopped. Tap the microphone to try again.", "Распознавание остановилось. Нажмите микрофон, чтобы повторить.", "Nutqni aniqlash to‘xtadi. Qayta urinish uchun mikrofonni bosing.")
        }
    }
}

/// What to do when speech-to-text fails. Pure, so tests can run it without audio or network.
enum SpeechToTextFallback {
    /// Why the server (ElevenLabs through the Cenzio worker) gave no text.
    enum ServerFailure: Equatable { case network, service }
    /// Why the on-device fallback gave no text.
    enum LocalFailure: Equatable { case notAuthorized, modelMissing, modelDownloadFailed, other }
    enum Outcome: Equatable { case network, missingModel, modelDownloadFailed, local }

    /// nil means the work was cancelled: show nothing and do not fall back.
    /// Every other server error (offline, timeout, 5xx, rate limit, bad reply) falls back to on-device speech.
    static func serverFailure(for error: Error) -> ServerFailure? {
        if error is CancellationError { return nil }
        if let error = error as? URLError, error.code == .cancelled { return nil }
        if case VoiceServiceError.connection = error { return .network }
        return .service
    }

    static func localFailure(for error: Error) -> LocalFailure {
        switch error {
        case LocalSpeechFailure.notAuthorized: return .notAuthorized
        case LocalSpeechFailure.unsupportedLanguage: return .modelMissing
        case LocalSpeechFailure.modelDownloadFailed: return .modelDownloadFailed
        default: return .other
        }
    }

    /// The message to show after the server failed and on-device speech failed too.
    /// The missing-model message shows only when the server answered but could not help;
    /// when the server was unreachable and on-device speech is not possible, the fix is the internet.
    static func outcome(server: ServerFailure, local: LocalFailure) -> Outcome {
        switch (server, local) {
        case (.network, .notAuthorized), (.network, .modelMissing), (.network, .modelDownloadFailed): return .network
        case (.service, .modelMissing): return .missingModel
        case (.service, .modelDownloadFailed): return .modelDownloadFailed
        case (.service, .notAuthorized), (_, .other): return .local
        }
    }

    static var networkMessage: String {
        voiceText(
            "Couldn't turn speech into text. Check your internet connection and try again.",
            "Не удалось превратить речь в текст. Проверьте подключение к интернету и попробуйте снова.",
            "Nutqni matnga aylantirib bo‘lmadi. Internet aloqasini tekshiring va qayta urinib ko‘ring."
        )
    }
}
