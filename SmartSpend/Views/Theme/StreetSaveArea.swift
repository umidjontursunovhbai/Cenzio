import SwiftUI
import UIKit

// MARK: - Form modifier

extension View {
    /// The "Living street" save area of the expense forms (Add, Edit, Voice result, Recurring).
    /// Keyboard down: a night street fills the free space under the fields, Save sits on the road.
    /// Keyboard up: only a 52 pt strip (amount left, compact Save right) rides on the keyboard.
    /// The street never moves with the keyboard: it stays at the bottom of the screen, behind it.
    /// A tap on the form outside a field closes the keyboard.
    /// The form does not bounce when it fits, and scrolls only when it does not.
    /// `showsStreet: false` leaves only the Save button on the page colour (Recurring: a long form).
    func streetSaveArea(keyboardUp: Bool, enabled: Bool, saved: Bool, amount: String,
                        caption: String? = nil, title: String = "save".localized, showsStreet: Bool = true,
                        identifier: String, action: @escaping () -> Void) -> some View {
        modifier(StreetSaveAreaModifier(keyboardUp: keyboardUp, enabled: enabled, saved: saved,
                                        amount: amount, caption: caption, title: title,
                                        showsStreet: showsStreet, identifier: identifier, action: action))
    }
}

private struct StreetSaveAreaModifier: ViewModifier {
    let keyboardUp: Bool
    let enabled: Bool
    let saved: Bool
    let amount: String
    let caption: String?
    let title: String
    let showsStreet: Bool
    let identifier: String
    let action: () -> Void

    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// Space under the content down to the screen edge. Never includes the inset this view adds:
    /// the scene height depends on it, and a value that fed back made the scene flip between sizes.
    @State private var spaceBelowContent: CGFloat = 0
    /// Home-indicator inset, without the keyboard.
    @State private var bottomSafeArea: CGFloat = 0
    @State private var sceneHeight: CGFloat = StreetSaveAreaModifier.minScene
    @State private var streetHeight: CGFloat = StreetSaveAreaModifier.minScene
    /// True until the keyboard has fully left the screen, so it outlives the field focus.
    @State private var keyboardOnScreen = false

    static let minScene: CGFloat = 170
    static let maxScene: CGFloat = 460

    private var curve: Animation {
        reduceMotion ? .easeInOut(duration: 0.2) : .timingCurve(0.38, 0.7, 0.125, 1, duration: 0.25)
    }

    func body(content: Content) -> some View {
        content
            .scrollBounceBehavior(.basedOnSize)
            .onScrollGeometryChange(for: CGFloat.self) { geo in
                geo.containerSize.height - geo.contentInsets.top - geo.contentSize.height
            } action: { _, space in
                spaceBelowContent = space
                updateScene()
            }
            .background(KeyboardDismissTap())
            .safeAreaInset(edge: .bottom, spacing: 0) {
                // Only reserves room; the street and the strip are drawn in the overlays below.
                Color.clear
                    .frame(height: keyboardUp ? KeyboardSaveStrip.height : streetHeight)
                    .allowsHitTesting(false)
            }
            .background {
                GeometryReader { proxy in
                    Color.clear.onChange(of: proxy.safeAreaInsets.bottom, initial: true) { _, inset in
                        bottomSafeArea = inset
                        updateScene()
                    }
                }
                .ignoresSafeArea(.keyboard)
            }
            .overlay { street }
            .overlay(alignment: .bottom) { strip }
            .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillShowNotification)) { _ in
                keyboardOnScreen = true
            }
            .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardDidHideNotification)) { _ in
                keyboardOnScreen = false
                updateScene()
            }
    }

    /// Pinned to the bottom of the screen; the keyboard slides over it and uncovers it.
    private var street: some View {
        StreetSaveArea(active: !keyboardUp, enabled: enabled, saved: saved, amount: amount,
                       caption: caption, title: title, showsStreet: showsStreet, identifier: identifier,
                       sceneHeight: sceneHeight, action: action)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { streetHeight = $0 }
            .animation(curve) { street in
                street
                    .opacity(keyboardUp ? 0 : 1)
                    .offset(y: keyboardUp && !reduceMotion ? 24 : 0)
            }
            .allowsHitTesting(!keyboardUp)
            .accessibilityHidden(keyboardUp)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
            .ignoresSafeArea(.keyboard, edges: .bottom)
    }

    private var strip: some View {
        KeyboardSaveStrip(enabled: enabled, saved: saved, amount: amount, title: title,
                          identifier: identifier, action: action)
            .animation(curve) { $0.opacity(keyboardUp ? 1 : 0) }
            .allowsHitTesting(keyboardUp)
            .accessibilityHidden(!keyboardUp)
    }

    /// Never measured while the keyboard is up or still sliding: the scene keeps its height.
    private func updateScene() {
        guard !keyboardUp, !keyboardOnScreen, !typeSize.isAccessibilitySize else { return }
        let target = min(max(spaceBelowContent - bottomSafeArea, Self.minScene), Self.maxScene).rounded()
        if abs(target - sceneHeight) > 1 { sceneHeight = target }
    }
}

