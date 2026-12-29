import Testing
import UIKit
@testable import SmartSpend

struct CategorySymbolTests {
    @Test func everyOldPickerNameHasItsOwnSymbol() {
        #expect(CategorySymbol.oldNames.count == 30)
        for (name, symbol) in CategorySymbol.oldNames {
            #expect(UIImage(systemName: symbol) != nil, "\(name)")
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
