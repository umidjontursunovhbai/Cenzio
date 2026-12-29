import Testing
import UIKit
@testable import SmartSpend

struct CategoryIconCatalogTests {
    private let catalog = CategoryIconCatalog.shared

    @Test func everyIconExistsOnceAndCanBeDrawn() {
        let symbols = catalog.icons.map(\.symbol)
        #expect(symbols.count > 500)
        #expect(Set(symbols).count == symbols.count)
        #expect(symbols.filter { UIImage(systemName: $0) == nil } == [])
    }

    @Test func gridFillsSixRowsWithThePlusTile() {
        #expect(Set(CategoryIconCatalog.gridIcons).count == 35)
        #expect(Set(CategoryIconCatalog.gridIcons).isSubset(of: catalog.icons.map(\.symbol)))
        #expect(CategoryIconCatalog.grid(extra: nil).count == 35)
        #expect(CategoryIconCatalog.grid(extra: "star.fill").count == 35)
        #expect(CategoryIconCatalog.grid(extra: "star.fill").last == "star.fill")
        for symbol in CategoryIconCatalog.gridIcons {
            #expect(!CategoryIconCatalog.accessibilityName(symbol).hasPrefix("symbol_"), "\(symbol)")
        }
    }

    @Test(arguments: [
        ("Taxi", "car.fill"), ("Такси", "car.fill"), ("mashinalar", "car.fill"), ("Oziq-ovqat", "cart.fill"),
        ("Кафе и рестораны", "cup.and.saucer.fill"), ("Dorixona", "pills.fill"), ("Card", "creditcard.fill"),
        ("Sovg‘alar", "gift.fill"), ("sovg'a", "gift.fill"), ("Ta’lim", "graduationcap.fill"),
        ("My dog", "pawprint.fill"), ("Boshqa", "tag.fill"),
    ])
    func suggestsAnIconForTheName(name: String, symbol: String) {
        #expect(catalog.suggestion(for: name) == symbol)
    }

    @Test(arguments: ["", "Steam", "Zzyzx", "Report category"])
    func suggestsNothingForOtherNames(name: String) {
        #expect(catalog.suggestion(for: name) == nil)
    }

    @Test func searchFindsWordsInEveryLanguageAndSymbolNames() {
        #expect(catalog.search("dog").contains("pawprint.fill"))
        #expect(catalog.search("собака").first == "pawprint.fill")
        #expect(catalog.search("mashi").contains("car.fill"))
        #expect(catalog.search("figure bowl") == ["figure.bowling"])
        #expect(catalog.search("qqqq").isEmpty)
        #expect(catalog.search(" ").contains("cart.fill"))
    }
}
