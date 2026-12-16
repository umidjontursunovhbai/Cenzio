import SwiftUI

// The street behind Save, ported from the mockup (design/mockup/screens-expenses.js, "Living street").
// The city is built once per month from a seed, in design coordinates, then drawn at any size.

struct StreetPalette {
    let dark: Bool

    private static func rgb(_ hex: UInt32, _ alpha: Double = 1) -> Color {
        Color(red: Double(hex >> 16 & 255) / 255, green: Double(hex >> 8 & 255) / 255, blue: Double(hex & 255) / 255)
            .opacity(alpha)
    }

    var ground: Color { dark ? NightTheme.ink : NightTheme.day }
    var sky: Gradient {
        dark
            ? Gradient(stops: [.init(color: Self.rgb(0x0D1A3E, 0), location: 0), .init(color: Self.rgb(0x0D1A3E, 0.52), location: 0.5),
                               .init(color: Self.rgb(0x223A76, 0.66), location: 1)])
            : Gradient(stops: [.init(color: Self.rgb(0xBAB0DE, 0), location: 0), .init(color: Self.rgb(0xBAAEE0, 0.44), location: 0.4),
                               .init(color: Self.rgb(0xEEB2B0, 0.66), location: 0.74), .init(color: Self.rgb(0xFFC696, 0.9), location: 1)])
    }
    var horizon: Color { dark ? Self.rgb(0xFFBE78, 0.13) : Self.rgb(0xFFA868, 0.32) }
    var farBack: Color { dark ? Self.rgb(0x1B2853) : Self.rgb(0xCBBBD8) }
    var farFront: Color { dark ? Self.rgb(0x121C3F) : Self.rgb(0xA898C0) }
    var farWindow: Color { dark ? Self.rgb(0x96ACE8, 0.16) : Self.rgb(0xFFF4E8, 0.34) }
    var mist: Color { dark ? Self.rgb(0x26386C, 0.5) : Self.rgb(0xFCD4C0, 0.6) }
    var near: Color { dark ? Self.rgb(0x070A14) : Self.rgb(0x3A3352) }
    var darkWindow: Color { dark ? Self.rgb(0x26345C, 0.7) : Self.rgb(0xFFE8D6, 0.1) }
    var rim: Color { dark ? Self.rgb(0xC4D2F5, 0.22) : Self.rgb(0xFFB888, 0.6) }
    var lattice: Color { dark ? Self.rgb(0x1A2238) : Self.rgb(0x4A4264) }
    var tree: Color { dark ? Self.rgb(0x0B1311) : Self.rgb(0x2C2840) }
    var lampPost: Color { dark ? Self.rgb(0x2C3857) : Self.rgb(0x2C2840) }
    var road: Color { dark ? Self.rgb(0x0C0F19) : Self.rgb(0x5E5674) }
    var kerb: Color { dark ? Self.rgb(0xEEF1F6, 0.16) : Self.rgb(0xFFE4D2, 0.45) }
    var lane: Color { dark ? Self.rgb(0xEEF1F6, 0.2) : Color.white.opacity(0.6) }
    var moon: Color { Self.rgb(0xE8ECF6) }
    var moonGlow: Color { Self.rgb(0xDCE4F5, 0.15) }
    var sun: Color { Self.rgb(0xFFE2B0) }
    var sunGlow: Color { Self.rgb(0xFFB878, 0.55) }
    var lampLight: Color { Self.rgb(0xFFC878) }
    var beacon: Color { Self.rgb(0xFF6B5C) }
    /// Warm tones of lit rooms.
    var litWindows: [Color] { [NightTheme.window, Self.rgb(0xFFB15A), Self.rgb(0xFFE1A6)] }
}

/// Deterministic random numbers, the same sequence as the mockup's.
private struct Seeded {
    var state: Int64
    mutating func next() -> Double {
        state = (state * 16807) % 2_147_483_647
        return Double(state) / 2_147_483_647
    }
    /// A whole number from a to b.
    mutating func whole(_ a: Double, _ b: Double) -> Double { a + (next() * (b - a) + 0.5).rounded(.down) }
}

