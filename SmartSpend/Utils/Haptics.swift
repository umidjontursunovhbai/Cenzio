import UIKit

/// Haptics for actions that often close their own screen, where `.sensoryFeedback` can be
/// removed before it plays.
@MainActor
enum Haptics {
    /// Something was saved.
    static func saved() { UINotificationFeedbackGenerator().notificationOccurred(.success) }
    /// Something was deleted for good, after a confirmation.
    static func deleted() { UINotificationFeedbackGenerator().notificationOccurred(.warning) }
    /// Something was deleted and can still be undone.
    static func removed() { UINotificationFeedbackGenerator().notificationOccurred(.success) }
    /// A deleted item came back.
    static func restored() { UIImpactFeedbackGenerator(style: .light).impactOccurred() }
    /// A selection moved one step.
    static func tick() { UISelectionFeedbackGenerator().selectionChanged() }
}
