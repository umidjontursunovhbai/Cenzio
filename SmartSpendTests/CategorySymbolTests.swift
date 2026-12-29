import Testing
import UIKit
@testable import SmartSpend

struct CategorySymbolTests {
    @Test func everyOldPickerNameHasItsOwnSymbol() {
        for name in UserCategory.presetIcons {
            let symbol = CategorySymbol.oldNames[name]
            #expect(symbol != nil, "\(name)")
            #expect(symbol.flatMap { UIImage(systemName: $0) } != nil, "\(name)")
        }
    }

    @Test func symbolNamesAreDrawnAsTheyAre() {
        #expect(CategorySymbol.name(for: "fork.knife") == "fork.knife")
        #expect(CategorySymbol.name(for: "car.fill") == "car.fill")
        #expect(CategorySymbol.name(for: "truck") == "truck.box.fill")
    }

    @Test func unknownNamesFallBackToTheTag() {
        #expect(CategorySymbol.name(for: "no-such-icon") == "tag.fill")
        #expect(CategorySymbol.name(for: "") == "tag.fill")
    }
}