// MARK: - Tap outside to close the keyboard

/// Closes the keyboard on a tap anywhere in the form that is not a field or a control.
/// UIKit, because a SwiftUI tap gesture on a Form also fires on its text fields.
private struct KeyboardDismissTap: UIViewRepresentable {
    func makeUIView(context: Context) -> AnchorView { AnchorView() }
    func updateUIView(_ view: AnchorView, context: Context) {}

    final class AnchorView: UIView, UIGestureRecognizerDelegate {
        private lazy var tap: UITapGestureRecognizer = {
            let tap = UITapGestureRecognizer(target: self, action: #selector(closeKeyboard))
            tap.cancelsTouchesInView = false
            tap.delegate = self
            return tap
        }()

        override func willMove(toWindow newWindow: UIWindow?) {
            super.willMove(toWindow: newWindow)
            tap.view?.removeGestureRecognizer(tap)
            newWindow?.addGestureRecognizer(tap)
        }

        @objc private func closeKeyboard() { window?.endEditing(true) }

        /// The view of the screen this form is on, so taps in a sheet above it are left alone.
        private var screenView: UIView? {
            var responder: UIResponder? = self
            while let current = responder {
                if let controller = current as? UIViewController { return controller.view }
                responder = current.next
            }
            return nil
        }

        func gestureRecognizer(_ recognizer: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
            guard let touched = touch.view, let screenView, touched.isDescendant(of: screenView) else { return false }
            var scrollViews = 0
            var view: UIView? = touched
            while let current = view, current !== screenView {
                if current is UITextInput || current is UIControl { return false }
                if current is UIScrollView { scrollViews += 1 }
                view = current.superview
            }
            // One scroll view is the form itself; two means the suggestion chips inside it.
            return scrollViews == 1
        }

        func gestureRecognizer(_ recognizer: UIGestureRecognizer,
                               shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool { true }
    }
}

// MARK: - Save button

private struct StreetSaveButton: View {
    let title: String
    let enabled: Bool
    let saved: Bool
    let identifier: String
    let compact: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Label { Text(title) } icon: { if saved { Image(systemName: "checkmark") } }
                .labelStyle(SaveLabelStyle(showsIcon: saved))
        }
        .buttonStyle(TaxiCapsuleButtonStyle(compact: compact))
        .disabled(!enabled && !saved)
        .accessibilityIdentifier(identifier)
        .accessibilityLabel(title)
    }
}

// MARK: - Keyboard strip

/// Amount and Save on top of the keyboard. Its panel owns the rounded top and continues behind
/// the keyboard, so the two read as one surface.
private struct KeyboardSaveStrip: View {
    let enabled: Bool
    let saved: Bool
    let amount: String
    let title: String
    let identifier: String
    let action: () -> Void

    static let height: CGFloat = 52

    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        HStack(spacing: 12) {
            Text(amount)
                .font(.headline.monospacedDigit())
                .foregroundStyle(enabled ? Color.primary : NightTheme.secondaryLabel)
                .lineLimit(1)
                .minimumScaleFactor(0.6)
            Spacer(minLength: 8)
            StreetSaveButton(title: title, enabled: enabled, saved: saved,
                             identifier: identifier, compact: true, action: action)
        }
        .padding(.leading, 20)
        .padding(.trailing, 8)
        .frame(height: Self.height)
        .dynamicTypeSize(...DynamicTypeSize.accessibility1)
        .background {
            UnevenRoundedRectangle(topLeadingRadius: 26, topTrailingRadius: 26, style: .continuous)
                .fill(colorScheme == .dark ? Color(red: 0.125, green: 0.125, blue: 0.133)
                                           : Color(red: 0.84, green: 0.85, blue: 0.875))
                .ignoresSafeArea(.all, edges: .bottom)
        }
    }
}

// MARK: - Save area

/// The street scene with the full-width Save on its road.
struct StreetSaveArea: View {
    let active: Bool
    let enabled: Bool
    let saved: Bool
    let amount: String
    let caption: String?
    let title: String
    let showsStreet: Bool
    let identifier: String
    let sceneHeight: CGFloat
    let action: () -> Void

    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.colorScheme) private var colorScheme

    private var saveButton: some View {
        StreetSaveButton(title: title, enabled: enabled, saved: saved,
                         identifier: identifier, compact: false, action: action)
    }

    var body: some View {
        VStack(spacing: 0) {
            if let caption {
                HStack {
                    Text(caption).foregroundStyle(NightTheme.secondaryLabel)
                    Spacer()
                    Text(amount).fontWeight(.semibold).monospacedDigit()
                }
                .font(.subheadline)
                .padding(.horizontal, 28)
                .padding(.vertical, 8)
                .accessibilityElement(children: .combine)
            }
            if typeSize.isAccessibilitySize || !showsStreet {
                saveButton
                    .padding(.horizontal, 28)
                    .padding(.vertical, 12)
            } else {
                ZStack(alignment: .bottom) {
                    StreetScene(active: active, enabled: enabled, saved: saved)
                        .accessibilityHidden(true)
                    saveButton
                        .padding(.horizontal, 28)
                        .padding(.bottom, 10)
                }
                .frame(height: max(sceneHeight - (caption == nil ? 0 : 38), StreetSaveAreaModifier.minScene))
                .clipped()
                .background {
                    StreetPalette(dark: colorScheme == .dark).road.ignoresSafeArea(.container, edges: .bottom)
                }
            }
        }
        .background(NightGround())
    }
}

