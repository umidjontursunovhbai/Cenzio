import Foundation

/// Sends a local message when a category gets close to or over its monthly budget, and when
/// the month is well above the usual.
/// The check runs when data changes; nothing runs on a timer and nothing leaves the device.
@MainActor
final class SpendingAlerts: ObservableObject {
    static let shared = SpendingAlerts(dataManager: .shared, defaults: AppLanguage.defaults,
                                       scheduler: NotificationScheduler.shared,
                                       isSyncing: { CloudSyncController.shared.status == .syncing })

    /// Belongs to this device; not synced and not part of a profile.
    static let enabledKey = "notifications.spendingAlerts"
    /// Belongs to a profile (see `DataManager.persistedKeys`).
    nonisolated static let sentKey = "spendingAlerts.sent"
    static let idPrefix = "spending."
    /// Time to undo or correct an expense before its message shows.
    static let delay: TimeInterval = 10

    @Published private(set) var isEnabled: Bool

    private let dataManager: DataManager
    private let defaults: UserDefaults
    private let scheduler: NotificationScheduling
    /// While iCloud is still bringing records in, past months may be incomplete.
    private let isSyncing: () -> Bool

    init(dataManager: DataManager, defaults: UserDefaults, scheduler: NotificationScheduling,
         isSyncing: @escaping () -> Bool = { false }) {
        self.dataManager = dataManager
        self.defaults = defaults
        self.scheduler = scheduler
        self.isSyncing = isSyncing
        isEnabled = defaults.bool(forKey: Self.enabledKey)
    }

    func start() {
        dataManager.onSpendingChanged = { [weak self] change in
            // Every data change happens on the main thread.
            MainActor.assumeIsolated { self?.check(change) }
        }
        dataManager.onSettingsCleared = { [weak self] in
            MainActor.assumeIsolated { self?.turnOff() }
        }
    }

    /// Returns false when the user has not allowed notifications; the switch then stays off.
    func turnOn() async -> Bool {
        guard await scheduler.requestPermission() else { return false }
        setEnabled(true)
        check(.quiet) // spending from before the switch is not news
        return true
    }

    func turnOff() {
        setEnabled(false)
        defaults.removeObject(forKey: Self.sentKey)
        scheduler.removeAll(prefix: Self.idPrefix)
    }

    func isAllowed() async -> Bool { await scheduler.isAllowed() }

    /// Another Apple ID's data is shown now: messages about the previous one go away.
    func profileDidChange() {
        scheduler.removeAll(prefix: Self.idPrefix)
    }

    func check(_ change: SpendingChange, now: Date = Date()) {
        guard isEnabled else { return }
        let names = Dictionary(dataManager.userCategories.map { ($0.id, $0.name) }, uniquingKeysWith: { first, _ in first })
        let limits = dataManager.categoryBudgets.reduce(into: [UUID: Double]()) { limits, budget in
            guard budget.isEnabled, budget.amount > 0, names[budget.categoryId] != nil else { return }
            limits[budget.categoryId] = budget.amount
        }
        var usual = UsualSpending(expenses: dataManager.expenses, on: now)
        // Half-filled past months look low, so a high result is not trusted yet.
        if usual?.isHigh == true, isSyncing() { usual = nil }
        let plan = SpendingAlertPlanner.plan(change, expenses: dataManager.expenses, limits: limits,
                                             usual: usual, sent: sent, delay: Self.delay, now: now)
        if plan.sent != sent { sent = plan.sent }
        scheduler.remove(ids: plan.cancel.map { Self.idPrefix + $0 })
        if let alert = plan.send { scheduler.add(Self.notification(alert, category: alert.categoryId.flatMap { names[$0] })) }
    }

    /// No money amounts: the text can show on the Lock Screen.
    static func notification(_ alert: SpendingAlert, category: String?) -> PlannedNotification {
        let title: String
        let body: String
        let name = category ?? ""
        switch alert.kind {
        case .near:
            title = (alert.percent >= 100 ? "alert_budget_used_title" : "alert_budget_near_title").localized(with: name)
            body = "alert_budget_near_body".localized(with: alert.percent)
        case .over:
            title = "alert_budget_over_title".localized(with: name)
            body = "alert_budget_over_body".localized
        case .usual:
            title = "alert_usual_title".localized
            body = category.map { "alert_usual_body_category".localized(with: alert.percent, $0) }
                ?? "alert_usual_body".localized(with: alert.percent)
        }
        let route = alert.kind == .usual ? .home : alert.categoryId.map(NotificationRoute.budget) ?? .home
        return PlannedNotification(id: idPrefix + alert.key, title: title, body: body,
                                   hiddenText: "alert_hidden_text".localized,
                                   moment: .after(delay), route: route)
    }

    private var sent: SpendingAlertPlanner.Sent {
        get { defaults.dictionary(forKey: Self.sentKey) as? SpendingAlertPlanner.Sent ?? [:] }
        set { defaults.set(newValue, forKey: Self.sentKey) }
    }

    private func setEnabled(_ value: Bool) {
        isEnabled = value
        defaults.set(value, forKey: Self.enabledKey)
    }
}
