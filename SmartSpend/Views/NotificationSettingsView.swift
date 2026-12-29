import SwiftUI

/// Which messages Cenzio may send. Everything is off until the user turns it on.
struct NotificationSettingsView: View {
    @ObservedObject private var alerts = SpendingAlerts.shared
    @Environment(\.openURL) private var openURL
    @Environment(\.scenePhase) private var scenePhase
    /// iOS does not let Cenzio send notifications; shown once the user wants them.
    @State private var isBlocked = false

    var body: some View {
        Form {
            Section {
                Toggle("spending_alerts".localized, isOn: Binding(
                    get: { alerts.isEnabled && !isBlocked },
                    set: { isOn in
                        guard isOn else { return alerts.turnOff() }
                        Task { isBlocked = !(await alerts.turnOn()) }
                    }
                ))
                .accessibilityIdentifier("notifications.spending")
            } footer: {
                Text("spending_alerts_footer".localized)
            }
            .listRowBackground(NightTheme.glassFill)

            if isBlocked {
                Section {
                    Button("notifications_open_settings".localized) {
                        if let url = URL(string: UIApplication.openNotificationSettingsURLString) { openURL(url) }
                    }
                } footer: {
                    Text("notifications_blocked".localized)
                }
                .listRowBackground(NightTheme.glassFill)
            }
        }
        .scrollContentBackground(.hidden)
        .background { NightGround().ignoresSafeArea() }
        .navigationTitle("notifications".localized)
        .navigationBarTitleDisplayMode(.inline)
        .task(id: scenePhase) {
            // The user may come back from iPhone Settings with another answer.
            guard scenePhase == .active, alerts.isEnabled || isBlocked else { return }
            isBlocked = !(await alerts.isAllowed())
        }
    }
}