/// Everything that stands still, in design coordinates.
struct StreetCity {
    struct Window { let rect: CGRect; let radius: CGFloat; let tone: Int }
    struct Star { let x: Double; let y: Double; let size: CGFloat; let period: Double; let phase: Double }

    static let farSize = CGSize(width: 900, height: 210)
    static let nearSize = CGSize(width: 800, height: 84)
    static let lamps: [CGFloat] = [252, 470, 690]
    static let towerX: CGFloat = 356

    var farBack = Path(), farBackWindows = Path()
    var tower = Path(), towerRim = Path()
    var farFront = Path(), farFrontWindows = Path(), farLit = Path()
    var near = Path(), rim = Path(), lattice = Path(), trees = Path()
    /// Windows in the part of the street every iPhone shows, and those on its flanks.
    var center: [Window] = [], flanks: [Window] = []
    /// Fixed shuffles, so one more day of spending lights one more window.
    var centerOrder: [Int] = [], flankOrder: [Int] = []
    var stars: [Star] = []
    var windowStreaks: [CGFloat] = []

    @MainActor private static var cached: (key: Int, city: StreetCity)?

    /// This month's street. It is a little different every month.
    @MainActor static var current: StreetCity {
        let now = Calendar.current.dateComponents([.year, .month], from: Date())
        let key = (now.year ?? 0) * 12 + (now.month ?? 1)
        if let cached, cached.key == key { return cached.city }
        let city = StreetCity(monthKey: key)
        cached = (key, city)
        return city
    }

    init(monthKey: Int) {
        var rng = Seeded(state: Int64(monthKey * 31 + 7))
        buildFarCity(&rng)
        buildStreet(&rng)
        buildTrees(&rng)
        for _ in 0..<14 {
            let x = (4 + rng.next() * 92) / 100, y = (6 + rng.next() * 78) / 100 * 0.66
            let period = 3.4 + rng.next() * 3, phase = rng.next() * 6
            stars.append(Star(x: x, y: y, size: rng.next() < 0.35 ? 1 : 2, period: period, phase: phase))
        }
        for x in [-150.0, -62, 34, 128] { windowStreaks.append(x + rng.whole(-10, 10)) }
        centerOrder = Self.shuffled(center.count, &rng)
        flankOrder = Self.shuffled(flanks.count, &rng)
    }

    private static func shuffled(_ count: Int, _ rng: inout Seeded) -> [Int] {
        var order = Array(0..<count)
        for i in stride(from: count - 1, to: 0, by: -1) { order.swapAt(i, Int(rng.next() * Double(i + 1))) }
        return order
    }

    // MARK: Far city

    private static func farBuilding(_ body: inout Path, _ windows: inout Path, _ lit: inout Path,
                                    x: Double, w: Double, h: Double, litRooms: Bool, _ rng: inout Seeded) {
        let ground = farSize.height, top = ground - h
        func box(_ x: Double, _ y: Double, _ w: Double, _ h: Double) { body.addRect(CGRect(x: x, y: y, width: w, height: h)) }
        let roof = rng.next()
        box(x, top, w, h + 1)
        if roof < 0.3 { // one or two stepped tiers
            let w2 = (w * 0.62).rounded(), h2 = rng.whole(8, 18)
            box(x + (w - w2) / 2, top - h2, w2, h2 + 1)
            if rng.next() < 0.5 {
                let w3 = (w2 * 0.5).rounded(), h3 = rng.whole(5, 10)
                box(x + (w - w3) / 2, top - h2 - h3, w3, h3 + 1)
            }
        } else if roof < 0.48 { // slanted roof
            body.addLines([CGPoint(x: x, y: top + 1), CGPoint(x: x, y: top),
                           CGPoint(x: x + w, y: top - rng.whole(9, 20)), CGPoint(x: x + w, y: top + 1)])
            body.closeSubpath()
        } else if roof < 0.62 { // antenna
            box(x + (w * 0.62).rounded(), top - rng.whole(12, 22), 1.4, 23)
        } else if roof < 0.76 { // roof box
            box(x + 4, top - 4, min(12, w - 8), 5)
        }
        guard w > 18, h > 30 else { return }
        let gx = ((x + 4) / 6).rounded(.up) * 6, gy = ((top + 6) / 8).rounded(.up) * 8
        let columns = Int(((x + w - gx) / 6).rounded(.down)), rows = Int(((ground - 10 - gy) / 8).rounded(.down))
        guard columns > 0, rows > 0 else { return }
        for row in 0..<rows {
            for column in 0..<columns {
                windows.addRect(CGRect(x: gx + Double(column) * 6, y: gy + Double(row) * 8, width: 2, height: 3))
            }
        }
        guard litRooms, rng.next() < 0.6 else { return }
        for _ in 0..<Int(rng.whole(1, 2)) {
            let lx = gx + 6 * rng.whole(0, Double(columns - 1))
            lit.addRect(CGRect(x: lx, y: gy + 8 * rng.whole(0, Double(rows - 1)), width: 2, height: 3))
        }
    }

