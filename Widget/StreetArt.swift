import SwiftUI

// The street on the widgets: people, bags, the lamp, the bicycle, the taxi, the sun and the moon.
// Units are points at scale 1, feet at y = 0 (up is negative), facing right.
// The shapes are SVG path data, the same as in design/mockup/widget-sun-2.html.

/// One filled shape.
struct Ink {
    let path: Path
    let color: Color

    init(_ path: Path, _ color: Color) {
        self.path = path
        self.color = color
    }

    init(_ data: String, _ color: Color) { self.init(Path(svg: data), color) }

    /// A line with round ends.
    static func line(_ data: String, _ width: CGFloat, _ color: Color) -> Ink {
        Ink(Path(svg: data).strokedPath(StrokeStyle(lineWidth: width, lineCap: .round, lineJoin: .round)), color)
    }

    static func dot(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat, _ color: Color) -> Ink {
        Ink(Path(ellipseIn: CGRect(x: x - r, y: y - r, width: 2 * r, height: 2 * r)), color)
    }

    /// The soft shadow under a figure.
    static func shadow(_ halfWidth: CGFloat, x: CGFloat = 0) -> Ink {
        Ink(Path(ellipseIn: CGRect(x: x - halfWidth, y: -1.3, width: 2 * halfWidth, height: 2.2)), .shade.opacity(0.22))
    }
}

extension [Ink] {
    func moved(_ x: CGFloat, _ y: CGFloat) -> [Ink] { applying(CGAffineTransform(translationX: x, y: y)) }

    func applying(_ transform: CGAffineTransform) -> [Ink] { map { Ink($0.path.applying(transform), $0.color) } }
}

extension GraphicsContext {
    func draw(_ inks: [Ink]) {
        for ink in inks { fill(ink.path, with: .color(ink.color)) }
    }
}

extension Color {
    init(hex: Int) {
        self.init(red: Double(hex >> 16 & 255) / 255, green: Double(hex >> 8 & 255) / 255, blue: Double(hex & 255) / 255)
    }

    static let shade = Color(hex: 0x0A0F2C)
}

extension Path {
    /// Reads M, L, H, V, Q and Z with absolute coordinates, which is all the drawings here use.
    init(svg data: String) {
        self.init()
        let scanner = Scanner(string: data)
        scanner.charactersToBeSkipped = CharacterSet(charactersIn: " ,")
        func number() -> CGFloat { CGFloat(scanner.scanDouble() ?? 0) }
        func point() -> CGPoint {
            let x = number()
            return CGPoint(x: x, y: number())
        }
        while let command = scanner.scanCharacter() {
            let current = currentPoint ?? .zero
            switch command {
            case "M": move(to: point())
            case "L": addLine(to: point())
            case "H": addLine(to: CGPoint(x: number(), y: current.y))
            case "V": addLine(to: CGPoint(x: current.x, y: number()))
            case "Q":
                let control = point()
                addQuadCurve(to: point(), control: control)
            case "Z": closeSubpath()
            default: assertionFailure("Path command \(command)")
            }
        }
    }
}

// MARK: - Colors of the people

struct CastColors {
    let skin, hair, jacket, jacketFar, coat, coatFar, trousers, trousersFar, shoe, metal: Color
    /// Of the arm and the leg on the other side.
    var farOpacity = 1.0

    static let onDark = CastColors(
        skin: Color(hex: 0xE2A781), hair: Color(hex: 0x8A5644),
        jacket: Color(hex: 0xA9B6F5), jacketFar: Color(hex: 0x7F8FDC),
        coat: Color(hex: 0xF2D7BE), coatFar: Color(hex: 0xD2AD90),
        trousers: Color(hex: 0xF1F3F8), trousersFar: Color(hex: 0xB4BDDD),
        shoe: Color(hex: 0x7F8FDC), metal: Color(hex: 0xDCE2F5))

    static let onLight = CastColors(
        skin: Color(hex: 0xC07F5C), hair: Color(hex: 0x33202B),
        jacket: Color(hex: 0x2A62BF), jacketFar: Color(hex: 0x1D4A99),
        coat: Color(hex: 0xA23F5C), coatFar: Color(hex: 0x7E2C47),
        trousers: Color(hex: 0x0C2454), trousersFar: Color(hex: 0x3D5286),
        shoe: Color(hex: 0x081736), metal: Color(hex: 0x0C2454))

