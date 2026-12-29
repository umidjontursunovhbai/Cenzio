import SwiftUI

/// Tells the Add button when to hide its text: scrolling down hides it, scrolling up or reaching
/// the top brings it back. Only the button reads it, so a flip never redraws the page or its list.
@MainActor
@Observable
final class AddButtonScroll {
    private(set) var isCollapsed = false
    /// The furthest point in the current direction; a turn counts from here.
    @ObservationIgnored private var turn: CGFloat = 0

    /// A turn shorter than this is a trembling finger, not a new direction.
    static let threshold: CGFloat = 24

    /// - Parameter offset: distance from the top, without the bounce at both ends.
    func moved(to offset: CGFloat) {
        if offset <= 0 {
            turn = 0
            if isCollapsed { set(false) }
        } else if isCollapsed {
            turn = max(turn, offset)
            if offset < turn - Self.threshold { set(false); turn = offset }
        } else {
            turn = min(turn, offset)
            if offset > turn + Self.threshold { set(true); turn = offset }
        }
    }

    /// The scrolling view went away (a filter found nothing): there is no way left to scroll the
    /// text back. `turn` stays, so coming back to the same place does not hide it at once.
    func scrollViewGone() {
        if isCollapsed { set(false) }
    }

    /// Animated here, not on the button: its place on the page has to move together with its width.
    private func set(_ collapsed: Bool) {
        withAnimation(UIAccessibility.isReduceMotionEnabled ? .easeInOut(duration: 0.2) : .snappy(duration: 0.25)) {
            isCollapsed = collapsed
        }
    }
}

extension View {
    /// Put on the scroll view or list whose scrolling shortens the Add button.
    func shortensAddButton(_ scroll: AddButtonScroll) -> some View {
        onScrollGeometryChange(for: CGFloat.self) { geometry in
            let insets = geometry.contentInsets.top + geometry.contentInsets.bottom
            let end = max(geometry.contentSize.height + insets - geometry.containerSize.height, 0)
            let offset = min(max(geometry.contentOffset.y + geometry.contentInsets.top, 0), end)
            // Steps of 8 pt: the action does not run on every frame.
            return (offset / 8).rounded(.down) * 8
        } action: { _, offset in
            scroll.moved(to: offset)
        }
        .onDisappear { scroll.scrollViewGone() }
    }
}
