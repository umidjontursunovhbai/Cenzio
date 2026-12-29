import Foundation
import UserNotifications

/// Shows messages while the app is open and keeps a tapped one until a screen can open it.
final class NotificationRouter: NSObject, ObservableObject, UNUserNotificationCenterDelegate {
    static let shared = NotificationRouter()

    /// The tapped message's target; `MainTabView` opens it and sets this back to nil.
    @Published var route: NotificationRoute?

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification,
                                withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([.banner, .list]) // no sound while the app is open
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse,
                                withCompletionHandler completionHandler: @escaping () -> Void) {
        let route = NotificationRoute(userInfo: response.notification.request.content.userInfo)
        DispatchQueue.main.async {
            if let route { self.route = route }
            completionHandler()
        }
    }
}