    private mutating func buildFarCity(_ rng: inout Seeded) {
        let width = Self.farSize.width, ground = Self.farSize.height
        var x = -10.0
        while x < width {
            let w = rng.whole(30, 58), h = rng.whole(70, 150)
            var unused = Path()
            Self.farBuilding(&farBack, &farBackWindows, &unused, x: x, w: w, h: h, litRooms: false, &rng)
            x += w + rng.whole(-4, 6)
        }
        buildTower(ground: ground)
        x = -6
        while x < width {
            let w = rng.whole(26, 50)
            let byTower = x + w > Self.towerX - 20 && x < Self.towerX + 20
            if x > 512, x < 560 { // a low dome on the far street
                farFront.addRect(CGRect(x: x, y: ground - 26, width: 38, height: 27))
                farFront.addPath(Self.dome(centerX: x + 19, base: ground - 25, radius: 13))
                farFront.addRect(CGRect(x: x + 18.4, y: ground - 44, width: 1.2, height: 6))
                x += 40
                continue
            }
            let h = byTower ? rng.whole(34, 54) : rng.whole(44, 118)
            Self.farBuilding(&farFront, &farFrontWindows, &farLit, x: x, w: w, h: h, litRooms: true, &rng)
            x += w + (rng.next() < 0.3 ? rng.whole(2, 12) : -2)
        }
    }

    /// Tashkent TV tower: three splayed legs, a tapering shaft, the main pod, a small upper deck, the spire.
    private mutating func buildTower(ground: CGFloat) {
        let x = Self.towerX
        func shape(_ points: [(CGFloat, CGFloat)]) {
            tower.addLines(points.map { CGPoint(x: x + $0.0, y: $0.1) })
            tower.closeSubpath()
        }
        func pod(_ dx: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ r: CGFloat) {
            tower.addRoundedRect(in: CGRect(x: x + dx, y: y, width: w, height: h), cornerSize: CGSize(width: r, height: r))
        }
        shape([(-18, ground), (-3, 124), (-1, 124), (-14.6, ground)])
        shape([(14.6, ground), (1, 124), (3, 124), (18, ground)])
        shape([(-0.8, 124), (0.8, 124), (0.8, ground), (-0.8, ground)])
        shape([(-3.2, 128), (-1.9, 50), (1.9, 50), (3.2, 128)])
        pod(-12, 103, 24, 11, 5)
        pod(-8, 113, 16, 4.5, 2)
        pod(-5.5, 49, 11, 5, 2.5)
        shape([(-1, 52), (-0.35, 5), (0.35, 5), (1, 52)])
        towerRim.move(to: CGPoint(x: x + 1.9, y: 54))
        towerRim.addLine(to: CGPoint(x: x + 3.2, y: 103))
        towerRim.move(to: CGPoint(x: x + 11.5, y: 106))
        towerRim.addLine(to: CGPoint(x: x + 11.5, y: 111))
    }