    /// Tinted Home Screen and Lock Screen: one color, with the far arm and leg fainter.
    static let plain = CastColors(
        skin: .white, hair: .white, jacket: .white, jacketFar: .white,
        coat: .white, coatFar: .white, trousers: .white, trousersFar: .white,
        shoe: .white, metal: .white, farOpacity: 0.65)
}

// MARK: - People

enum StreetPerson {
    case walker, shopper, stander, eater, buyer

    fileprivate var isWalking: Bool { self == .walker || self == .shopper }
    fileprivate var hasBags: Bool { self == .shopper || self == .buyer }
}

/// A person whose feet stand on the bottom edge. The arms and legs are views that turn at the
/// shoulder, elbow, hip and knee, because iOS moves only such changes between two widget states.
struct PersonView: View {
    let figure: StreetPerson
    let colors: CastColors
    let scale: CGFloat
    /// The other foot in front.
    var step = false

    static let width: CGFloat = 48
    static let height: CGFloat = 50

    var body: some View {
        ZStack {
            Drawing(inks: [.shadow(figure.isWalking ? 10 : 8)], scale: scale)
            if figure != .eater { farArm.compositingGroup().opacity(colors.farOpacity) }
            leg(hip: step ? hip.front : hip.back, knee: step ? knee.front : knee.back, color: colors.trousersFar)
                .compositingGroup().opacity(colors.farOpacity)
            leg(hip: step ? hip.back : hip.front, knee: step ? knee.back : knee.front, color: colors.trousers)
            Drawing(inks: (figure.hasBags ? coat : jacket) + head(withBun: figure.hasBags), scale: scale)
            nearArm
        }
        .frame(width: Self.width * scale, height: Self.height * scale)
        .modifier(Movement(duration: 0.9, value: step))
        .accessibilityHidden(true)
    }

    // MARK: Legs

    private var hip: (front: Double, back: Double) { figure.isWalking ? (-27, 13) : (-4, 5) }
    private var knee: (front: Double, back: Double) { figure.isWalking ? (9, 24) : (3, 2) }

    private func leg(hip: Double, knee: Double, color: Color) -> some View {
        Limb(
            upper: [Ink("M-2.5 -1L2.7 -1L2.1 11Q0 12.3 -1.9 11Z", color)],
            lower: [
                Ink("M-1.95 -.5Q0 -1.8 2.1 -.5L1.5 8.6L-1.3 8.6Z", color),
                Ink("M-1.7 7.9L1.5 7.9Q4.7 8.6 5.2 10.4Q5.2 10.9 4.7 10.9L-1.7 10.9Q-2.2 9.4 -1.7 7.9Z", colors.shoe),
            ],
            start: CGPoint(x: 0, y: -21), length: 10.3, angles: (hip, knee), scale: scale)
    }

    // MARK: Arms

    private var armColors: (near: Color, far: Color) {
        figure.hasBags ? (colors.coatFar, colors.coatFar) : (colors.jacketFar, colors.jacketFar)
    }

    @ViewBuilder private var farArm: some View {
        switch figure {
        case .walker: arm(x: 1.2, step ? (24, -16) : (-30, -34), armColors.far)
        case .shopper, .buyer:
            arm(x: 1.2, step && figure.isWalking ? (18, 0) : (-13, -9), armColors.far, bag: .init(width: 8.6, height: 9.5, look: .cream))
        case .stander, .eater: arm(x: 1.8, (-9, -8), armColors.far)
        }
    }

    @ViewBuilder private var nearArm: some View {
        switch figure {
        case .walker: arm(x: -0.6, step ? (-28, -34) : (26, -16), armColors.near)
        case .shopper, .buyer:
            arm(x: -0.6, step && figure.isWalking ? (-16, -10) : (14, -8), armColors.near, bag: .init(width: 9.6, height: 10.5, look: .kraft))
        case .stander: arm(x: -0.8, (12, -34), armColors.near)
        case .eater: arm(x: 0.4, (-38, -112), armColors.near, held: bun)
        }
    }

