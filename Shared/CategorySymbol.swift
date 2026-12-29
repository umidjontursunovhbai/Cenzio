import SwiftUI
import UIKit

/// Turns the icon name stored on a category into the SF Symbol the app and the widget draw.
/// Stored names never change: the names of the first icon picker keep working through this table.
enum CategorySymbol {
    static let fallback = "tag.fill"

    static let oldNames: [String: String] = [
        "tag": "tag.fill", "shopping-cart": "cart.fill", "shopping-bag": "bag.fill",
        "credit-card": "creditcard.fill", "banknotes": "banknote.fill", "home": "house.fill",
        "truck": "truck.box.fill", "building-storefront": "storefront.fill", "briefcase": "briefcase.fill",
        "academic-cap": "graduationcap.fill", "book-open": "book.fill", "pencil": "pencil",
        "musical-note": "music.note", "ticket": "ticket.fill", "sparkles": "sparkles",
        "heart": "heart.fill", "beaker": "flask.fill", "bolt": "bolt.fill", "fire": "flame.fill",
        "gift": "gift.fill", "cake": "birthday.cake.fill", "wrench": "wrench.adjustable.fill",
        "paint-brush": "paintbrush.fill", "scissors": "scissors", "phone": "phone.fill",
        "envelope": "envelope.fill", "wifi": "wifi", "flag": "flag.fill", "star": "star.fill",
        "calendar": "calendar",
    ]

    static func name(for storedName: String) -> String {
        if let symbol = oldNames[storedName] { return symbol }
        return UIImage(systemName: storedName) == nil ? fallback : storedName
    }
}

/// A category's icon in a fixed square, so rows line up whatever the symbol's own width is.
struct CategoryIcon: View {
    let storedName: String
    var size: CGFloat = 22

    init(_ storedName: String, size: CGFloat = 22) {
        self.storedName = storedName
        self.size = size
    }

    var body: some View {
        Image(systemName: CategorySymbol.name(for: storedName))
            .resizable()
            .scaledToFit()
            .frame(width: size, height: size)
    }
}