    private static func dome(centerX: CGFloat, base: CGFloat, radius: CGFloat) -> Path {
        var path = Path()
        path.addArc(center: CGPoint(x: centerX, y: base), radius: radius, startAngle: .degrees(180), endAngle: .degrees(0), clockwise: false)
        path.closeSubpath()
        return path
    }

    // MARK: Near street

    /// Window width, height, and the steps between windows.
    private typealias Grid = (w: Double, h: Double, dx: Double, dy: Double)
    private static let grids: [Grid] = [(4, 5, 8, 10), (3, 6, 6, 10), (6, 4, 9, 9)]

    private mutating func addWindow(_ rect: CGRect, radius: CGFloat = 0, central: Bool, _ rng: inout Seeded) {
        let window = Window(rect: rect, radius: radius, tone: Int(rng.next() * 3))
        if central { center.append(window) } else { flanks.append(window) }
    }

    private mutating func addGrid(x: Double, top: Double, w: Double, h: Double, _ g: Grid, central: Bool, _ rng: inout Seeded) {
        let columns = Int(((w - 6 + g.dx - g.w) / g.dx).rounded(.down)), rows = Int(((h - 12 + g.dy - g.h) / g.dy).rounded(.down))
        guard columns > 0, rows > 0 else { return }
        let left = x + (w - (Double(columns) * g.dx - (g.dx - g.w))) / 2
        for row in 0..<rows {
            for column in 0..<columns {
                addWindow(CGRect(x: left + Double(column) * g.dx, y: top + 6 + Double(row) * g.dy, width: g.w, height: g.h),
                          central: central, &rng)
            }
        }
    }

    /// Light from the moon (or the low sun) on the roof and the right wall.
    private mutating func addRim(_ x: Double, _ y: Double, _ w: Double, _ h: Double) {
        rim.move(to: CGPoint(x: x, y: y + 0.5))
        rim.addLine(to: CGPoint(x: x + w - 0.5, y: y + 0.5))
        rim.addLine(to: CGPoint(x: x + w - 0.5, y: y + h))
    }