    private func arm(x: CGFloat, _ angles: (Double, Double), _ color: Color, held: [Ink] = [], bag: Bag? = nil) -> some View {
        Limb(
            upper: [Ink("M-1.9 .2Q0 -2.2 1.9 .2L1.5 7.6Q0 8.7 -1.5 7.6Z", color)],
            lower: [Ink("M-1.5 -.3Q0 -1.5 1.5 -.3L1.15 5.9L-1.15 5.9Z", color), .dot(0.1, 7.1, 1.55, colors.skin)] + held,
            start: CGPoint(x: x, y: -33.6), length: 7, angles: angles, scale: scale, hanging: bag?.inks ?? [])
    }

    private var bun: [Ink] {
        let gold = Color(hex: 0xE9A94F), crust = Color(hex: 0xB8722C), seed = Color(hex: 0xFFF1C4)
        return [
            Ink("M-3.4 2.4Q-3 -2.3 .8 -2.3Q4.3 -2 4.2 2Q.5 3.7 -3.4 2.4Z", gold),
            Ink("M-3.3 1.7Q.5 2.9 4.2 1.4L4.2 2.3Q.5 3.9 -3.4 2.5Z", crust),
            .dot(-0.6, -0.5, 0.45, seed), .dot(1.5, -0.7, 0.45, seed),
        ].applying(CGAffineTransform(rotationAngle: .pi * 150 / 180).concatenating(CGAffineTransform(translationX: 0, y: 9.8)))
    }

    // MARK: Body

    private var jacket: [Ink] {
        [
            Ink("M-3.6 -36.2Q0 -37.5 3.4 -36.2Q5.1 -35.3 5 -31.5L4.9 -19.6Q0 -18.3 -4.9 -19.6L-5 -31.5Q-5.1 -35.3 -3.6 -36.2Z", colors.jacket),
            Ink("M-3.6 -36.2Q-5.1 -35.3 -5 -31.5L-4.9 -19.6Q-3.3 -19.1 -1.7 -19Q-2.9 -27 -1.4 -36.8Z", .shade.opacity(0.2)),
            .line("M2.7 -36.2L3 -19.2", 0.6, .shade.opacity(0.3)),
        ]
    }

    private var coat: [Ink] {
        [
            Ink("M-3.3 -36.2Q0 -37.5 3.1 -36.2Q4.8 -35.3 4.5 -30.5Q4.3 -27.8 4.7 -25L6.5 -11.9Q0 -10.2 -6.3 -11.9L-4.7 -25Q-4.2 -27.8 -4.5 -30.5Q-4.8 -35.3 -3.3 -36.2Z", colors.coat),
            Ink("M-3.3 -36.2Q-4.8 -35.3 -4.5 -30.5Q-4.2 -27.8 -4.7 -25L-6.3 -11.9Q-4.4 -11.3 -2.2 -11.1Q-3 -24 -1.3 -36.8Z", .shade.opacity(0.18)),
            .line("M-4.5 -26.6Q0 -25.5 4.6 -26.6", 1.1, .shade.opacity(0.35)),
        ]
    }

    private func head(withBun: Bool) -> [Ink] { StreetArt.head(colors, withBun: withBun) }
}

/// A paper bag with a folded side. It hangs from 0, 0.
private struct Bag {
    enum Look { case kraft, cream }

    let width, height: CGFloat
    let look: Look

    var inks: [Ink] {
        let colors: (front: Int, side: Int, mark: Int) = look == .kraft ? (0xE0AC6B, 0xA9733B, 0xA9733B) : (0xF6EDDD, 0xC9B697, 0xFF6242)
        let half = width / 2, edge = half - 1.8, bottom = 4.4 + height
        var side = Path()
        side.addLines([CGPoint(x: edge, y: 4.4), CGPoint(x: half + 0.6, y: 5.2), CGPoint(x: half + 0.6, y: bottom - 0.8), CGPoint(x: edge, y: bottom)])
        return [
            .line("M\(-width * 0.28) 4.6Q\(-width * 0.26) .3 0 .3Q\(width * 0.26) .3 \(width * 0.28) 4.6", 0.9, Color(hex: colors.side)),
            Ink(Path(CGRect(x: -half, y: 4.4, width: width - 1.8, height: height)), Color(hex: colors.front)),
            Ink(side, Color(hex: colors.side)),
            Ink(Path(CGRect(x: -half, y: 4.4, width: width - 1.8, height: 1.3)), .white.opacity(0.35)),
            .dot(-0.8, 4.9 + height * 0.54, width * 0.15, Color(hex: colors.mark)),
        ]
    }
}

