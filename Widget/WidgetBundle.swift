import WidgetKit
import SwiftUI

@main
struct SmartSpendWidgetBundle: WidgetBundle {
    var body: some Widget {
        SmartSpendWidget()
        QuickAddWidget()
        if #available(iOS 18.0, *) {
            SmartSpendControl()
        }
    }
}