    private mutating func buildStreet(_ rng: inout Seeded) {
        let width = Self.nearSize.width, ground = Self.nearSize.height
        var hasSlab = false, hasDome = false
        var x = -6.0
        func central(_ x: Double, _ w: Double) -> Bool { x >= 212 && x + w <= 588 }
        while x < width {
            var kind = rng.next() < 0.2 ? "tall" : rng.next() < 0.5 ? "step" : "block"
            if !hasSlab, x >= 262 { kind = "slab"; hasSlab = true } else if !hasDome, x >= 432 { kind = "dome"; hasDome = true }
            let w: Double
            func box(_ x: Double, _ y: Double, _ w: Double, _ h: Double) -> CGRect { CGRect(x: x, y: y, width: w, height: h) }
            switch kind {
            case "slab": // modernist slab with a concrete lattice over the windows
                w = 56
                let top = ground - 78, gx = x + 3, gy = top + 4
                near.addRect(box(x, top, w, 79))
                near.addRect(box(x - 2, top - 3, w + 4, 3))
                for row in 0..<8 {
                    for column in 0..<7 {
                        addWindow(box(gx + Double(column) * 7.2 + 1.6, gy + Double(row) * 8.6 + 1.6, 4, 5.4), central: central(x, w), &rng)
                    }
                }
                for column in 0...7 { lattice.addRect(box(gx + Double(column) * 7.2, gy, 0.75, 8 * 8.6 + 0.6)) }
                for row in 0...8 { lattice.addRect(box(gx, gy + Double(row) * 8.6, 7 * 7.2 + 0.6, 0.75)) }
                addRim(x - 2, top - 3, w + 4, 81)
            case "dome": // low domed hall with arched windows
                w = 46
                let top = ground - 26
                near.addRect(box(x, top, w, 27))
                near.addRect(box(x + 8, top - 3, 30, 4))
                near.addPath(Self.dome(centerX: x + 23, base: top - 2.5, radius: 15))
                near.addRect(box(x + 22.4, top - 23, 1.2, 6))
                for k in 0..<4 { addWindow(box(x + 7 + Double(k) * 9.5, top + 8, 4, 10), radius: 2, central: central(x, w), &rng) }
                // start of the arc first: addArc would draw a line to it from the last building
                rim.move(to: CGPoint(x: x + 25.1, y: top - 17.35))
                rim.addArc(center: CGPoint(x: x + 23, y: top - 2.5), radius: 15, startAngle: .degrees(-82), endAngle: .degrees(0), clockwise: false)
                addRim(x, top, w, 26)
            case "tall":
                w = rng.whole(22, 30)
                let h = rng.whole(64, 80), top = ground - h
                near.addRect(box(x, top, w, h + 1))
                near.addRect(box(x + w / 2 - 0.6, top - 15, 1.2, 15))
                near.addRect(box(x + w / 2 - 3, top - 10, 6, 1))
                let grid = Self.grids[Int(rng.whole(0, 2))]
                addGrid(x: x, top: top, w: w, h: h, grid, central: central(x, w), &rng)
                addRim(x, top, w, h)
            case "step":
                w = rng.whole(34, 48)
                let h = rng.whole(40, 66), top = ground - h, w2 = (w * 0.6).rounded(), h2 = rng.whole(9, 15)
                let grid = Self.grids[Int(rng.whole(0, 2))]
                near.addRect(box(x, top, w, h + 1))
                near.addRect(box(x + (w - w2) / 2, top - h2, w2, h2 + 1))
                addGrid(x: x, top: top, w: w, h: h, grid, central: central(x, w), &rng)
                addGrid(x: x + (w - w2) / 2, top: top - h2 - 2, w: w2, h: h2 + 8, grid, central: central(x, w), &rng)
                addRim(x + (w - w2) / 2, top - h2, w2, h2)
                addRim(x, top, w, h)
            default:
                w = rng.whole(26, 44)
                let h = rng.whole(28, 56), top = ground - h, roof = rng.next()
                near.addRect(box(x, top, w, h + 1))
                if roof < 0.34 { // water tank on legs
                    near.addRoundedRect(in: box(x + 5, top - 8, 10, 5), cornerSize: CGSize(width: 1, height: 1))
                    near.addRect(box(x + 6, top - 3, 1, 3))
                    near.addRect(box(x + 13, top - 3, 1, 3))
                } else if roof < 0.56 { // antenna
                    near.addRect(box(x + w - 8, top - 11, 1.2, 11))
                    near.addRect(box(x + w - 10.5, top - 8, 6, 0.9))
                } else if roof < 0.74 { // roof box
                    near.addRect(box(x + 4, top - 4, min(12, w - 8), 5))
                }
                let grid = Self.grids[Int(rng.whole(0, 2))]
                addGrid(x: x, top: top, w: w, h: h, grid, central: central(x, w), &rng)
                addRim(x, top, w, h)
            }
            x += w + (rng.next() < 0.3 ? rng.whole(3, 9) : 0)
        }
    }

    /// Trees along the pavement, kept clear of the lamps.
    private mutating func buildTrees(_ rng: inout Seeded) {
        let ground = Self.nearSize.height
        var x = 10.0
        while x < Self.nearSize.width {
            if !Self.lamps.contains(where: { abs($0 - 6 - x) < 16 }) {
                let r = 4.5 + rng.next() * 2.5, side = rng.next() < 0.5 ? -1.0 : 1.0
                func crown(_ cx: Double, _ cy: Double, _ r: Double) {
                    trees.addEllipse(in: CGRect(x: cx - r, y: cy - r, width: r * 2, height: r * 2))
                }
                trees.addRect(CGRect(x: x - 0.6, y: ground - 6, width: 1.2, height: 6))
                crown(x, ground - 6 - r, r)
                crown(x + side * r * 0.7, ground - 4 - r * 0.6, r * 0.7)
            }
            x += rng.whole(30, 58)
        }
    }
}

