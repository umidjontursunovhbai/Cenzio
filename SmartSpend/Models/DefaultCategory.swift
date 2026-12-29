import Foundation

/// A category a new user starts with.
///
/// The ids are fixed and must never change: two devices that add the defaults on their own then
/// hold the same categories, not two copies.
struct DefaultCategory {
    let id: UUID
    let names: [Language: String]
    let icon: String
    let color: String

    private init(_ id: String, en: String, ru: String, uz: String, icon: String, color: String) {
        self.id = UUID(uuidString: id)!
        names = [.english: en, .russian: ru, .uzbek: uz]
        self.icon = icon
        self.color = color
    }

    static let all: [DefaultCategory] = [
        DefaultCategory("973AC330-3C9F-4648-98F4-FF391298725E", en: "Groceries", ru: "Продукты", uz: "Oziq-ovqat", icon: "cart.fill", color: "systemGreen"),
        DefaultCategory("03D76061-D286-487A-9393-DC041EF5018D", en: "Eating out", ru: "Кафе и рестораны", uz: "Kafe va restoran", icon: "fork.knife", color: "systemOrange"),
        DefaultCategory("C514853B-88FC-4282-BDED-91E5A0C188F2", en: "Transport", ru: "Транспорт", uz: "Transport", icon: "car.fill", color: "systemBlue"),
        DefaultCategory("11A915E0-A061-443B-B0DC-22FD9E1587AF", en: "Home", ru: "Дом", uz: "Uy", icon: "house.fill", color: "systemIndigo"),
        DefaultCategory("EDE0978B-2F05-4B85-8A19-A07AE7097580", en: "Utilities", ru: "Коммунальные услуги", uz: "Kommunal to‘lovlar", icon: "bolt.fill", color: "systemYellow"),
        DefaultCategory("C3C3CB2B-A2C7-4730-BC80-1BA0C1847268", en: "Phone and internet", ru: "Связь и интернет", uz: "Aloqa va internet", icon: "wifi", color: "systemTeal"),
        DefaultCategory("4D9EBF83-CE02-4090-AD0D-0CCD88D5E19A", en: "Shopping", ru: "Покупки", uz: "Xaridlar", icon: "bag.fill", color: "systemPink"),
        DefaultCategory("323E2DF2-B22A-4C5E-8313-C0300627CBC4", en: "Health", ru: "Здоровье", uz: "Salomatlik", icon: "cross.case.fill", color: "systemRed"),
        DefaultCategory("F7406F84-C4A5-4E45-80D8-3FD5259FAAFE", en: "Education", ru: "Образование", uz: "Ta’lim", icon: "graduationcap.fill", color: "systemPurple"),
        DefaultCategory("FADC1DDC-9CF8-458C-A8F6-BBDF0A294329", en: "Entertainment", ru: "Развлечения", uz: "Ko‘ngilochar", icon: "ticket.fill", color: "systemMint"),
        DefaultCategory("740BCA4B-8472-4B91-923D-DF9177AD88E3", en: "Gifts", ru: "Подарки", uz: "Sovg‘alar", icon: "gift.fill", color: "systemBrown"),
        DefaultCategory("F9FBAB68-67C7-4873-8A69-EC0E6CD1E9A0", en: "Other", ru: "Другое", uz: "Boshqa", icon: "tag.fill", color: "systemGray"),
    ]

    /// Same on every device, so untouched copies are equal. Also marks a category as untouched.
    private static let createdAt = Date(timeIntervalSince1970: 1_798_761_600)

    func name(in language: Language) -> String { names[language] ?? names[.english] ?? "" }

    func category(in language: Language) -> UserCategory {
        var category = UserCategory(id: id, name: name(in: language), iconSystemName: icon, colorName: color)
        category.createdAt = Self.createdAt
        return category
    }

    /// True for this default's name in any language, ignoring case.
    func isNamed(_ name: String) -> Bool {
        let wanted = name.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        return names.values.contains { $0.lowercased() == wanted }
    }

    /// The default this category still is: added by the app and never edited.
    static func untouched(_ category: UserCategory) -> DefaultCategory? {
        all.first {
            $0.id == category.id && $0.icon == category.iconSystemName && $0.color == category.colorName
                && category.createdAt == createdAt && $0.names.values.contains(category.name)
        }
    }

    /// Whether this profile got its defaults. `provisional`: added on this device, and iCloud has
    /// not answered yet whether the account already has its own data.
    enum State: String { case provisional, done }
}
