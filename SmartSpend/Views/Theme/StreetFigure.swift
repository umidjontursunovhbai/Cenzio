import SwiftUI

// MARK: - A single figure for headings and buttons

enum StreetFigure {
    case walker, shopper, snacker, cyclist, lamp, taxi

    /// Drawing bounds in design units (feet at y = 0).
    var box: CGRect {
        switch self {
        case .walker, .snacker: CGRect(x: -8, y: -27, width: 16, height: 27)
        case .shopper: CGRect(x: -9, y: -27, width: 18, height: 27)
        case .cyclist: CGRect(x: -13, y: -27, width: 26, height: 27)
        case .lamp: CGRect(x: -16, y: -42, width: 32, height: 42)
        case .taxi: CGRect(x: -2, y: -25, width: 114, height: 26)
        }
    }

    /// Props stand still; people walk in, the taxi rolls in.
    var walksIn: Bool { self != .lamp }
}

/// One street figure drawn with Canvas. Decoration only: no hit testing, hidden from
/// VoiceOver. On appear it walks in about 40 pt over 1.2 s and then stands at rest;
/// with Reduce Motion it is drawn at rest. With `paces` it instead walks a few points back
/// and forth forever (eased ping-pong, short rests at each end).
struct StreetFigureView: View {
    let figure: StreetFigure
    /// Height of the drawing box in points (feet to the top of the head is about 94% of it).
    var height: CGFloat = 22
    var walksIn = true
    /// Faces left (the shopper turns after Save).
    var turned = false
    /// Overrides the default figure color (white in dark mode, ink in light mode).
    var color: Color?
    /// Walks `paceDistance` points left and right forever instead of walking in once.
    var paces = false
    /// How far a pacing figure travels; it rests at its layout spot and this far to the left.
    var paceDistance: CGFloat = Self.pace

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.colorScheme) private var colorScheme
    @State private var start: Date?
    @State private var arrived = false

    static let walkTime = 1.2
    /// Default pacing distance.
    static let pace: CGFloat = 12
    /// Pacing speed in pt/s: every leg takes distance / speed (40 pt = 2 s, 72 pt = 3.6 s).
    private static let paceSpeed: Double = 20
    private static let paceRestRight = 1.6
    private static let paceRestLeft = 1.0

    private var animates: Bool { walksIn && figure.walksIn && !reduceMotion }

    var body: some View {
        if paces && animates {
            pacing
        } else {
            // a pacing figure at rest stands at the left end of its trip
            walkIn.offset(x: paces ? -paceDistance : 0)
        }
    }

    /// Ping-pong pacing: walk right, rest, walk back left (facing left), rest, repeat.
    private var pacing: some View {
        let box = figure.box
        let scale = height / box.height
        let ink = color ?? NightTheme.figure(colorScheme)
        let w = max(Self.walkTime, Double(paceDistance) / Self.paceSpeed)
        let rr = Self.paceRestRight, rl = Self.paceRestLeft
        let period = 2 * w + rr + rl
        return TimelineView(.animation(minimumInterval: 1 / 30, paused: start == nil)) { tl in
            let e = start.map { tl.date.timeIntervalSince($0) } ?? 0
            let u = e.truncatingRemainder(dividingBy: period)
            // k: 0 = left end, 1 = right end (layout spot); `back` while walking left
            let (k, walking, back): (Double, Bool, Bool) =
                u < w ? (u / w, true, false)
                : u < w + rr ? (1, false, false)
                : u < 2 * w + rr ? (1 - (u - w - rr) / w, true, true)
                : (0, false, true)
            let eased = k * k * (3 - 2 * k)
            Canvas { ctx, _ in
                var c = ctx
                if back {
                    c.translateBy(x: box.width * scale, y: 0)
                    c.scaleBy(x: -1, y: 1)
                }
                c.scaleBy(x: scale, y: scale)
                c.translateBy(x: -box.minX, y: -box.minY)
                // leg swing at half the walk-in rate, matching the slower pace
                draw(c, color: ink, walking: walking, ph: e * 4.5)
            }
            .offset(x: -paceDistance * (1 - eased))
        }
        .frame(width: box.width * scale, height: height)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
        .onAppear { if start == nil { start = .now } }
    }

    private var walkIn: some View {
        let box = figure.box
        let scale = height / box.height
        let ink = color ?? NightTheme.figure(colorScheme)
        return TimelineView(.animation(paused: !animates || arrived || start == nil)) { tl in
            let t: Double = {
                guard animates, !arrived else { return Self.walkTime }
                guard let start else { return 0 }
                return min(Self.walkTime, tl.date.timeIntervalSince(start))
            }()
            let k = t / Self.walkTime
            let eased = 1 - pow(1 - k, 3)
            Canvas { ctx, _ in
                ctx.scaleBy(x: scale, y: scale)
                ctx.translateBy(x: -box.minX, y: -box.minY)
                draw(ctx, color: ink, walking: k < 1, ph: t * 9)
            }
            .offset(x: -40 * (1 - eased))
            .opacity(animates && !arrived ? min(1, t / 0.3) : 1)
        }
        .frame(width: box.width * scale, height: height)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
        .task {
            guard animates, start == nil else { return }
            start = .now
            try? await Task.sleep(for: .seconds(Self.walkTime + 0.05))
            arrived = true
        }
        .onChange(of: animates) { _, on in
            // Reduce Motion turned off while the screen stayed alive: the walk-in never
            // started, so show the figure at rest instead of hidden before its walk
            if on && start == nil { arrived = true }
        }
    }

    private func draw(_ ctx: GraphicsContext, color: Color, walking: Bool, ph: Double) {
        let dir: Double = turned ? -1 : 1
        switch figure {
        case .walker:
            StreetCast.person(ctx, 0, 0, .init(walk: walking, ph: ph, dir: dir, scale: 1), color: color, reduce: false)
        case .shopper:
            StreetCast.person(ctx, 0, 0, .init(walk: walking, ph: ph, dir: dir, bags: true, scale: 1), color: color, reduce: false)
        case .snacker:
            // the bun stays at the mouth level once at rest
            StreetCast.person(ctx, 0, 0, .init(walk: walking, ph: walking ? ph : 3.5, dir: dir, eat: true, scale: 1), color: color, reduce: false)
        case .cyclist:
            StreetCast.cyclist(ctx, color: color, ph: walking && paces ? ph : nil)
        case .lamp:
            StreetCast.lamp(ctx, color: color)
        case .taxi:
            StreetCast.taxi(ctx, 0, 0, wheel: NightTheme.ink, rims: true)
        }
    }
}

