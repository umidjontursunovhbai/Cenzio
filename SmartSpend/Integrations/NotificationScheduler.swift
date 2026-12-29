import Foundation
@preconcurrency import UserNotifications

/// Where a tap on a notification leads.
enum NotificationRoute: Equatable {
    case home
    case budget(UUID)

    var userInfo: [String: String] {
        switch self {
        case .home: return ["route": "home"]
        case .budget(let id): return ["route": "budget", "id": id.uuidString]
        }
    }

    init?(userInfo: [AnyHashable: Any]) {
        switch userInfo["route"] as? String {
        case "home":
            self = .home
        case "budget":
            guard let id = (userInfo["id"] as? String).flatMap(UUID.init(uuidString:)) else { return nil }
            self = .budget(id)
        default:
            return nil
        }
    }
}

/// A local message, ready to hand to iOS. Ids start with the feature's own prefix
/// ("spending."), so each feature changes only its own messages.
struct PlannedNotification: Equatable {
    enum Moment: Equatable {
        case after(TimeInterval)
        case on(DateComponents)
    }

    let id: String
    let title: String
    let body: String
    /// Shown instead of the text while iPhone previews are hidden.
    let hiddenText: String
    let moment: Moment
    let route: NotificationRoute
}

@MainActor
protocol NotificationScheduling: AnyObject {
    func add(_ notification: PlannedNotification)
    /// Pending and already shown messages.
    func remove(ids: [String])
    func removeAll(prefix: String)
    /// Asks the user the first time; later returns their answer.
    func requestPermission() async -> Bool
    func isAllowed() async -> Bool
}

/// The only code that talks to `UNUserNotificationCenter`. Messages are local: no server.
@MainActor
final class NotificationScheduler: NotificationScheduling {
    static let shared = NotificationScheduler()

    private var center: UNUserNotificationCenter { .current() }

    func add(_ notification: PlannedNotification) {
        let content = UNMutableNotificationContent()
        content.title = notification.title
        content.body = notification.body
        content.sound = .default
        content.userInfo = notification.route.userInfo
        // One category per hidden text: iOS takes the placeholder from the category.
        content.categoryIdentifier = notification.hiddenText

        let trigger: UNNotificationTrigger
        switch notification.moment {
        case .after(let seconds):
            trigger = UNTimeIntervalNotificationTrigger(timeInterval: max(seconds, 1), repeats: false)
        case .on(let date):
            trigger = UNCalendarNotificationTrigger(dateMatching: date, repeats: false)
        }
        let request = UNNotificationRequest(identifier: notification.id, content: content, trigger: trigger)
        let category = UNNotificationCategory(
            identifier: notification.hiddenText, actions: [], intentIdentifiers: [],
            hiddenPreviewsBodyPlaceholder: notification.hiddenText)
        let center = center
        center.getNotificationCategories { known in
            center.setNotificationCategories(known.union([category]))
        }
        center.add(request) { error in
            if let error { debugLog("Notification was not scheduled: \(error.localizedDescription)") }
        }
    }

    func remove(ids: [String]) {
        guard !ids.isEmpty else { return }
        center.removePendingNotificationRequests(withIdentifiers: ids)
        center.removeDeliveredNotifications(withIdentifiers: ids)
    }

    func removeAll(prefix: String) {
        let center = center
        center.getPendingNotificationRequests { requests in
            center.removePendingNotificationRequests(withIdentifiers: requests.map(\.identifier).filter { $0.hasPrefix(prefix) })
        }
        center.getDeliveredNotifications { shown in
            center.removeDeliveredNotifications(withIdentifiers: shown.map(\.request.identifier).filter { $0.hasPrefix(prefix) })
        }
    }

    func requestPermission() async -> Bool {
        (try? await center.requestAuthorization(options: [.alert, .sound])) ?? false
    }

    func isAllowed() async -> Bool {
        switch await center.notificationSettings().authorizationStatus {
        case .authorized, .provisional, .ephemeral: return true
        default: return false
        }
    }
}