private struct SaveLabelStyle: LabelStyle {
    let showsIcon: Bool
    func makeBody(configuration: Configuration) -> some View {
        HStack(spacing: 6) {
            if showsIcon { configuration.icon.transition(.scale.combined(with: .opacity)) }
            configuration.title
        }
    }
}

/// Taxi-yellow capsule. Enabled: dark label, a light sheen every 4.6 s and a soft warm glow.
/// Disabled: a quiet road-coloured fill with a hairline. Press scales to .97.
struct TaxiCapsuleButtonStyle: ButtonStyle {
    let compact: Bool
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: compact ? 15 : 17, weight: .semibold))
            .foregroundStyle(isEnabled ? NightTheme.ink : NightTheme.secondaryLabel)
            .padding(.horizontal, compact ? 22 : 0)
            .frame(maxWidth: compact ? nil : .infinity, minHeight: compact ? 36 : 52)
            .background {
                if isEnabled {
                    Capsule().fill(NightTheme.taxi)
                        .overlay { if !compact && !reduceMotion { Sheen().clipShape(Capsule()) } }
                        .shadow(color: compact ? .clear : NightTheme.taxi.opacity(0.45), radius: 14, y: 4)
                } else if compact || colorScheme == .light {
                    Capsule().fill(colorScheme == .dark ? Color(red: 0.09, green: 0.11, blue: 0.17)
                                                        : Color(red: 0.77, green: 0.74, blue: 0.81))
                } else {
                    Capsule().fill(.ultraThinMaterial)
                        .overlay { Capsule().strokeBorder(NightTheme.hair, lineWidth: 1) }
                }
            }
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .animation(.snappy(duration: 0.15), value: configuration.isPressed)
            .frame(minHeight: 44)
            .contentShape(Rectangle())
    }

    private struct Sheen: View {
        var body: some View {
            TimelineView(.animation(minimumInterval: 1 / 30)) { context in
                GeometryReader { geo in
                    let t = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 4.6)
                    let p = min(t / 0.9, 1)
                    LinearGradient(colors: [.white.opacity(0), .white.opacity(0.55), .white.opacity(0)],
                                   startPoint: .leading, endPoint: .trailing)
                        .frame(width: 60)
                        .rotationEffect(.degrees(18))
                        .offset(x: -80 + (geo.size.width + 160) * p)
                        .opacity(t < 0.9 ? 1 : 0)
                }
            }
            .allowsHitTesting(false)
        }
    }
}

// MARK: - Scene

/// Night street (dusk in light mode). The static city is one Canvas drawn on size change; the
/// moving bits (stars, shooting star, lamp glow, taxi) are a second Canvas on a 30 fps timeline
/// that pauses with Reduce Motion or when off-screen.
private struct StreetScene: View {
    /// False while the keyboard covers the scene; its loops hold.
    let active: Bool
    let enabled: Bool
    let saved: Bool

    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.scenePhase) private var scenePhase
    @State private var visible = false
    @State private var savedAt: Date?
    @State private var headlight: Double = 0
    @ObservedObject private var dataManager = DataManager.shared

    /// Lit windows = days of this month with an expense (plus today once saved).
    private var litCount: Int {
        let cal = Calendar.current, now = Date()
        var days = Set(dataManager.expenses
            .filter { cal.isDate($0.date, equalTo: now, toGranularity: .month) }
            .map { cal.component(.day, from: $0.date) })
        if saved { days.insert(cal.component(.day, from: now)) }
        return days.count
    }

    var body: some View {
        let dark = colorScheme == .dark
        let palette = StreetPalette(dark: dark)
        ZStack {
            let lit = litCount, city = StreetCity.current
            Canvas { ctx, size in StreetDrawing.city(ctx, size, palette, city, lit: lit) }
            TimelineView(.animation(minimumInterval: 1 / 30, paused: reduceMotion || !active || !visible || scenePhase != .active)) { tl in
                Canvas { ctx, size in
                    let t = reduceMotion ? 0 : tl.date.timeIntervalSinceReferenceDate
                    let driveOff = savedAt.map { max(0, tl.date.timeIntervalSince($0)) }
                    StreetDrawing.live(ctx, size, palette, city, t: t, headlight: headlight,
                                       driveOff: driveOff, still: reduceMotion)
                }
            }
        }
        .allowsHitTesting(false)
        .onAppear { visible = true; headlight = enabled ? 1 : 0.35 }
        .onDisappear { visible = false }
        .onChange(of: enabled) { _, on in withAnimation(.easeInOut(duration: 0.3)) { headlight = on ? 1 : 0.35 } }
        .onChange(of: saved) { _, done in if done && !reduceMotion { savedAt = Date() } }
    }
}
