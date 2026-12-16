import SwiftUI
import UIKit

/// Light and dark as one button: the sun by day, the moon by night, in the app's outline icon style.
/// A tap turns one into the other while the new theme opens in a circle from the button.
struct SkyButton: View {
    /// Called with the theme to switch to and the button's center in the window.
    let turn: (AppearanceMode, CGPoint) -> Void

    @Environment(\.colorScheme) private var colorScheme
    @State private var anchor = WindowAnchor()

    var body: some View {
        let dark = colorScheme == .dark
        Button {
            UIImpactFeedbackGenerator(style: .medium).impactOccurred()
            turn(dark ? .light : .dark, anchor.center)
        } label: {
            SkyIcon(dark: dark)
                .background(WindowAnchorView(anchor: anchor))
        }
        .accessibilityLabel("appearance".localized)
        .accessibilityValue((dark ? AppearanceMode.dark : .light).title)
        .accessibilityIdentifier("settings.appearance")
    }
}

/// Heroicons sun and moon on one spot.
private struct SkyIcon: View {
    let dark: Bool

    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private static let size: CGFloat = 22

    var body: some View {
        ZStack {
            sun
                .rotationEffect(.degrees(dark ? 70 : 0))
                .scaleEffect(dark ? 0.5 : 1)
                .opacity(dark ? 0 : 1)
            HeroIcon("moon", size: Self.size)
                .rotationEffect(.degrees(dark ? 0 : -80))
                .scaleEffect(dark ? 1 : 0.5)
                .opacity(dark ? 1 : 0)
        }
        .foregroundStyle(NightTheme.accent)
        .animation(reduceMotion ? nil : .spring(duration: 0.55, bounce: 0.15), value: dark)
        .frame(width: 30, height: 30)
    }

    private var sun: some View {
        Canvas { ctx, size in
            // the 24-unit grid of the icon set
            ctx.scaleBy(x: size.width / 24, y: size.height / 24)
            ctx.translateBy(x: 12, y: 12)
            var lines = Path(ellipseIn: CGRect(x: -3.75, y: -3.75, width: 7.5, height: 7.5))
            for ray in 0..<8 {
                let angle = Double(ray) * .pi / 4
                lines.move(to: CGPoint(x: sin(angle) * 6.75, y: -cos(angle) * 6.75))
                lines.addLine(to: CGPoint(x: sin(angle) * 9, y: -cos(angle) * 9))
            }
            ctx.stroke(lines, with: .foreground, style: StrokeStyle(lineWidth: 1.5, lineCap: .round))
        }
        .frame(width: Self.size, height: Self.size)
    }
}

// MARK: - The new theme opens from the button

@MainActor
enum SkyReveal {
    /// Keeps a picture of the old theme on top, changes the theme under it, and opens a growing hole
    /// in the picture. Returns when the new theme covers the window.
    static func open(from point: CGPoint, change: () -> Void) async {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        guard let window = scenes.compactMap(\.keyWindow).first,
              let cover = window.snapshotView(afterScreenUpdates: false) else { return change() }
        let bounds = window.bounds
        func hole(_ radius: CGFloat) -> CGPath {
            let path = UIBezierPath(rect: bounds)
            path.append(UIBezierPath(arcCenter: point, radius: radius, startAngle: 0, endAngle: 2 * .pi, clockwise: true))
            return path.cgPath
        }
        let reach = hypot(max(point.x, bounds.width - point.x), max(point.y, bounds.height - point.y)) + 8
        let mask = CAShapeLayer()
        mask.frame = bounds
        mask.fillRule = .evenOdd
        mask.path = hole(reach)
        cover.frame = bounds
        cover.layer.mask = mask
        cover.isUserInteractionEnabled = true // no second tap while the theme is turning
        window.addSubview(cover)

        let grow = CABasicAnimation(keyPath: "path")
        grow.fromValue = hole(20)
        grow.toValue = hole(reach)
        grow.duration = 0.7
        grow.timingFunction = CAMediaTimingFunction(controlPoints: 0.5, 0, 0.15, 1)
        mask.add(grow, forKey: "open")

        change()
        try? await Task.sleep(for: .seconds(0.7))
        cover.removeFromSuperview()
    }
}

/// Where a view is in its window; works inside a toolbar, where SwiftUI's global frame does not.
@MainActor
private final class WindowAnchor {
    weak var view: UIView?

    var center: CGPoint {
        guard let view, let window = view.window else { return .zero }
        return view.convert(CGPoint(x: view.bounds.midX, y: view.bounds.midY), to: window)
    }
}

private struct WindowAnchorView: UIViewRepresentable {
    let anchor: WindowAnchor

    func makeUIView(context: Context) -> UIView {
        let view = UIView()
        view.isUserInteractionEnabled = false
        anchor.view = view
        return view
    }

    func updateUIView(_ view: UIView, context: Context) { anchor.view = view }
}

// MARK: - Stars after dark

/// Stars that fly across the page, behind its groups.
struct FlyingStars: View {
    static let length = 3.4

    let start: Date

    var body: some View {
        TimelineView(.animation) { context in
            let t = context.date.timeIntervalSince(start)
            Canvas { ctx, size in
                guard t >= 0, t < Self.length else { return }
                let fade = min(t / 0.4, 1) * min((Self.length - t) / 0.9, 1)
                for i in 0..<46 {
                    let r = 0.6 + Self.random(i, 3) * 0.8
                    let dot = CGRect(x: Self.random(i, 1) * size.width - r, y: Self.random(i, 2) * size.height - r, width: r * 2, height: r * 2)
                    ctx.fill(Path(ellipseIn: dot), with: .color(NightTheme.fg.opacity(fade * (0.35 + 0.35 * sin(t * 4 + Double(i) * 1.7)))))
                }
                for i in 0..<9 {
                    let p = (t - Double(i) * 0.24) / (0.75 + Self.random(i, 4) * 0.35)
                    guard p > 0, p < 1 else { continue }
                    let way = 297 * (1 - pow(1 - p, 3)), glow = sin(p * .pi)
                    let head = CGPoint(x: size.width * (0.35 + 0.85 * Self.random(i, 5)) - way * 0.86,
                                       y: size.height * (-0.05 + 0.62 * Self.random(i, 6)) + way * 0.5)
                    let length = 50 + 45 * glow
                    let tail = CGPoint(x: head.x + length * 0.86, y: head.y - length * 0.5)
                    ctx.stroke(Path { $0.move(to: head); $0.addLine(to: tail) },
                               with: .linearGradient(Gradient(colors: [.white.opacity(glow * 0.95), .white.opacity(0)]), startPoint: head, endPoint: tail),
                               style: StrokeStyle(lineWidth: 1.6, lineCap: .round))
                    ctx.fill(Path(ellipseIn: CGRect(x: head.x - 1.5, y: head.y - 1.5, width: 3, height: 3)), with: .color(.white.opacity(glow * 0.95)))
                }
            }
        }
        .ignoresSafeArea()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    private static func random(_ i: Int, _ n: Int) -> Double {
        let v = sin(Double(i) * 127.1 + Double(n) * 311.7) * 43758.5453
        return v - v.rounded(.down)
    }
}
