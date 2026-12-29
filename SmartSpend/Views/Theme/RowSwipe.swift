import SwiftUI
import UIKit

/// A round button that grows in at the end of a row swiped left.
struct RowSwipeAction {
    let title: String
    /// A HeroIcon name.
    let icon: String
    /// Gray instead of red.
    var isQuiet = false
    let perform: () -> Void
}

/// What pulling a row most of the way does with its last action.
enum RowFullPull {
    case none
    /// The button takes the whole row, then the action removes it.
    case remove
    /// The action asks first; the row waits open.
    case ask
}

extension View {
    /// A left swipe makes room in the row instead of pushing it away: the title stays readable, the
    /// amount moves over, and round buttons grow in at the end. Pulling on stretches the last one
    /// into a capsule. Sets the row's insets, so apply it before the other `listRow` modifiers.
    /// - Parameter open: the one open row of the list; set it to nil to close that row.
    func rowSwipe(_ id: UUID, open: Binding<UUID?>, fullPull: RowFullPull = .none, isEnabled: Bool = true,
                  actions: [RowSwipeAction]) -> some View {
        modifier(RowSwipeModifier(id: id, openRow: open, fullPull: fullPull, isEnabled: isEnabled, actions: actions))
    }

    /// For the list: an open row closes as soon as the list scrolls.
    func closesRowSwipeOnScroll(_ open: Binding<UUID?>) -> some View {
        onScrollPhaseChange { _, phase in
            if phase == .interacting, open.wrappedValue != nil { open.wrappedValue = nil }
        }
    }
}

/// Where the row is on screen right now. While it animates, `shown` already holds the target.
@MainActor
private final class RowPosition {
    var value: CGFloat = 0
}

/// Writes every step of a running animation of `shown` into `position`. Has to be a view: an
/// animatable `ViewModifier` that only returns its content is never asked for the steps.
private struct RowPositionReader: View, Animatable {
    var shown: CGFloat
    let position: RowPosition

    nonisolated var animatableData: CGFloat {
        get { shown }
        set { shown = newValue }
    }

    var body: some View {
        let _ = position.value = shown
        Color.clear
    }
}

/// Ends the running animation and stands at the new value. A plain change would not: SwiftUI adds
/// it to the animation still running, and the row jumps back by the way that was left.
private struct StopHere: CustomAnimation {
    func animate<V: VectorArithmetic>(value: V, time: TimeInterval, context: inout AnimationContext<V>) -> V? { nil }

    func shouldMerge<V: VectorArithmetic>(previous: Animation, value: V, time: TimeInterval,
                                          context: inout AnimationContext<V>) -> Bool { true }
}

private struct RowSwipeModifier: ViewModifier {
    let id: UUID
    @Binding var openRow: UUID?
    let fullPull: RowFullPull
    let isEnabled: Bool
    let actions: [RowSwipeAction]

    /// How much room the row has made, in points.
    @State private var shown: CGFloat = 0
    @State private var startShown: CGFloat = 0
    @State private var position = RowPosition()
    @State private var width: CGFloat = 360
    @State private var armed = false

    private static let button: CGFloat = 44
    private static let gap: CGFloat = 8
    private static let edge: CGFloat = 12

    private var openWidth: CGFloat {
        Self.edge + CGFloat(actions.count) * Self.button + CGFloat(actions.count - 1) * Self.gap
    }
    /// Pulled past the open position.
    private var extra: CGFloat { max(0, shown - openWidth) }

    func body(content: Content) -> some View {
        content
            .padding(.trailing, min(max(shown, 0), openWidth))
            .offset(x: -extra)
            .padding(.horizontal, 16)
            .padding(.vertical, 13)
            .overlay {
                // While a row is open, a tap on any row only closes it.
                if openRow != nil {
                    Color.clear
                        .contentShape(Rectangle())
                        .onTapGesture { openRow = nil }
                        .accessibilityHidden(true)
                }
            }
            .overlay(alignment: .trailing) { buttons }
            .clipped()
            .background(RowPositionReader(shown: shown, position: position))
            .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
            .gesture(RowPan(isOpen: shown > 0, isEnabled: isEnabled, changed: pull, ended: release, cancelled: { close() }))
            .onChange(of: openRow) { _, row in if row != id, shown != 0 { settle(0) } }
            .onChange(of: isEnabled) { _, enabled in if !enabled, shown != 0 { close() } }
            .accessibilityActions {
                if isEnabled {
                    ForEach(actions.indices, id: \.self) { index in
                        Button(actions[index].title, action: actions[index].perform)
                    }
                }
            }
            .listRowInsets(EdgeInsets())
    }

    // MARK: - Buttons

    private var buttons: some View {
        HStack(spacing: Self.gap) {
            ForEach(actions.indices, id: \.self) { index in
                button(index)
            }
        }
        .padding(.trailing, Self.edge)
        .allowsHitTesting(shown > 0)
        .accessibilityHidden(shown <= 0)
    }

