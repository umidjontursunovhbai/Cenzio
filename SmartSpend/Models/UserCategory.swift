import Foundation
import SwiftUI

struct UserCategory: Identifiable, Codable, Equatable, Hashable {
    let id: UUID
    var name: String
    var iconSystemName: String
    var colorName: String
    var createdAt: Date
    
    init(id: UUID = UUID(), name: String, iconSystemName: String = "tag", colorName: String = "systemBlue") {
        self.id = id
        self.name = name.trimmingCharacters(in: .whitespacesAndNewlines)
        self.iconSystemName = iconSystemName
        self.colorName = colorName
        self.createdAt = Date()
    }

    static func imported(name: String) -> UserCategory {
        let trimmedName = name.trimmingCharacters(in: .whitespacesAndNewlines)
        return UserCategory(
            name: trimmedName,
            iconSystemName: defaultIconName(for: trimmedName),
            colorName: defaultColorName(for: trimmedName)
        )
    }
    
    static func createDefault() -> UserCategory {
        return UserCategory(name: "Other", iconSystemName: "tag", colorName: "systemGray")
    }
}

extension UserCategory {
    /// The icon that fits the name (English, Russian or Uzbek), or a tag.
    static func defaultIconName(for categoryName: String) -> String {
        CategoryIconCatalog.shared.suggestion(for: categoryName) ?? CategorySymbol.fallback
    }

    /// A color for the kind of category the name suggests; names nothing is known about get a
    /// steady color of their own.
    static func defaultColorName(for categoryName: String) -> String {
        if let icon = CategoryIconCatalog.shared.suggestion(for: categoryName), let color = iconColors[icon] {
            return color
        }
        let colors = presetColors.filter { $0 != "systemGray" }
        let unicodeTotal = categoryName.lowercased().unicodeScalars.reduce(0) { $0 + Int($1.value) }
        return colors[unicodeTotal % colors.count]
    }

    private static let iconColors: [String: String] = [
        "cart.fill": "systemOrange", "fork.knife": "systemOrange", "takeoutbag.and.cup.and.straw.fill": "systemOrange",
        "cup.and.saucer.fill": "systemBrown", "car.fill": "systemBlue", "bus.fill": "systemBlue",
        "tram.fill": "systemBlue", "fuelpump.fill": "systemBlue", "house.fill": "systemIndigo",
        "bolt.fill": "systemIndigo", "cross.case.fill": "systemRed", "pills.fill": "systemRed",
        "graduationcap.fill": "systemPurple", "book.fill": "systemPurple", "bag.fill": "systemPink",
        "tshirt.fill": "systemPink", "ticket.fill": "systemMint", "gamecontroller.fill": "systemMint",
        "airplane": "systemCyan", "gift.fill": "systemGreen", "banknote.fill": "systemGreen",
        "tag.fill": "systemGray",
    ]

    var color: Color { Self.color(named: colorName) }

    /// Display color for a stored color name. Yellow and mint use the darker
    /// high-contrast variant in light mode so glyphs stay readable on white.
    static func color(named name: String) -> Color {
        switch name {
        case "systemRed": return Color(.systemRed)
        case "systemOrange": return Color(.systemOrange)
        case "systemYellow": return lightHighContrast(.systemYellow)
        case "systemGreen": return Color(.systemGreen)
        case "systemMint": return lightHighContrast(.systemMint)
        case "systemTeal": return Color(.systemTeal)
        case "systemCyan": return Color(.systemCyan)
        case "systemBlue": return Color(.systemBlue)
        case "systemIndigo": return Color(.systemIndigo)
        case "systemPurple": return Color(.systemPurple)
        case "systemPink": return Color(.systemPink)
        case "systemBrown": return Color(.systemBrown)
        case "systemGray": return Color(.systemGray)
        default: return Color(.systemBlue)
        }
    }

    private static func lightHighContrast(_ base: UIColor) -> Color {
        Color(UIColor { traits in
            guard traits.userInterfaceStyle != .dark else { return base.resolvedColor(with: traits) }
            return base.resolvedColor(with: UITraitCollection(traitsFrom: [traits, UITraitCollection(accessibilityContrast: .high)]))
        })
    }

    /// Spoken name of a stored color name, for VoiceOver.
    static func colorAccessibilityName(_ name: String) -> String {
        ("color_" + name.replacingOccurrences(of: "system", with: "").lowercased())
            .localized
    }

    static let presetColors: [String] = [
        "systemRed", "systemOrange", "systemYellow", "systemGreen", "systemMint",
        "systemTeal", "systemCyan", "systemBlue", "systemIndigo", "systemPurple",
        "systemPink", "systemBrown", "systemGray"
    ]
}
