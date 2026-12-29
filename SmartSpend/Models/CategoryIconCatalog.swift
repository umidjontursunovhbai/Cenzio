import Foundation

/// The icons a category can have: a short grid of the most used ones, and a longer list to search.
/// The list is `CategoryIcons.txt`, one SF Symbol per line. Common icons also have English, Russian
/// and Uzbek words; the others are found by their English symbol name.
struct CategoryIconCatalog {
    struct Icon {
        let symbol: String
        let words: [String]
        let nameParts: [String]
    }

    /// 35 icons; with the "+" tile the picker has 6 rows of 6.
    static let gridIcons: [String] = [
        "fork.knife", "cart.fill", "cup.and.saucer.fill", "takeoutbag.and.cup.and.straw.fill", "birthday.cake.fill", "wineglass.fill",
        "car.fill", "bus.fill", "tram.fill", "fuelpump.fill", "bicycle", "airplane",
        "house.fill", "bolt.fill", "flame.fill", "drop.fill", "wifi", "phone.fill",
        "bag.fill", "tshirt.fill", "gift.fill", "laptopcomputer", "sofa.fill", "tag.fill",
        "cross.case.fill", "pills.fill", "scissors", "dumbbell.fill", "figure.and.child.holdinghands", "pawprint.fill",
        "ticket.fill", "gamecontroller.fill", "graduationcap.fill", "creditcard.fill", "banknote.fill",
    ]

    static let shared: CategoryIconCatalog = {
        let url = Bundle.main.url(forResource: "CategoryIcons", withExtension: "txt")
        return CategoryIconCatalog(text: url.flatMap { try? String(contentsOf: $0, encoding: .utf8) } ?? "")
    }()

    let icons: [Icon]

    init(text: String) {
        icons = text.split(whereSeparator: \.isNewline).map { line in
            let parts = line.split(separator: ":", maxSplits: 1)
            let symbol = String(parts[0])
            return Icon(symbol: symbol,
                        words: parts.count > 1 ? Self.tokens(String(parts[1])) : [],
                        nameParts: Self.tokens(symbol).filter { $0 != "fill" && $0 != "and" })
        }
    }

    /// The grid; an icon it does not have takes the last place, so the rows stay full.
    static func grid(extra: String?) -> [String] {
        guard let extra, !gridIcons.contains(extra) else { return gridIcons }
        return gridIcons.dropLast() + [extra]
    }

    /// Spoken name of an icon, for VoiceOver.
    static func accessibilityName(_ symbol: String) -> String {
        guard gridIcons.contains(symbol) else {
            return symbol.split(separator: ".").filter { $0 != "fill" }.joined(separator: " ")
        }
        return ("symbol_" + symbol.replacingOccurrences(of: ".", with: "_")).localized
    }

    /// The icon that fits a category name. The first word of the name that says something wins.
    func suggestion(for name: String) -> String? {
        for token in Self.tokens(name) {
            if let icon = icons.first(where: { $0.words.contains(token) })
                ?? icons.first(where: { $0.words.contains { Self.isForm(token, of: $0) } }) {
                return icon.symbol
            }
        }
        return nil
    }

    /// Icons for what was typed, whole-word matches first. Nothing typed: the common icons.
    func search(_ query: String) -> [String] {
        let tokens = Self.tokens(query)
        guard !tokens.isEmpty else { return icons.filter { !$0.words.isEmpty }.map(\.symbol) }
        var exact: [String] = [], partial: [String] = []
        for icon in icons {
            let known = icon.words + icon.nameParts
            if tokens.allSatisfy(known.contains) {
                exact.append(icon.symbol)
            } else if tokens.allSatisfy({ token in
                known.contains { $0.hasPrefix(token) } || icon.words.contains { Self.isForm(token, of: $0) }
            }) {
                partial.append(icon.symbol)
            }
        }
        return exact + partial
    }

    /// "mashinalar" is a form of "mashina". Short words must match fully: "card" is not "car".
    private static func isForm(_ token: String, of word: String) -> Bool {
        word.count >= 4 && token.hasPrefix(word)
    }

    /// Lowercase words without accents and apostrophes, so "Go‘sht", "go'sht" and "gosht" are the same.
    private static func tokens(_ text: String) -> [String] {
        let apostrophes: Set<Character> = ["'", "‘", "’", "ʻ", "ʼ", "`"]
        return String(text.filter { !apostrophes.contains($0) })
            .folding(options: [.caseInsensitive, .diacriticInsensitive], locale: Locale(identifier: "en_US_POSIX"))
            .split { !$0.isLetter && !$0.isNumber }
            .map(String.init)
    }
}
