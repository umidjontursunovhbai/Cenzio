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
    func streetSaveArea(keyboardUp: Bool, enabled: Bool, saved: Bool, amount: String,
                        caption: String? = nil, title: String = "save".localized,
                        identifier: String, action: @escaping () -> Void) -> some View {
        modifier(StreetSaveAreaModifier(keyboardUp: keyboardUp, enabled: enabled, saved: saved,
                                        amount: amount, caption: caption, title: title,
                                        identifier: identifier, action: action))
    }
}

private struct StreetSaveAreaModifier: ViewModifier {
    let keyboardUp: Bool
    let enabled: Bool
    let saved: Bool
    let amount: String
    let caption: String?
    let title: String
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
                       caption: caption, title: title, identifier: identifier,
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
            if typeSize.isAccessibilitySize {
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
                } else if compact {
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
            let lit = litCount
            Canvas { ctx, size in StreetDrawing.city(ctx, size, palette, lit: lit) }
            TimelineView(.animation(minimumInterval: 1 / 30, paused: reduceMotion || !active || !visible || scenePhase != .active)) { tl in
                Canvas { ctx, size in
                    let t = reduceMotion ? 0 : tl.date.timeIntervalSinceReferenceDate
                    let driveOff = savedAt.map { max(0, tl.date.timeIntervalSince($0)) }
                    StreetDrawing.live(ctx, size, palette, t: t, headlight: headlight,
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

private struct StreetPalette {
    let dark: Bool
    var skyTop: Color { dark ? NightTheme.ink : Color(red: 0.62, green: 0.56, blue: 0.78) }
    var skyBottom: Color { dark ? Color(red: 0.07, green: 0.09, blue: 0.17) : Color(red: 0.98, green: 0.74, blue: 0.56) }
    var farBack: Color { dark ? Color(red: 0.13, green: 0.15, blue: 0.24) : Color(red: 0.62, green: 0.50, blue: 0.66) }
    var farFront: Color { dark ? Color(red: 0.09, green: 0.11, blue: 0.19) : Color(red: 0.52, green: 0.40, blue: 0.58) }
    var haze: Color { dark ? Color(red: 0.25, green: 0.28, blue: 0.42).opacity(0.35) : Color(red: 1, green: 0.82, blue: 0.70).opacity(0.45) }
    var near: Color { dark ? Color(red: 0.04, green: 0.05, blue: 0.10) : Color(red: 0.30, green: 0.20, blue: 0.34) }
    var rim: Color { dark ? Color(red: 0.55, green: 0.62, blue: 0.80).opacity(0.35) : Color(red: 1, green: 0.78, blue: 0.62).opacity(0.5) }
    var tree: Color { dark ? Color(red: 0.03, green: 0.08, blue: 0.07) : Color(red: 0.24, green: 0.20, blue: 0.28) }
    var road: Color { dark ? Color(red: 0.06, green: 0.07, blue: 0.11) : Color(red: 0.46, green: 0.38, blue: 0.48) }
    var kerb: Color { dark ? Color.white.opacity(0.12) : Color.white.opacity(0.25) }
    var windows: [Color] {
        [NightTheme.window, Color(red: 1, green: 0.86, blue: 0.55), Color(red: 1, green: 0.66, blue: 0.40)]
    }
}

/// Deterministic random numbers, so the city looks the same on every frame.
private struct Seeded {
    var state: UInt64
    mutating func next() -> Double {
        state = state &* 6364136223846793005 &+ 1442695040888963407
        return Double(state >> 33) / Double(UInt64(1) << 31)
    }
    mutating func range(_ a: Double, _ b: Double) -> Double { a + (b - a) * next() }
}

private enum StreetDrawing {
    /// Road band at the bottom; the Save capsule sits in its lower part.
    static let road: CGFloat = 104
    static let laneDashY: CGFloat = 76   // from the bottom
    static let taxiWheelsY: CGFloat = 84 // from the bottom

    static func lampXs(_ w: CGFloat) -> [CGFloat] { [w * 0.14, w * 0.5, w * 0.86] }

    static func city(_ ctx: GraphicsContext, _ size: CGSize, _ p: StreetPalette, lit: Int) {
        var slots: [CGRect] = []
        let w = size.width, h = size.height
        let street = h - road
        // sky
        ctx.fill(Path(CGRect(origin: .zero, size: size)),
                 with: .linearGradient(Gradient(colors: [p.skyTop, p.skyBottom]), startPoint: .zero, endPoint: CGPoint(x: 0, y: street)))
        if !p.dark { // sun just set behind the far city
            ctx.fill(Path(ellipseIn: CGRect(x: w * 0.2 - 90, y: street - 70, width: 180, height: 120)),
                     with: .radialGradient(Gradient(colors: [Color(red: 1, green: 0.8, blue: 0.55).opacity(0.9), .clear]),
                                           center: CGPoint(x: w * 0.2, y: street - 10), startRadius: 0, endRadius: 90))
        }
        var rng = Seeded(state: 7)
        let farBase = street - 18
        // far back row
        var x: CGFloat = -10
        while x < w {
            let bw = CGFloat(rng.range(22, 46)), bh = CGFloat(rng.range(30, 70))
            ctx.fill(Path(CGRect(x: x, y: farBase - bh - 12, width: bw, height: bh + 12)), with: .color(p.farBack))
            x += bw - 2
        }
        // landmarks in the far layer: dome and TV tower
        drawDome(ctx, cx: w * 0.3, base: farBase, color: p.farFront)
        drawTower(ctx, cx: w * 0.72, base: farBase, height: min(street - 20, 150), color: p.farFront, dark: p.dark)
        // far front row with faint window grids
        x = -6
        while x < w {
            let bw = CGFloat(rng.range(18, 38)), bh = CGFloat(rng.range(18, 48))
            let r = CGRect(x: x, y: farBase - bh, width: bw, height: bh)
            ctx.fill(Path(r), with: .color(p.farFront))
            if p.dark {
                var wy = r.minY + 5
                while wy < r.maxY - 4 {
                    var wx = r.minX + 4
                    while wx < r.maxX - 4 {
                        if rng.next() < 0.18 { ctx.fill(Path(CGRect(x: wx, y: wy, width: 2, height: 2)), with: .color(NightTheme.window.opacity(0.35))) }
                        wx += 5
                    }
                    wy += 6
                }
            }
            x += bw + CGFloat(rng.range(0, 6))
        }
        // haze band
        ctx.fill(Path(CGRect(x: 0, y: farBase - 20, width: w, height: 40)),
                 with: .linearGradient(Gradient(colors: [.clear, p.haze, .clear]),
                                       startPoint: CGPoint(x: 0, y: farBase - 20), endPoint: CGPoint(x: 0, y: farBase + 20)))
        // near street with varied roofs
        x = -4
        var i = 0
        while x < w {
            let bw = CGFloat(rng.range(34, 64)), bh = CGFloat(rng.range(36, min(96, Double(street) - 30)))
            let r = CGRect(x: x, y: street - bh, width: bw, height: bh)
            var path = Path(r)
            switch i % 4 {
            case 0: path.addRect(CGRect(x: r.minX + bw * 0.2, y: r.minY - 10, width: bw * 0.6, height: 10)) // stepped tier
            case 1: path.addRect(CGRect(x: r.maxX - 12, y: r.minY - 8, width: 8, height: 8)) // water tank
            case 2: path.addEllipse(in: CGRect(x: r.midX - bw * 0.3, y: r.minY - bw * 0.3, width: bw * 0.6, height: bw * 0.6)) // domed hall
            default: path.addRect(CGRect(x: r.midX, y: r.minY - 14, width: 1.5, height: 14)) // antenna
            }
            ctx.fill(path, with: .color(p.near))
            ctx.fill(Path(CGRect(x: r.maxX - 1.5, y: r.minY, width: 1.5, height: bh)), with: .color(p.rim))
            ctx.fill(Path(CGRect(x: r.minX, y: r.minY, width: bw, height: 1)), with: .color(p.rim))
            // aligned window grid, warm lit rooms
            var wy = r.minY + 8
            while wy < r.maxY - 8 {
                var wx = r.minX + 6
                while wx < r.maxX - 8 {
                    slots.append(CGRect(x: wx, y: wy, width: 4, height: 5))
                    wx += 8
                }
                wy += 10
            }
            x += bw + CGFloat(rng.range(2, 8))
            i += 1
        }
        // light `lit` windows, picked in a fixed shuffled order so a new day adds one window
        var order = Array(slots.indices)
        var pick = Seeded(state: 11)
        for k in order.indices.reversed() { order.swapAt(k, Int(pick.next() * Double(k + 1))) }
        for (n, idx) in order.prefix(lit).enumerated() {
            let c = p.windows[n % 3]
            ctx.fill(Path(slots[idx]), with: .color(c.opacity(p.dark ? 0.9 : 0.7)))
        }
        // trees along the pavement
        var tx: CGFloat = 20
        while tx < w {
            ctx.fill(Path(ellipseIn: CGRect(x: tx - 9, y: street - 22, width: 18, height: 20)), with: .color(p.tree))
            ctx.fill(Path(CGRect(x: tx - 1, y: street - 4, width: 2, height: 4)), with: .color(p.tree))
            tx += CGFloat(rng.range(48, 80))
        }
        // road, kerb, lane dashes
        ctx.fill(Path(CGRect(x: 0, y: street, width: w, height: road)), with: .color(p.road))
        ctx.fill(Path(CGRect(x: 0, y: street, width: w, height: 1.5)), with: .color(p.kerb))
        var dx: CGFloat = 6
        while dx < w {
            ctx.fill(Path(CGRect(x: dx, y: h - laneDashY, width: 16, height: 2)), with: .color(p.kerb))
            dx += 32
        }
        // lamps (posts; the glow breathes in the live layer)
        for lx in lampXs(w) {
            ctx.fill(Path(CGRect(x: lx - 1, y: street - 44, width: 2, height: 44)), with: .color(p.near.opacity(0.9)))
            ctx.fill(Path(CGRect(x: lx - 1, y: street - 44, width: 9, height: 2)), with: .color(p.near.opacity(0.9)))
            ctx.fill(Path(ellipseIn: CGRect(x: lx + 4, y: street - 43, width: 6, height: 4)), with: .color(NightTheme.window))
            // wet streak on the road
            ctx.fill(Path(CGRect(x: lx + 4, y: street + 6, width: 4, height: 26)),
                     with: .linearGradient(Gradient(colors: [NightTheme.window.opacity(0.35), .clear]),
                                           startPoint: CGPoint(x: 0, y: street + 6), endPoint: CGPoint(x: 0, y: street + 32)))
        }
    }

    private static func drawDome(_ ctx: GraphicsContext, cx: CGFloat, base: CGFloat, color: Color) {
        var p = Path(CGRect(x: cx - 22, y: base - 26, width: 44, height: 26))
        p.addEllipse(in: CGRect(x: cx - 18, y: base - 44, width: 36, height: 36))
        p.addRect(CGRect(x: cx - 0.75, y: base - 54, width: 1.5, height: 10))
        ctx.fill(p, with: .color(color))
    }

    private static func drawTower(_ ctx: GraphicsContext, cx: CGFloat, base: CGFloat, height: CGFloat,
                                  color: Color, dark: Bool) {
        let top = base - height
        var legs = Path()
        legs.move(to: CGPoint(x: cx - 14, y: base))
        legs.addLine(to: CGPoint(x: cx - 2, y: base - height * 0.35))
        legs.addLine(to: CGPoint(x: cx + 2, y: base - height * 0.35))
        legs.addLine(to: CGPoint(x: cx + 14, y: base))
        legs.addLine(to: CGPoint(x: cx + 8, y: base))
        legs.addLine(to: CGPoint(x: cx, y: base - height * 0.25))
        legs.addLine(to: CGPoint(x: cx - 8, y: base))
        legs.closeSubpath()
        legs.addRect(CGRect(x: cx - 2, y: top + height * 0.2, width: 4, height: height * 0.45))
        legs.addEllipse(in: CGRect(x: cx - 9, y: top + height * 0.22, width: 18, height: 10))
        legs.addRect(CGRect(x: cx - 0.75, y: top, width: 1.5, height: height * 0.22))
        ctx.fill(legs, with: .color(color))
        if dark {
            ctx.fill(Path(CGRect(x: cx - 6, y: top + height * 0.22 + 4, width: 12, height: 1.5)), with: .color(NightTheme.window.opacity(0.8)))
        }
    }

    static func towerTop(_ size: CGSize) -> CGPoint {
        let street = size.height - road
        let height = min(street - 20, 150)
        return CGPoint(x: size.width * 0.72, y: street - 18 - height)
    }

    static func live(_ ctx: GraphicsContext, _ size: CGSize, _ p: StreetPalette, t: Double,
                     headlight: Double, driveOff: Double?, still: Bool) {
        let w = size.width, h = size.height
        let street = h - road
        if p.dark {
            // moon
            let moon = CGPoint(x: w * 0.86, y: max(24, street * 0.22))
            ctx.fill(Path(ellipseIn: CGRect(x: moon.x - 26, y: moon.y - 26, width: 52, height: 52)),
                     with: .radialGradient(Gradient(colors: [Color.white.opacity(0.18), .clear]), center: moon, startRadius: 0, endRadius: 26))
            let crescent = Path(ellipseIn: CGRect(x: moon.x - 10, y: moon.y - 10, width: 20, height: 20))
                .subtracting(Path(ellipseIn: CGRect(x: moon.x - 5, y: moon.y - 12, width: 20, height: 20)))
            ctx.fill(crescent, with: .color(Color(white: 0.93)))
            // twinkling stars
            var rng = Seeded(state: 42)
            for _ in 0..<38 {
                let x = rng.range(0, Double(w)), y = rng.range(4, Double(street) * 0.6)
                let phase = rng.range(0, 6.28), speed = rng.range(0.4, 0.9)
                let a = still ? 0.7 : 0.5 + 0.25 * sin(t * speed + phase)
                let s = rng.next() < 0.2 ? 2.0 : 1.2
                ctx.fill(Path(ellipseIn: CGRect(x: x, y: y, width: s, height: s)), with: .color(.white.opacity(a)))
            }
            // shooting star every ~5.5 s, down-left, short tail
            if !still {
                let period = 5.5
                let cycle = floor(t / period), local = t - cycle * period
                if local < 0.8 {
                    var r = Seeded(state: UInt64(abs(cycle)) &+ 99)
                    let sx = r.range(Double(w) * 0.35, Double(w)), sy = r.range(6, Double(street) * 0.3)
                    let k = local / 0.8
                    let head = CGPoint(x: sx - 120 * k, y: sy + 50 * k)
                    var tail = Path()
                    tail.move(to: head)
                    tail.addLine(to: CGPoint(x: head.x + 30, y: head.y - 12.5))
                    ctx.stroke(tail, with: .linearGradient(Gradient(colors: [.white.opacity(1 - k), .clear]),
                                                         startPoint: head, endPoint: CGPoint(x: head.x + 30, y: head.y - 12.5)),
                               lineWidth: 1.5)
                }
            }
            // TV tower beacon
            let top = towerTop(size)
            let beacon = still ? 0.8 : 0.4 + 0.6 * max(0, sin(t * 1.6))
            ctx.fill(Path(ellipseIn: CGRect(x: top.x - 2, y: top.y - 2, width: 4, height: 4)), with: .color(.red.opacity(beacon)))
        }
        // lamp glow pools, breathing
        let breathe = still ? 1 : 0.9 + 0.1 * sin(t * 0.7)
        for lx in lampXs(w) {
            let c = CGPoint(x: lx + 7, y: street - 41)
            ctx.fill(Path(ellipseIn: CGRect(x: c.x - 22, y: c.y - 22, width: 44, height: 44)),
                     with: .radialGradient(Gradient(colors: [NightTheme.window.opacity(0.35 * breathe), .clear]), center: c, startRadius: 0, endRadius: 22))
            ctx.fill(Path(ellipseIn: CGRect(x: c.x - 34, y: street - 4, width: 68, height: 22)),
                     with: .radialGradient(Gradient(colors: [NightTheme.window.opacity((p.dark ? 0.22 : 0.15) * breathe), .clear]),
                                           center: CGPoint(x: c.x, y: street + 7), startRadius: 0, endRadius: 34))
        }
        // taxi: right to left at 60 pt/s with a 1.5 s pause; drives off fast after a save
        let span = Double(w) + 120
        let loop = span / 60 + 1.5
        func baseX(_ time: Double) -> Double {
            let local = time.truncatingRemainder(dividingBy: loop)
            return Double(w) + 40 - min(local, span / 60) * 60
        }
        var x: Double
        if still {
            x = Double(w) * 0.6
        } else if let off = driveOff {
            x = baseX(t - off) - 520 * off * off - 120 * off
        } else {
            x = baseX(t)
        }
        if still, driveOff != nil { x = -100 }
        let bob = still ? 0 : sin(t * 9) * 0.6
        drawTaxi(ctx, x: CGFloat(x), wheelsY: h - taxiWheelsY + CGFloat(bob), headlight: headlight, t: still ? 0 : t)
    }

    /// 44 pt taxi facing left (driving right to left).
    private static func drawTaxi(_ ctx: GraphicsContext, x: CGFloat, wheelsY: CGFloat, headlight: Double, t: Double) {
        // headlight beam ahead (to the left)
        var beam = Path()
        beam.move(to: CGPoint(x: x + 2, y: wheelsY - 9))
        beam.addLine(to: CGPoint(x: x - 70, y: wheelsY - 16))
        beam.addLine(to: CGPoint(x: x - 70, y: wheelsY + 2))
        beam.closeSubpath()
        ctx.fill(beam, with: .linearGradient(Gradient(colors: [Color(red: 1, green: 0.95, blue: 0.75).opacity(0.45 * headlight), .clear]),
                                             startPoint: CGPoint(x: x, y: 0), endPoint: CGPoint(x: x - 70, y: 0)))
        // body
        var body = Path(roundedRect: CGRect(x: x, y: wheelsY - 14, width: 44, height: 10), cornerRadius: 3)
        body.addRoundedRect(in: CGRect(x: x + 10, y: wheelsY - 22, width: 24, height: 9), cornerSize: CGSize(width: 4, height: 4))
        ctx.fill(body, with: .color(NightTheme.taxi))
        // windows and roof sign
        ctx.fill(Path(CGRect(x: x + 13, y: wheelsY - 20, width: 8, height: 6)), with: .color(Color(white: 0.15)))
        ctx.fill(Path(CGRect(x: x + 23, y: wheelsY - 20, width: 8, height: 6)), with: .color(Color(white: 0.15)))
        ctx.fill(Path(CGRect(x: x + 18, y: wheelsY - 25, width: 8, height: 3)), with: .color(Color(white: 0.95)))
        // checker stripe
        ctx.fill(Path(CGRect(x: x + 2, y: wheelsY - 10, width: 40, height: 1.5)), with: .color(Color(white: 0.1).opacity(0.6)))
        // headlight and tail light
        ctx.fill(Path(ellipseIn: CGRect(x: x - 1, y: wheelsY - 12, width: 4, height: 3)),
                 with: .color(Color(red: 1, green: 0.95, blue: 0.75).opacity(0.4 + 0.6 * headlight)))
        ctx.fill(Path(CGRect(x: x + 42, y: wheelsY - 12, width: 2, height: 3)), with: .color(.red.opacity(0.8)))
        // wheels, turning spokes
        for wx in [x + 10, x + 34] {
            ctx.fill(Path(ellipseIn: CGRect(x: wx - 4.5, y: wheelsY - 8, width: 9, height: 9)), with: .color(Color(white: 0.08)))
            let a = -t * 12
            var spoke = Path()
            spoke.move(to: CGPoint(x: wx - 3 * cos(a), y: wheelsY - 3.5 - 3 * sin(a)))
            spoke.addLine(to: CGPoint(x: wx + 3 * cos(a), y: wheelsY - 3.5 + 3 * sin(a)))
            ctx.stroke(spoke, with: .color(Color(white: 0.5)), lineWidth: 1)
        }
    }
}