enum StreetDrawing {
    /// From the bottom: where the buildings stand, where the sky layers end, and the taxi's wheels.
    static let road: CGFloat = 86
    static let sceneBottom: CGFloat = 76
    static let taxiWheelsY: CGFloat = 79

    /// Design coordinates of the far city (it scales with the scene) and of the near street (it does not).
    private static func farTransform(_ size: CGSize) -> CGAffineTransform {
        let scene = size.height - sceneBottom, k = min(max((scene - 50) / 250, 0.42), 1.06)
        return CGAffineTransform(translationX: size.width / 2 - StreetCity.farSize.width / 2 * k, y: scene - StreetCity.farSize.height * k)
            .scaledBy(x: k, y: k)
    }
    private static func nearTransform(_ size: CGSize) -> CGAffineTransform {
        CGAffineTransform(translationX: ((size.width - StreetCity.nearSize.width) / 2).rounded(),
                          y: size.height - road - StreetCity.nearSize.height)
    }

    /// A soft oval of light.
    private static func glow(_ ctx: GraphicsContext, center: CGPoint, rx: CGFloat, ry: CGFloat, color: Color, opacity: Double = 1, clip: Path? = nil) {
        var c = ctx
        if let clip { c.clip(to: clip) }
        c.opacity *= opacity
        c.translateBy(x: center.x, y: center.y)
        c.scaleBy(x: 1, y: ry / rx)
        c.fill(Path(ellipseIn: CGRect(x: -rx, y: -rx, width: rx * 2, height: rx * 2)),
               with: .radialGradient(Gradient(colors: [color, color.opacity(0)]), center: .zero, startRadius: 0, endRadius: rx))
    }

    static func city(_ ctx: GraphicsContext, _ size: CGSize, _ p: StreetPalette, _ city: StreetCity, lit: Int) {
        let w = size.width, h = size.height, bottom = h - sceneBottom
        ctx.fill(Path(CGRect(origin: .zero, size: size)), with: .color(p.ground))
        let sky = Path(CGRect(x: 0, y: 0, width: w, height: bottom))
        ctx.fill(sky, with: .linearGradient(p.sky, startPoint: .zero, endPoint: CGPoint(x: 0, y: bottom)))
        glow(ctx, center: CGPoint(x: w / 2, y: bottom), rx: w * 0.7, ry: 90, color: p.horizon, clip: sky)
        if bottom >= 220 { orb(ctx, w: w, bottom: bottom, p) }

        // far city
        var far = ctx
        far.concatenate(farTransform(size))
        far.fill(city.farBack, with: .color(p.farBack))
        far.fill(city.farBackWindows, with: .color(p.farWindow.opacity(0.45)))
        far.fill(city.tower, with: .color(p.farFront))
        far.fill(Path(roundedRect: CGRect(x: StreetCity.towerX - 9.5, y: 107.2, width: 19, height: 1.6), cornerRadius: 0.8),
                 with: .color(NightTheme.window.opacity(0.6)))
        far.stroke(city.towerRim, with: .color(p.rim), lineWidth: 1)
        far.fill(city.farFront, with: .color(p.farFront))
        far.fill(city.farFrontWindows, with: .color(p.farWindow))
        far.fill(city.farLit, with: .color(NightTheme.window.opacity(0.6)))
        // mist between the far city and the street
        let mistTop = bottom * 0.38
        ctx.fill(Path(CGRect(x: 0, y: mistTop, width: w, height: bottom - mistTop)),
                 with: .linearGradient(Gradient(stops: [.init(color: p.mist.opacity(0), location: 0), .init(color: p.mist, location: 0.72)]),
                                       startPoint: CGPoint(x: 0, y: mistTop), endPoint: CGPoint(x: 0, y: bottom)))
        // road
        ctx.fill(Path(CGRect(x: 0, y: h - road, width: w, height: road)), with: .color(p.road))
        ctx.fill(Path(CGRect(x: 0, y: h - road, width: w, height: 1)), with: .color(p.kerb))

        // near street
        var near = ctx
        near.concatenate(nearTransform(size))
        near.fill(city.near, with: .color(p.near))
        windows(near, city.center, city.centerOrder, lit: min(lit, max(city.center.count - 6, 0)), p)
        windows(near, city.flanks, city.flankOrder,
                lit: Int((Double(lit * city.flanks.count) / Double(max(city.center.count, 1))).rounded()), p)
        near.fill(city.lattice, with: .color(p.lattice))
        near.stroke(city.rim, with: .color(p.rim), lineWidth: 1)
        near.fill(city.trees, with: .color(p.tree))

        // lane, lamp light on the kerb, wet streaks
        var dashes = Path()
        for x in stride(from: CGFloat(0), to: w, by: 28) { dashes.addRect(CGRect(x: x, y: bottom + 4, width: 12, height: 1.5)) }
        ctx.fill(dashes, with: .color(p.lane))
        let wet = p.dark ? 1.0 : 0.6, below = Path(CGRect(x: 0, y: bottom, width: w, height: sceneBottom))
        for lamp in lampLights(size) {
            glow(ctx, center: CGPoint(x: lamp.x, y: bottom), rx: 60, ry: 15, color: p.lampLight.opacity(0.26), opacity: wet)
            glow(ctx, center: CGPoint(x: lamp.x, y: bottom), rx: 6, ry: 48, color: p.lampLight.opacity(0.3), opacity: wet, clip: below)
        }
        for x in city.windowStreaks {
            glow(ctx, center: CGPoint(x: w / 2 + x, y: bottom), rx: 2, ry: 26, color: p.lampLight.opacity(0.3), opacity: 0.55 * wet, clip: below)
        }
    }

