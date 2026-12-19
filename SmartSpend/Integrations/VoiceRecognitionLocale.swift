import Foundation
import Speech

/// Picks the on-device speech locale for voice expenses.
/// Order: the app language (English or Russian), then the iPhone's languages, then en-US.
/// Uzbek speech is not supported, so Uzbek users get the first supported device language.
enum VoiceRecognitionLocale {
    static let fallback = "en-US"

    /// Pure resolution, so tests can run it without the Speech framework.
    static func resolve(appLanguage: Language, preferredLanguages: [String], supported: [String]) -> String {
        var candidates: [String] = []
        switch appLanguage {
        case .english: candidates.append("en-US")
        case .russian: candidates.append("ru-RU")
        case .uzbek: break
        }
        candidates += preferredLanguages
        for candidate in candidates {
            if let match = match(candidate, in: supported) { return match }
        }
        return fallback
    }

    /// The supported locale that best fits `candidate`: same identifier, then same language
    /// and region, then the language's main locale, then any locale of that language.
    static func match(_ candidate: String, in supported: [String]) -> String? {
        let wanted = normalized(candidate)
        let list = supported.map(normalized)
        if list.contains(wanted) { return wanted }
        guard let language = languageCode(wanted) else { return nil }
        let sameLanguage = list.filter { languageCode($0) == language }.sorted()
        guard !sameLanguage.isEmpty else { return nil }
        if let region = Locale(identifier: wanted).region?.identifier,
           let exact = sameLanguage.first(where: { Locale(identifier: $0).region?.identifier == region }) {
            return exact
        }
        let main = ["en": "en-US", "ru": "ru-RU"][language]
        if let main, sameLanguage.contains(main) { return main }
        return sameLanguage.first
    }

    static func normalized(_ identifier: String) -> String {
        identifier.replacingOccurrences(of: "_", with: "-")
    }

    static func languageCode(_ identifier: String) -> String? {
        Locale(identifier: identifier).language.languageCode?.identifier
    }

    /// The locale to record in now, from the app language and the iPhone's languages.
    @MainActor
    static func current() async -> String {
        resolve(appLanguage: AppLanguage.current, preferredLanguages: deviceLanguages, supported: await supportedIdentifiers())
    }

    /// The iPhone's own language list. The in-app language picker overwrites the app's
    /// `AppleLanguages`, so the global list is read first.
    private static var deviceLanguages: [String] {
        if let global = UserDefaults.standard.persistentDomain(forName: UserDefaults.globalDomain)?["AppleLanguages"] as? [String],
           !global.isEmpty {
            return global
        }
        return Locale.preferredLanguages
    }

    @MainActor
    private static func supportedIdentifiers() async -> [String] {
        if #available(iOS 26.0, *) {
            var locales = await DictationTranscriber.supportedLocales
            if SpeechTranscriber.isAvailable { locales += await SpeechTranscriber.supportedLocales }
            if !locales.isEmpty { return locales.map { $0.identifier(.bcp47) } }
        }
        return SFSpeechRecognizer.supportedLocales().map { $0.identifier(.bcp47) }
    }

    /// True when speech in `locale` can be recognized on this iPhone, now or after the
    /// system downloads its model. Mirrors the module choice in `LocalExpenseTranscriber`.
    @MainActor
    static func isUsable(_ locale: String) async -> Bool {
        if #available(iOS 26.0, *) {
            let wanted = Locale(identifier: locale)
            if SpeechTranscriber.isAvailable, let supported = await SpeechTranscriber.supportedLocale(equivalentTo: wanted) {
                let module = SpeechTranscriber(locale: supported, preset: .transcription)
                return await AssetInventory.status(forModules: [module]) != .unsupported
            }
            if let supported = await DictationTranscriber.supportedLocale(equivalentTo: wanted) {
                let module = DictationTranscriber(locale: supported, preset: .longDictation)
                return await AssetInventory.status(forModules: [module]) != .unsupported
            }
        }
        guard let recognizer = SFSpeechRecognizer(locale: Locale(identifier: locale)) else { return false }
        return recognizer.isAvailable && recognizer.supportsOnDeviceRecognition
    }

    /// The language's name in the app's language, e.g. "Russian" or "русский".
    static func languageName(_ locale: String) -> String {
        let code = languageCode(locale) ?? locale
        return Locale(identifier: AppLanguage.current.rawValue).localizedString(forLanguageCode: code) ?? code
    }

    static func missingModelMessage(_ locale: String) -> String {
        let name = languageName(locale)
        return voiceText(
            "Voice input needs the \(name) speech model. Turn on Dictation for \(name) in Settings > General > Keyboard, then try again.",
            "Для голосового ввода нужна модель речи (\(name)). Включите диктовку для этого языка: Настройки > Основные > Клавиатура, затем повторите.",
            "Ovozli kiritish uchun \(name) nutq modeli kerak. Sozlamalar > Asosiy > Klaviatura bo‘limida \(name) uchun Diktovkani yoqing va qayta urinib ko‘ring."
        )
    }

    static var modelDownloadFailedMessage: String {
        voiceText(
            "Could not download the speech model. Connect to the internet and try again.",
            "Не удалось загрузить модель речи. Подключитесь к интернету и повторите.",
            "Nutq modelini yuklab bo‘lmadi. Internetga ulaning va qayta urinib ko‘ring."
        )
    }
}