/// Shapes in the space of a person: x = 0 is the middle, y = 0 the bottom edge.
private struct Drawing: View {
    let inks: [Ink]
    let scale: CGFloat

    var body: some View {
        let toView = CGAffineTransform(translationX: PersonView.width / 2, y: PersonView.height).concatenating(CGAffineTransform(scaleX: scale, y: scale))
        ZStack {
            ForEach(Array(inks.enumerated()), id: \.offset) { _, ink in
                ink.path.applying(toView).fill(ink.color)
            }
        }
    }
}

/// An arm or a leg: two parts, each drawn from its joint down.
private struct Limb: View {
    let upper, lower: [Ink]
    /// Shoulder or hip.
    let start: CGPoint
    /// From there to the elbow or knee.
    let length: CGFloat
    let angles: (Double, Double)
    let scale: CGFloat
    /// Something in the hand that stays upright.
    var hanging: [Ink] = []

    var body: some View {
        let elbow = CGPoint(x: start.x, y: start.y + length)
        let hand = CGPoint(x: start.x + 0.1, y: elbow.y + 7.6)
        ZStack {
            Drawing(inks: upper.moved(start.x, start.y), scale: scale)
            ZStack {
                Drawing(inks: lower.moved(elbow.x, elbow.y), scale: scale)
                if !hanging.isEmpty {
                    Drawing(inks: hanging.moved(hand.x, hand.y), scale: scale)
                        .rotationEffect(.degrees(-angles.0 - angles.1), anchor: anchor(hand))
                }
            }
            .rotationEffect(.degrees(angles.1), anchor: anchor(elbow))
        }
        .rotationEffect(.degrees(angles.0), anchor: anchor(start))
    }

    private func anchor(_ point: CGPoint) -> UnitPoint {
        UnitPoint(x: 0.5 + point.x / PersonView.width, y: 1 + point.y / PersonView.height)
    }
}

// MARK: - Things on the street

enum StreetArt {
    static func head(_ colors: CastColors, withBun: Bool) -> [Ink] {
        var inks = [
            Ink("M-1.5 -39.5H1.7L1.9 -35.5H-1.7Z", colors.skin),
            Ink("M-1.5 -38.9H1.7L1.75 -37.9Q.2 -37.5 -1.55 -38.3Z", .shade.opacity(0.2)),
            Ink("M-3.3 -43.2Q-3.1 -47.2 .7 -47.2Q4.3 -47.1 4.4 -43.4L5.2 -42.1Q5.2 -41.6 4.4 -41.5Q4.2 -38.5 1.7 -38.5Q-2.7 -38.7 -3.3 -43.2Z", colors.skin),
        ]
        if withBun {
            inks.append(.dot(-4.3, -46.3, 2.2, colors.hair))
            inks.append(Ink("M4.5 -44.4Q4.4 -48.9 .3 -48.9Q-4.3 -48.7 -4.3 -44.1Q-4.3 -40.9 -2.4 -39.6Q-1 -41 -.9 -43.3Q2.4 -43.5 3 -45.6Q3.5 -44.7 4.5 -44.4Z", colors.hair))
        } else {
            inks.append(Ink("M4.7 -44.8Q4.9 -49 .4 -49Q-4.2 -48.9 -4.1 -44Q-4 -41.8 -2.7 -40.6L-1.7 -40.9Q-1.6 -42.3 -.9 -43.3Q-.3 -45 1.6 -45Q3.4 -44.9 4.7 -44.8Z", colors.hair))
        }
        return inks
    }