    /// The crescent moon at night, the low sun at dusk. Both stay behind the city.
    private static func orb(_ ctx: GraphicsContext, w: CGFloat, bottom: CGFloat, _ p: StreetPalette) {
        guard p.dark else {
            let c = CGPoint(x: w * 0.8 - 13, y: bottom * 0.76 - 13)
            glow(ctx, center: c, rx: 77, ry: 77, color: p.sunGlow)
            ctx.fill(Path(ellipseIn: CGRect(x: c.x - 13, y: c.y - 13, width: 26, height: 26)), with: .color(p.sun))
            return
        }
        let c = CGPoint(x: w * 0.85 - 10, y: bottom * 0.15 + 10)
        glow(ctx, center: c, rx: 44, ry: 44, color: p.moonGlow)
        let disc = Path(ellipseIn: CGRect(x: -10, y: -10, width: 20, height: 20))
        let crescent = disc.subtracting(disc.applying(CGAffineTransform(translationX: -6, y: 3)))
        ctx.fill(crescent.applying(CGAffineTransform(translationX: c.x, y: c.y).rotated(by: -16 * .pi / 180)), with: .color(p.moon))
    }

    private static func windows(_ ctx: GraphicsContext, _ windows: [StreetCity.Window], _ order: [Int], lit: Int, _ p: StreetPalette) {
        var dark = Path(), tones = [Path(), Path(), Path()]
        for (place, index) in order.enumerated() {
            let window = windows[index], corner = CGSize(width: window.radius, height: window.radius)
            if place < lit { tones[window.tone].addRoundedRect(in: window.rect, cornerSize: corner) } else { dark.addRoundedRect(in: window.rect, cornerSize: corner) }
        }
        ctx.fill(dark, with: .color(p.darkWindow))
        for (tone, path) in tones.enumerated() { ctx.fill(path, with: .color(p.litWindows[tone])) }
    }

    private static func lampLights(_ size: CGSize) -> [CGPoint] {
        StreetCity.lamps.map { CGPoint(x: $0 - 7.5, y: StreetCity.nearSize.height - 36).applying(nearTransform(size)) }
    }

