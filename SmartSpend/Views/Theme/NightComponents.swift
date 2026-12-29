import SwiftUI

// Shared parts from the approved mockup (TOKENS.md). Screens wire them up in later PRs.

// MARK: - Icon chip

/// A 32 pt rounded tile with an 18 pt glyph, at the start of a list row. Rows that use it
/// start their separator at `IconChip.separatorInset`.
struct IconChip: View {
    private enum Glyph { case symbol(String), hero(String), category(String) }
    private let glyph: Glyph
    var tint: Color = NightTheme.accent

    static let size: CGFloat = 32
    static let separatorInset: CGFloat = 60

    /// An SF Symbol glyph.
    init(systemName: String, tint: Color = NightTheme.accent) {
        glyph = .symbol(systemName)
        self.tint = tint
    }

    /// A category's icon; takes the icon name stored on the category.
    init(categoryIcon: String, tint: Color = NightTheme.accent) {
        glyph = .category(categoryIcon)
        self.tint = tint
    }

    /// A HeroIcon asset glyph.
    init(heroIcon: String, tint: Color = NightTheme.accent) {
        glyph = .hero(heroIcon)
        self.tint = tint
    }

    var body: some View {
        glyphView
            .foregroundStyle(tint)
            .frame(width: Self.size, height: Self.size)
            .background(NightTheme.iconFill, in: RoundedRectangle(cornerRadius: 9, style: .continuous))
            .accessibilityHidden(true)
    }

    @ViewBuilder private var glyphView: some View {
        switch glyph {
        case .symbol(let name): Image(systemName: name).font(.system(size: 18, weight: .medium))
        case .hero(let name): HeroIcon(systemName: name, size: 18)
        case .category(let name): CategoryIcon(name, size: 18)
        }
    }
}

// MARK: - Display amount

/// A money figure in Big Shoulders with a smaller unit ("so'm") that never shrinks. When the
/// row is too narrow the number steps down to 0.72 of its size, then switches to the compact
/// form ("5.2M so'm").
struct DisplayAmount: View {
    let amount: Double
    let currency: Currency
    var size: CGFloat = 30
    var relativeTo: Font.TextStyle = .title
    var color: Color = .primary

    var body: some View {
        ViewThatFits(in: .horizontal) {
            figure(CurrencyFormatter.formatFull(amount, currency: currency), scale: 1)
            figure(CurrencyFormatter.formatFull(amount, currency: currency), scale: 0.86)
            figure(CurrencyFormatter.formatFull(amount, currency: currency), scale: 0.72)
            figure(CurrencyFormatter.formatChartCompact(amount, currency: currency), scale: 1)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(CurrencyFormatter.formatFull(amount, currency: currency))
    }

    private func figure(_ text: String, scale: CGFloat) -> some View {
        let parts = Self.split(text)
        return HStack(alignment: .firstTextBaseline, spacing: size * 0.12) {
            Text(parts.number)
                .font(NightTheme.display(size * scale, weight: .heavy, relativeTo: relativeTo))
                .foregroundStyle(color)
                .monospacedDigit()
                .rollingNumber(amount)
            if let unit = parts.unit {
                Text(unit)
                    .font(NightTheme.display(size * 0.68, weight: .semibold, relativeTo: relativeTo))
                    .foregroundStyle(NightTheme.secondaryLabel)
            }
        }
        .lineLimit(1)
        .fixedSize()
    }

    /// Splits "7,534,000 so'm" into the number and the unit; other currencies keep their symbol.
    static func split(_ text: String) -> (number: String, unit: String?) {
        let unit = " so'm"
        guard text.hasSuffix(unit) else { return (text, nil) }
        return (String(text.dropLast(unit.count)), "so'm")
    }
}

// MARK: - Rolling number

private struct RollingNumberModifier: ViewModifier {
    let value: Double
    let animatesItself: Bool
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func body(content: Content) -> some View {
        // Reduce Motion needs the fade here: an outer `withAnimation` would still roll the digits.
        let rolling = content.contentTransition(reduceMotion ? .opacity : .numericText(value: value))
        if animatesItself {
            rolling.animation(reduceMotion ? nil : .snappy, value: value)
        } else {
            rolling
        }
    }
}

extension View {
    /// The digits of a number text roll to the new value.
    /// - Parameter animatesItself: false rolls only inside a `withAnimation`, so typing, search
    ///   and filters change the number at once.
    func rollingNumber(_ value: Double, animatesItself: Bool = true) -> some View {
        modifier(RollingNumberModifier(value: value, animatesItself: animatesItself))
    }
}

// MARK: - Step slide

/// Which way the last step went. A class, so the page that leaves also sees the new direction:
/// SwiftUI removes a view with the transition it was last drawn with.
@MainActor
final class StepDirection {
    var isForward = true
}

/// The next page comes in from the right, the previous one from the left, like the weekly
/// highlights. Put the page in a `ZStack` and give it an `id`. Reduce Motion only fades.
struct StepSlide: Transition {
    let direction: StepDirection
    let reduceMotion: Bool

    func body(content: Content, phase: TransitionPhase) -> some View {
        content
            .offset(x: reduceMotion ? 0 : -phase.value * (direction.isForward ? 48 : -48))
            .opacity(phase.isIdentity ? 1 : 0)
    }
}

// MARK: - Press

private struct PressEffectModifier: ViewModifier {
    let isPressed: Bool
    let scale: CGFloat
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func body(content: Content) -> some View {
        content
            .scaleEffect(isPressed && !reduceMotion ? scale : 1)
            .opacity(isPressed ? 0.85 : 1)
            .animation(reduceMotion ? nil : .spring(response: 0.2, dampingFraction: 0.6), value: isPressed)
    }
}

extension View {
    /// Shrinks a little while pressed, then springs back. Reduce Motion only dims.
    func pressEffect(_ isPressed: Bool, scale: CGFloat = 0.96) -> some View {
        modifier(PressEffectModifier(isPressed: isPressed, scale: scale))
    }
}

/// For buttons that draw their own shape inside the label. Not for full-width rows.
struct PressEffectButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.pressEffect(configuration.isPressed)
    }
}