    /// 38 wide, the middle between the wheels at x = 0.
    static func cyclist(_ colors: CastColors) -> [Ink] {
        func wheel(_ x: CGFloat) -> [Ink] {
            let rim = Path(ellipseIn: CGRect(x: x - 7.2, y: -15.2, width: 14.4, height: 14.4))
            let spokes = [0.0, 60, 120].map { angle in
                let c = cos(angle * .pi / 180) * 6.5, s = sin(angle * .pi / 180) * 6.5
                return Ink.line("M\(x - c) \(-8 - s)L\(x + c) \(-8 + s)", 0.45, colors.metal.opacity(0.6))
            }
            return [Ink(rim.strokedPath(StrokeStyle(lineWidth: 1.5)), colors.metal)] + spokes + [.dot(x, -8, 1.2, colors.metal)]
        }
        let body = [
            Ink("M-7.4 -24.5L-3.5 -26L-.5 -14.5L-2.2 -6.2L-4.2 -6.8L-3.4 -14.2Z", colors.trousersFar),
            .line("M-11.5 -8L-6 -20.5L7.6 -20.5L-.8 -8ZM-.8 -8L-7 -23M11.5 -8L7 -23.5L10.6 -24.8", 1.5, Color(hex: 0xF2C230)),
            .line("M-9.7 -23.3L-4.3 -23.3", 2, colors.metal),
            Ink("M-8.3 -26.5Q-7.5 -27.5 -5 -26.8L4.2 -19.7Q5.2 -18.6 4.5 -17.3L1.8 -6L-.6 -6.5L.7 -16.6L-6.7 -22Z", colors.trousers),
            Ink("M-.9 -7L1.9 -6.7Q4.4 -5.8 4.7 -4.2H-1.2Z", colors.shoe),
            Ink("M-8.7 -24.2Q-7.8 -32.5 -.3 -37.5Q3.3 -38.3 4.4 -35.7Q4.7 -33.7 2.7 -31.7Q-1.7 -27.3 -2.3 -22.6Q-6 -21.6 -8.7 -24.2Z", colors.jacket),
            Ink("M-8.7 -24.2Q-7.8 -32.5 -.3 -37.5Q-4 -31 -5.3 -22.5Q-7.3 -22.8 -8.7 -24.2Z", .shade.opacity(0.2)),
        ]
        return [.shadow(19)] + wheel(-11.5) + wheel(11.5) + body + head(colors, withBun: false).moved(4.2, 1.6)
            + [.line("M1.9 -34L5 -28.2L9.5 -25.9", 3, colors.jacketFar), .dot(10.5, -25.4, 1.5, colors.skin)]
    }

    /// 46 long, from x = 0.
    static let taxi: [Ink] = {
        let dark = Color(hex: 0x1A2440)
        let checks = [14.0, 18, 22, 26, 30].map { Ink(Path(CGRect(x: $0, y: -10.8, width: 2, height: 1.6)), dark) }
        let wheels = [10.5, 35.5].flatMap { [Ink.dot($0, -4, 4, Color(hex: 0x101833)), .dot($0, -4, 1.9, Color(hex: 0xA9B3D6))] }
        return [
            .shadow(23, x: 23),
            Ink("M1.5 -4Q0 -4.5 0 -7.5Q.2 -12.3 3.2 -13L10 -14L14.8 -20Q15.6 -21 17 -21H29.5Q31 -21 32 -20L37 -14L43.5 -12.7Q46 -12 46 -8V-6Q46 -4 44.5 -4Z", Color(hex: 0xF5C637)),
            Ink("M.1 -8.4H46V-6Q46 -4 44.5 -4H1.5Q0 -4.5 .1 -8.4Z", Color(hex: 0xD49A1B)),
            Ink("M13 -14L16.5 -18.6Q16.9 -19.1 17.6 -19.1H22.6V-14ZM24.2 -14V-19.1H29.3Q30 -19.1 30.5 -18.6L34 -14Z", dark),
            Ink("M15.7 -14L19.3 -19.1H21L17.4 -14ZM27 -14L30.2 -18.7L31.3 -17.5L28.9 -14Z", .white.opacity(0.28)),
            Ink(Path(roundedRect: CGRect(x: 18.5, y: -24.2, width: 10, height: 3.4), cornerRadius: 1.2), Color(hex: 0xFFF1C4)),
            Ink(Path(roundedRect: CGRect(x: 43.6, y: -11.4, width: 2.4, height: 2.6), cornerRadius: 0.8), Color(hex: 0xFFF6D8)),
            Ink(Path(roundedRect: CGRect(x: 0, y: -11.4, width: 1.9, height: 2.6), cornerRadius: 0.6), Color(hex: 0xFF5C48)),
        ] + checks + wheels
    }()

