import SwiftUI
import Combine

struct MainTabView: View {
    @ObservedObject private var dataManager = DataManager.shared
    @ObservedObject private var tabManager = TabManager.shared
    @ObservedObject private var notifications = NotificationRouter.shared
    @Environment(\.scenePhase) private var scenePhase
    @State private var showingAddExpense = false
    /// Bottom safe-area inset of this device: 34 on Face ID iPhones, 0 on Home-button ones.
    @State private var bottomInset: CGFloat = 34

    var body: some View {
        let clearance = CompactTabBar.clearance(bottomInset: bottomInset)
        TabView(selection: $tabManager.selectedTab) {
            Tab("dashboard", image: "hero-home", value: 0) {
                DashboardView().toolbar(.hidden, for: .tabBar).reservesCompactTabBarSpace(clearance)
            }
            Tab("expenses", image: "hero-list-bullet", value: 1) {
                ExpenseListView().toolbar(.hidden, for: .tabBar).reservesCompactTabBarSpace(clearance)
            }
            Tab("recurring", image: "hero-arrow-path", value: 2) {
                RecurringExpensesView().toolbar(.hidden, for: .tabBar).reservesCompactTabBarSpace(clearance)
            }
            Tab("settings", image: "hero-cog-6-tooth", value: 3) {
                SettingsView().toolbar(.hidden, for: .tabBar).reservesCompactTabBarSpace(clearance)
            }
        }
        .tint(Color.accentColor)
        .background {
            GeometryReader { proxy in
                Color.clear
                    .onAppear { bottomInset = proxy.safeAreaInsets.bottom }
                    .onChange(of: proxy.safeAreaInsets.bottom) { _, inset in bottomInset = inset }
            }
            // Home-indicator inset only: the keyboard must not change the tab bar clearance.
            .ignoresSafeArea(.keyboard)
        }
        .overlay(alignment: .bottom) {
            CompactTabBar(selection: $tabManager.selectedTab, bottomInset: bottomInset)
                .ignoresSafeArea(.keyboard)
        }
        .fullScreenCover(isPresented: $showingAddExpense) {
            AddExpenseView()
        }
        .onAppear {
            dataManager.reloadFromSharedStorage()
            ProfileSwitcher.shared.drainWidgetInbox()
            dataManager.processRecurringExpenses()
            checkAddExpenseIntent()
        }
        .onReceive(NotificationCenter.default.publisher(for: .smartSpendOpenAddExpense)) { _ in
            checkAddExpenseIntent()
        }
        .task(id: notifications.route) {
            guard let route = notifications.route else { return }
            // An open form may hold typed text: wait until the user closes it.
            while Self.isShowingModal {
                try? await Task.sleep(for: .milliseconds(300))
                if Task.isCancelled { return }
            }
            tabManager.open(route)
            notifications.route = nil
        }
        .onChange(of: scenePhase) { _, newPhase in
            if newPhase == .active {
                dataManager.reloadFromSharedStorage()
                ProfileSwitcher.shared.drainWidgetInbox()
                dataManager.processRecurringExpenses()
                checkAddExpenseIntent()
            }
        }
    }

    private static var isShowingModal: Bool {
        UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
            .flatMap(\.windows)
            .contains { $0.rootViewController?.presentedViewController != nil }
    }

    private func checkAddExpenseIntent() {
        let defaults = UserDefaults(suiteName: "group.ai.humblebee.smartspend") ?? UserDefaults.standard
        guard defaults.bool(forKey: "openAddExpense") else { return }
        defaults.removeObject(forKey: "openAddExpense")
        tabManager.switchToExpensesTab()
        DispatchQueue.main.async {
            showingAddExpense = true
        }
    }
}

private extension View {
    /// Lifts a tab's content (scroll insets, bottom overlays like the entry bar)
    /// above the floating tab bar, the way the system tab bar would.
    func reservesCompactTabBarSpace(_ clearance: CGFloat) -> some View {
        // TabView pages ignore safe-area insets here, so floating controls
        // read the clearance explicitly.
        self
            .contentMargins(.bottom, clearance, for: .scrollContent)
            .environment(\.floatingTabBarClearance, clearance)
    }
}

/// Icon-only floating capsule (YouTube-style) replacing the taller labeled system tab bar.
private struct CompactTabBar: View {
    /// Visible bar height: 44 + 2 × 6 padding.
    static let barHeight: CGFloat = 56
    /// Face ID iPhones: the bar dips 10pt into the home-indicator area. Home-button
    /// iPhones have no inset, so the bar keeps a gap above the screen edge instead.
    static func bottomOffset(bottomInset: CGFloat) -> CGFloat {
        bottomInset > 0 ? -10 : 8
    }
    /// Space the bar covers above the safe area, reserved at the bottom of each tab.
    static func clearance(bottomInset: CGFloat) -> CGFloat {
        barHeight + bottomOffset(bottomInset: bottomInset)
    }

    @Binding var selection: Int
    let bottomInset: CGFloat
    @Namespace private var capsule
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private let items: [(image: String, key: String, id: String)] = [
        ("hero-home", "dashboard", "tab.dashboard"),
        ("hero-list-bullet", "expenses", "tab.expenses"),
        ("hero-arrow-path", "recurring", "tab.recurring"),
        ("hero-cog-6-tooth", "settings", "tab.settings")
    ]

    var body: some View {
        HStack(spacing: 4) {
            ForEach(items.indices, id: \.self) { index in
                let item = items[index]
                let isSelected = selection == index
                Button {
                    if !isSelected { Haptics.tick() }
                    selection = index
                } label: {
                    Image(item.image)
                        .renderingMode(.template)
                        .resizable()
                        .scaledToFit()
                        .frame(width: 24, height: 24)
                        .foregroundStyle(isSelected ? Color.primary : Color.secondary)
                        .frame(width: 76, height: 44)
                        .background {
                            if isSelected {
                                // One capsule that slides between items.
                                Capsule().fill(Color(.systemGray5))
                                    // Reduce Motion: no shared id, so the capsule cross-fades instead of sliding.
                                    .matchedGeometryEffect(id: reduceMotion ? "selection-\(item.id)" : "selection", in: capsule)
                            }
                        }
                        .contentShape(Capsule())
                }
                .buttonStyle(PressEffectButtonStyle())
                .accessibilityLabel(item.key.localized)
                .accessibilityIdentifier(item.id)
                .accessibilityAddTraits(isSelected ? .isSelected : [])
            }
        }
        .padding(6)
        .liquidGlassSurface(Capsule())
        .padding(.bottom, Self.bottomOffset(bottomInset: bottomInset))
        .animation(reduceMotion ? .easeInOut(duration: 0.2) : .snappy(duration: 0.3), value: selection)
    }
}

#Preview {
    MainTabView()
}