    /// Everything that moves: stars, the tower beacon, lamp light and the taxi.
    static func live(_ ctx: GraphicsContext, _ size: CGSize, _ p: StreetPalette, _ city: StreetCity, t: Double,
                     headlight: Double, driveOff: Double?, still: Bool) {
        let w = size.width, h = size.height, bottom = h - sceneBottom
        let far = farTransform(size)
        if p.dark {
            let toFar = far.inverted()
            for star in city.stars {
                let at = CGPoint(x: star.x * w, y: star.y * bottom), inCity = at.applying(toFar)
                // stars are behind the city
                if city.farBack.contains(inCity) || city.farFront.contains(inCity) { continue }
                if hypot(at.x - (w * 0.85 - 10), at.y - (bottom * 0.15 + 10)) < 16 { continue } // the moon
                let a = still ? 0.5 : 0.5 + 0.35 * sin(.pi * t / star.period + star.phase)
                ctx.fill(Path(CGRect(x: at.x, y: at.y, width: star.size, height: star.size)), with: .color(.white.opacity(a)))
            }
            if !still { shootingStar(ctx, w: w, bottom: bottom, t: t) }
        }
        // tower beacon: a short flash every 3 s
        let beat = (t / 3).truncatingRemainder(dividingBy: 1)
        let flash = still ? 0.7 : beat < 0.06 ? 0.2 + 0.8 * beat / 0.06 : max(0.2, 1 - 0.8 * (beat - 0.06) / 0.24)
        let top = CGPoint(x: StreetCity.towerX, y: 5).applying(far)
        ctx.fill(Path(ellipseIn: CGRect(x: top.x - 1.6, y: top.y - 1.6, width: 3.2, height: 3.2)), with: .color(p.beacon.opacity(flash)))

        // street lamps: the light breathes, the posts stand in front of it
        let wave = still ? 1 : 0.5 + 0.5 * sin(.pi * t / 4.6)
        let light = p.dark ? 0.78 + 0.22 * wave : 0.4 + 0.15 * wave
        for c in lampLights(size) { glow(ctx, center: c, rx: 26, ry: 26, color: p.lampLight.opacity(0.5), opacity: light) }
        var posts = Path(), heads = Path()
        let ground = StreetCity.nearSize.height
        for x in StreetCity.lamps {
            posts.move(to: CGPoint(x: x, y: ground))
            posts.addLine(to: CGPoint(x: x, y: ground - 32))
            posts.addQuadCurve(to: CGPoint(x: x - 5, y: ground - 37), control: CGPoint(x: x, y: ground - 37))
            posts.addLine(to: CGPoint(x: x - 8, y: ground - 37))
            heads.addRoundedRect(in: CGRect(x: x - 11, y: ground - 38.6, width: 7, height: 2.6), cornerSize: CGSize(width: 1, height: 1))
        }
        var near = ctx
        near.concatenate(nearTransform(size))
        near.stroke(posts, with: .color(p.lampPost), lineWidth: 2)
        near.fill(heads, with: .color(NightTheme.window))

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

    /// One short streak every 5.5 s.
    private static func shootingStar(_ ctx: GraphicsContext, w: CGFloat, bottom: CGFloat, t: Double) {
        let period = 5.5, cycle = (t / period).rounded(.down), k = (t - cycle * period) / 0.8
        guard k < 1 else { return }
        var rng = Seeded(state: Int64(cycle) % 1_000_000 + 99)
        _ = rng.next()
        let head = CGPoint(x: w * (0.35 + 0.65 * rng.next()) - 100 * k, y: bottom * (0.04 + 0.22 * rng.next()) + 36 * k)
        let end = CGPoint(x: head.x + 40, y: head.y - 14.4)
        ctx.stroke(Path { $0.move(to: head); $0.addLine(to: end) },
                   with: .linearGradient(Gradient(colors: [.white.opacity(sin(.pi * k)), .clear]), startPoint: head, endPoint: end), lineWidth: 1.5)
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