    private func button(_ index: Int) -> some View {
        let action = actions[index], isLast = index == actions.count - 1
        // The one at the edge comes first, the next follows it.
        let before = CGFloat(actions.count - 1 - index) * (Self.button + Self.gap)
        let progress = min(max((shown - before - 6) / (Self.button + Self.edge - 6), 0), 1)
        let stretch = isLast && fullPull != .none ? extra : 0
        let isWide = stretch > 56
        return Button { run(index) } label: {
            HStack(spacing: 6) {
                HeroIcon(action.icon, size: 20)
                    .scaleEffect(isLast && armed ? 1.18 : 1)
                    .rotationEffect(.degrees(isLast && armed ? -8 : 0))
                if isWide {
                    Text(action.title)
                        .font(.subheadline.weight(.semibold))
                        .lineLimit(1)
                        .fixedSize()
                        .transition(.opacity)
                }
            }
            .animation(.snappy(duration: 0.22), value: isWide)
            .animation(.snappy(duration: 0.22), value: armed)
            .foregroundStyle(action.isQuiet ? Color.primary : .white)
            .frame(width: Self.button + stretch, height: Self.button)
            .background(action.isQuiet ? Color(.tertiarySystemFill) : Color(.systemRed), in: Capsule())
            .clipShape(Capsule())
            .contentShape(Capsule())
        }
        .buttonStyle(PressedDim())
        .accessibilityLabel(action.title)
        .scaleEffect(0.3 + 0.7 * progress, anchor: .trailing)
        .opacity(min(1, progress * 1.6))
    }

    private struct PressedDim: ButtonStyle {
        func makeBody(configuration: Configuration) -> some View {
            configuration.label.brightness(configuration.isPressed ? -0.12 : 0)
        }
    }

    // MARK: - Pull

    private func pull(_ translation: CGFloat, began: Bool) {
        if began {
            // From where the row is, so one caught halfway does not jump to where it was going.
            startShown = position.value
            withAnimation(Animation(StopHere())) { shown = startShown }
            if let openRow, openRow != id { self.openRow = nil }
        }
        var next = startShown - translation
        if next < 0 { next = 0 }
        if fullPull == .none, next > openWidth { next = openWidth + rubber(next - openWidth) }
        shown = min(next, width - Self.edge)
        let isArmed = fullPull != .none && shown > width * 0.55
        if isArmed != armed {
            armed = isArmed
            UIImpactFeedbackGenerator(style: isArmed ? .medium : .light).impactOccurred()
        }
    }

    private func release(_ velocity: CGFloat) {
        if armed {
            run(actions.count - 1)
        } else if shown > openWidth * 0.5 && velocity < 300 || velocity < -400 {
            settle(openWidth, velocity: -velocity)
            openRow = id
        } else {
            close(velocity: -velocity)
        }
    }

    private func rubber(_ over: CGFloat) -> CGFloat { (1 - 1 / (over * 0.55 / 120 + 1)) * 60 }

    /// Goes on at the finger's speed. `velocity` is in points per second, positive while opening.
    private func settle(_ value: CGFloat, velocity: CGFloat = 0) {
        armed = false
        let distance = value - position.value
        // The spring counts speed in distances per second. Up to 15 it cannot overshoot.
        let speed = abs(distance) < 1 ? 0 : min(max(velocity / distance, -10), 15)
        withAnimation(.interpolatingSpring(duration: 0.38, bounce: 0, initialVelocity: speed)) { shown = value }
    }

    private func close(velocity: CGFloat = 0) {
        settle(0, velocity: velocity)
        if openRow == id { openRow = nil }
    }

    private func run(_ index: Int) {
        let action = actions[index]
        guard index == actions.count - 1 else {
            close()
            return action.perform()
        }
        switch fullPull {
        case .remove:
            withAnimation(.timingCurve(0.32, 0.72, 0, 1, duration: 0.24)) { shown = width - Self.edge } completion: {
                action.perform()
                if openRow == id { openRow = nil }
                armed = false
                // in case the row is still here
                Task {
                    try? await Task.sleep(for: .seconds(0.6))
                    if shown > openWidth { settle(0) }
                }
            }
        case .ask, .none:
            settle(openWidth)
            openRow = id
            action.perform()
        }
    }
}

/// A sideways pan that leaves vertical drags to the list. (A SwiftUI `DragGesture` on a row blocks
/// the list's own gestures.)
private struct RowPan: UIGestureRecognizerRepresentable {
    let isOpen: Bool
    let isEnabled: Bool
    let changed: (_ translation: CGFloat, _ began: Bool) -> Void
    let ended: (_ velocity: CGFloat) -> Void
    /// The system took the touch away (a call, an alert): never run an action then.
    let cancelled: () -> Void

    final class Coordinator: NSObject, UIGestureRecognizerDelegate {
        var isOpen = false

        func gestureRecognizerShouldBegin(_ recognizer: UIGestureRecognizer) -> Bool {
            guard let pan = recognizer as? UIPanGestureRecognizer else { return false }
            let velocity = pan.velocity(in: pan.view)
            return abs(velocity.x) > abs(velocity.y) && (velocity.x < 0 || isOpen)
        }
    }

    func makeCoordinator(converter: CoordinateSpaceConverter) -> Coordinator { Coordinator() }

    func makeUIGestureRecognizer(context: Context) -> UIPanGestureRecognizer {
        let pan = UIPanGestureRecognizer()
        pan.maximumNumberOfTouches = 1
        pan.delegate = context.coordinator
        return pan
    }

    func updateUIGestureRecognizer(_ recognizer: UIPanGestureRecognizer, context: Context) {
        context.coordinator.isOpen = isOpen
        if recognizer.isEnabled != isEnabled { recognizer.isEnabled = isEnabled }
    }

    func handleUIGestureRecognizerAction(_ recognizer: UIPanGestureRecognizer, context: Context) {
        switch recognizer.state {
        case .began:
            // start from here, so the row does not jump by the distance the pan needed to begin
            recognizer.setTranslation(.zero, in: recognizer.view)
            changed(0, true)
        case .changed: changed(recognizer.translation(in: recognizer.view).x, false)
        case .ended: ended(recognizer.velocity(in: recognizer.view).x)
        case .cancelled, .failed: cancelled()
        default: break
        }
    }
}
