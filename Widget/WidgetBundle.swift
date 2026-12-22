import WidgetKit
import SwiftUI

@main
struct SmartSpendWidgetBundle: WidgetBundle {
    var body: some Widget {
        SmartSpendWidget()
        QuickAddWidget()
        BillsWidget()
        if #available(iOS 18.0, *) {
            SmartSpendControl()
        }
    }
}