// MARK: - Compact capsule button

/// A 44 pt capsule for secondary actions (empty states, inline actions). `quiet` drops the fill.
struct CompactCapsuleButtonStyle: ButtonStyle {
    var quiet = false
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        let dark = colorScheme == .dark
        let filled = !quiet && isEnabled
        configuration.label
            .font(.system(size: 15, weight: .semibold))
            .foregroundStyle(filled ? (dark ? NightTheme.ink : .white) : (isEnabled ? NightTheme.accent : NightTheme.secondaryLabel))
            .padding(.horizontal, 20)
            .frame(minHeight: 44)
            .background(filled ? (dark ? NightTheme.fg : NightTheme.ink) : NightTheme.iconFill, in: Capsule())
            .overlay { if !filled { Capsule().strokeBorder(NightTheme.hair, lineWidth: 1) } }
            .pressEffect(configuration.isPressed, scale: 0.97)
            .contentShape(Capsule())
    }
}

// MARK: - Empty state

/// Empty list or screen: a display title in sentence case, one line of body text and at most
/// one compact action.
struct NightEmptyState: View {
    let title: String
    var message: String?
    var actionTitle: String?
    var action: (() -> Void)?

    var body: some View {
        VStack(spacing: 8) {
            Text(title)
                .font(NightTheme.display(30, weight: .heavy, relativeTo: .title))
                .foregroundStyle(.primary)
                .accessibilityAddTraits(.isHeader)
            if let message {
                Text(message)
                    .font(.system(size: 15))
                    .foregroundStyle(NightTheme.secondaryLabel)
            }
            if let actionTitle, let action {
                Button(actionTitle, action: action)
                    .buttonStyle(CompactCapsuleButtonStyle())
                    .padding(.top, 8)
            }
        }
        .multilineTextAlignment(.center)
        .frame(maxWidth: .infinity)
        .padding(.horizontal, 32)
        .padding(.vertical, 24)
    }
}

// MARK: - Scroll edge fade

private struct ScrollEdgeFadeModifier: ViewModifier {
    let edge: VerticalEdge
    @Environment(\.colorScheme) private var colorScheme

    func body(content: Content) -> some View {
        if #available(iOS 26, *) {
            content.scrollEdgeEffectStyle(.soft, for: edge == .top ? .top : .bottom)
        } else {
            content.overlay(alignment: edge == .top ? .top : .bottom) { fade }
        }
    }

    /// iOS 18: the page ground fading out over the content, under the safe area.
    private var fade: some View {
        GeometryReader { proxy in
            let ground = colorScheme == .dark ? NightTheme.ink : NightTheme.day
            let inset = edge == .top ? proxy.safeAreaInsets.top : proxy.safeAreaInsets.bottom
            LinearGradient(colors: [ground, ground.opacity(0)],
                           startPoint: edge == .top ? .top : .bottom,
                           endPoint: edge == .top ? .bottom : .top)
                .frame(height: inset + 12)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: edge == .top ? .top : .bottom)
                .ignoresSafeArea(edges: edge == .top ? .top : .bottom)
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

// MARK: - Sheets

private struct NightSheetModifier: ViewModifier {
    func body(content: Content) -> some View {
        if #available(iOS 26, *) {
            // iOS 26 already draws the larger sheet corners.
            content.presentationBackground(NightTheme.sheetBackground)
        } else {
            content
                .presentationBackground(NightTheme.sheetBackground)
                .presentationCornerRadius(34)
        }
    }
}

extension View {
    /// Content scrolling under a screen edge fades out: the system soft edge on iOS 26, a
    /// ground-colored gradient on iOS 18.
    func scrollEdgeFade(_ edge: VerticalEdge) -> some View {
        modifier(ScrollEdgeFadeModifier(edge: edge))
    }

    /// Sheet look: #121620 at night, grouped background by day, 34 pt corners below iOS 26.
    /// Apply to the sheet's content.
    func nightSheet() -> some View {
        modifier(NightSheetModifier())
    }
}

// MARK: - Previews

#Preview("Shared parts") {
    ScrollView {
        VStack(alignment: .leading, spacing: 24) {
            HStack(spacing: 12) {
                IconChip(systemName: "cart")
                IconChip(systemName: "car", tint: NightTheme.statusOrange)
                IconChip(heroIcon: "heart", tint: NightTheme.statusRed)
            }
            DisplayAmount(amount: 7_534_000, currency: .uzs, size: 52, relativeTo: .largeTitle)
            DisplayAmount(amount: 987_654_321, currency: .uzs, size: 52, relativeTo: .largeTitle)
                .frame(width: 180, alignment: .leading)
            HStack {
                Text("+27%").foregroundStyle(NightTheme.statusGreen)
                Text("-3%").foregroundStyle(NightTheme.statusOrange)
                Text("Over").foregroundStyle(NightTheme.statusRed)
                Text("Secondary").foregroundStyle(NightTheme.secondaryLabel)
            }
            Button("Add") {}.buttonStyle(PrimaryCapsuleButtonStyle())
            Button("Add") {}.buttonStyle(PrimaryCapsuleButtonStyle()).disabled(true)
            NightEmptyState(title: "No expenses yet", message: "Add one to see it here.", actionTitle: "Add expense") {}
        }
        .padding(16)
    }
    .scrollEdgeFade(.top)
    .background(NightGround())
}