// MARK: - Figures that keep moving (Settings)

extension EnvironmentValues {
    /// Set by a screen to hold looping figures still (not used while scrolling: owner wants them moving).
    @Entry var streetMotionPaused = false
}

/// Accumulates only the time the loop actually ran, so a figure resumes where it
/// stopped after a scroll or a trip to the background instead of jumping ahead.
/// Also drives the privacy map story.
final class StreetClock {
    var t: Double = 0
    var last: Date?

    func tick(_ now: Date) -> Double {
        if let last { t += min(max(0, now.timeIntervalSince(last)), 1.0 / 12) }
        last = now
        return t
    }
}

/// A street figure that keeps moving: it goes right until `reach` (a share of the screen
/// width, measured from the screen's left edge) and turns back to the start of its lane.
/// 24 frames a second, and it holds still when off screen, in the background, in Low
/// Power Mode and with Reduce Motion. It keeps moving while the list scrolls. Decoration only.
struct StreetLoopView: View {
    let figure: StreetFigure
    var height: CGFloat = 22
    /// How far right it goes, as a share of the screen width (cyclist 0.55, walkers 0.30).
    var reach: CGFloat = 0.55
    /// A street lamp stands at the end of the lane; the figure turns back at it.
    var lamp = false
    var color: Color?

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.streetMotionPaused) private var scrolling
    @State private var visible = false
    @State private var lowPower = ProcessInfo.processInfo.isLowPowerModeEnabled
    @State private var clock = StreetClock()

    /// The lamp beside the cyclist is drawn this many times the row height.
    static let lampGrow: CGFloat = 1.8

    private var still: Bool { reduceMotion || lowPower }
    private var paused: Bool { still || scrolling || !visible || scenePhase != .active }

    var body: some View {
        let box = figure.box
        let scale = height / box.height
        let ink = color ?? NightTheme.figure(colorScheme)
        GeometryReader { geo in
            // the lane may end at `reach` of the screen; list inset ~20 pt on the right
            let frame = geo.frame(in: .global)
            let screen = frame.maxX + 20
            let lane = min(geo.size.width, max(0, screen * reach - frame.minX))
            TimelineView(.animation(minimumInterval: 1.0 / 24, paused: paused)) { tl in
                let t = paused ? clock.t : clock.tick(tl.date)
                Canvas { ctx, _ in
                    // the cyclist's turning point stays where it was with the small lamp
                    let lampW = lamp ? StreetFigure.lamp.box.width * height / StreetFigure.lamp.box.height : 0
                    var c = ctx
                    let w = box.width * scale
                    let (x, dir) = position(t: t, lane: lane - lampW * 0.6, width: w)
                    c.translateBy(x: x, y: 0)
                    if dir < 0 && figure == .cyclist {
                        c.translateBy(x: w, y: 0)
                        c.scaleBy(x: -1, y: 1)
                    }
                    c.scaleBy(x: scale, y: scale)
                    c.translateBy(x: -box.minX, y: -box.minY)
                    draw(c, color: ink, t: t, dir: dir)
                }
            }
            .overlay(alignment: .bottomLeading) {
                if lamp {
                    // drawn taller than the header row; it overflows upward and does not change the layout
                    let lampBox = StreetFigure.lamp.box
                    let small = lampBox.width * height / lampBox.height
                    let tall = height * Self.lampGrow
                    StreetFigureView(figure: .lamp, height: tall, color: color)
                        .offset(x: max(0, lane - small) + small / 2 - lampBox.width * tall / lampBox.height / 2)
                }
            }
            .onChange(of: paused) { _, isPaused in if isPaused { clock.last = nil } }
        }
        .frame(height: height)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
        .onAppear { visible = true }
        .onDisappear { visible = false }
        .onReceive(NotificationCenter.default.publisher(for: .NSProcessInfoPowerStateDidChange)) { _ in
            lowPower = ProcessInfo.processInfo.isLowPowerModeEnabled
        }
    }

    /// Left edge of the drawing in the lane, and the facing direction.
    private func position(t: Double, lane: CGFloat, width: CGFloat) -> (CGFloat, Double) {
        let room = max(0, lane - width)
        let speed: Double
        switch figure {
        case .cyclist, .taxi: speed = 26
        case .walker, .shopper, .snacker: speed = 14
        case .lamp: return (0, 1)
        }
        guard !still, room > 4 else { return (0, 1) }
        let period = 2 * room / speed
        let u = t.truncatingRemainder(dividingBy: period) / period
        return u < 0.5 ? (room * u * 2, 1) : (room * (1 - (u - 0.5) * 2), -1)
    }

    private func draw(_ ctx: GraphicsContext, color: Color, t: Double, dir: Double) {
        switch figure {
        case .walker:
            StreetCast.person(ctx, 0, 0, .init(walk: !still, ph: t * 7, dir: dir, scale: 1), color: color, reduce: still)
        case .shopper:
            StreetCast.person(ctx, 0, 0, .init(walk: !still, ph: t * 6.5, dir: dir, bags: true, scale: 1), color: color, reduce: still)
        case .snacker:
            StreetCast.person(ctx, 0, 0, .init(walk: !still, ph: still ? 3.5 : t * 6, dir: dir, eat: true, scale: 1), color: color, reduce: false)
        case .cyclist:
            StreetCast.cyclist(ctx, color: color, ph: still ? nil : t * 6)
        case .lamp:
            StreetCast.lamp(ctx, color: color)
        case .taxi:
            StreetCast.taxi(ctx, 0, 0, wheel: NightTheme.ink, rims: true)
        }
    }
}