    /// A lantern on a curved arm, 51 tall, the post at x = 0. Its light falls on the ground.
    static func drawLamp(_ context: GraphicsContext, metal: Color) {
        let light = Color(hex: 0xFFC45C)
        context.fill(Path(svg: "M9.3 -36.5H14.7L24 0H0Z"), with: .linearGradient(
            Gradient(colors: [light.opacity(0.62), light.opacity(0.06)]), startPoint: CGPoint(x: 0, y: -36.5), endPoint: .zero))
        context.draw([
            Ink(Path(ellipseIn: CGRect(x: 0, y: -2, width: 24, height: 2.6)), Color(hex: 0xFFD58A).opacity(0.75)),
            Ink("M-3.6 0V-1.8H-2.6L-1.9 -6.5H1.9L2.6 -1.8H3.6V0Z", metal),
            Ink("M-1.2 -6L-.7 -44H.7L1.2 -6Z", metal),
        ] + [-7.5, -26, -43].map { Ink(Path(roundedRect: CGRect(x: -1.9, y: $0, width: 3.8, height: 1.3), cornerRadius: 0.6), metal) } + [
            .line("M0 -43Q.3 -50.5 6.5 -50.5Q11.5 -50.5 12 -45.6", 1.4, metal),
            .line("M.3 -40Q4.2 -41 4.6 -45.3Q4.5 -47.4 2.9 -47", 0.9, metal),
            Ink("M8.6 -43.4L10.4 -45.8H13.6L15.4 -43.4Z", metal),
            Ink("M9 -43.4H15L14.2 -36.9H9.8Z", Color(hex: 0xFFE3A1)),
            Ink("M10.8 -42.5H13.2L12.9 -37.8H11.1Z", Color(hex: 0xFFB53D)),
            .line("M9 -43.4L9.8 -36.9H14.2L15 -43.4", 0.7, metal),
            .dot(12, -36, 0.9, metal),
        ])
    }
}

// MARK: - Sun and moon

/// A soft glow, one pale ring and a disc that is lighter at the top.
struct SunDisc: View {
    let radius: CGFloat
    let top, bottom, glow: Color

    /// The glow reaches this far from the middle, in radiuses.
    static let reach: CGFloat = 1.9

    var body: some View {
        ZStack {
            Circle().fill(RadialGradient(stops: [.init(color: glow.opacity(0.5), location: 0.45), .init(color: glow.opacity(0), location: 1)],
                                         center: .center, startRadius: 0, endRadius: radius * Self.reach))
            Circle().fill(glow.opacity(0.28)).frame(width: radius * 2.56, height: radius * 2.56)
            Circle().fill(LinearGradient(colors: [top, bottom], startPoint: .top, endPoint: .bottom))
                .frame(width: radius * 2, height: radius * 2)
        }
        .frame(width: radius * 2 * Self.reach, height: radius * 2 * Self.reach)
        .accessibilityHidden(true)
    }
}

/// A crescent with craters, for the night when the money is over.
struct MoonView: View {
    let radius: CGFloat

    private static let light = Color(hex: 0xFFF0C9)

    var body: some View {
        Canvas { context, size in
            let r = radius
            context.translateBy(x: size.width / 2, y: size.height / 2)
            context.fill(Path(ellipseIn: CGRect(x: -2 * r, y: -2 * r, width: 4 * r, height: 4 * r)), with: .radialGradient(
                Gradient(stops: [.init(color: Self.light.opacity(0.38), location: 0.4), .init(color: Self.light.opacity(0), location: 1)]),
                center: .zero, startRadius: 0, endRadius: 2 * r))
            // The disc without a smaller one that covers its upper right side.
            let disc = Path(ellipseIn: CGRect(x: -r, y: -r, width: 2 * r, height: 2 * r))
            let cover = Path(ellipseIn: CGRect(x: (0.55 - 0.92) * r, y: (-0.318 - 0.92) * r, width: 1.84 * r, height: 1.84 * r))
            context.fill(disc.subtracting(cover), with: .color(Self.light))
            context.draw([(-0.62, 0.2, 0.12), (-0.35, 0.66, 0.14), (-0.68, -0.28, 0.07), (0.08, 0.8, 0.07)].map { x, y, size in
                Ink.dot(x * r, y * r, size * r, Color(hex: 0xE4CF9C))
            })
        }
        .frame(width: radius * 4, height: radius * 4)
        .accessibilityHidden(true)
    }
}
