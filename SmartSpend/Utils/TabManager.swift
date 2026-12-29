import SwiftUI

class TabManager: ObservableObject {
    static let shared = TabManager()
    
    @Published var selectedTab: Int = 0
    /// Category whose budget Home should open (a tapped notification); Home sets it back to nil.
    @Published var budgetToOpen: UUID?
    
    private init() {}
    
    func switchToExpensesTab() {
        selectedTab = 1 // Expenses tab index
    }

    func open(_ route: NotificationRoute) {
        selectedTab = 0
        switch route {
        case .home: break
        case .budget(let id): budgetToOpen = id
        }
    }
}
