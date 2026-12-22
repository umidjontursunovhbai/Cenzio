import AppIntents
import SwiftUI
import WidgetKit

// The sun is the money left for today: high in the morning, below the ground when it is spent.
// Behind the people stand the last 7 days as buildings, today's with its lights on.
// Sizes are for a 170 pt high widget and scale with the real height; side margins stay 16.

private let margin: CGFloat = 16

/// The height a widget is drawn for, and where its ground is.
enum SunShape {
    case small, medium, large, quickAdd, billsSmall, billsMedium

    var height: CGFloat { self == .large ? 382 : 170 }
    var ground: CGFloat {
        switch self {
        case .small: 96
        case .medium: 92
        case .large: 142
        case .quickAdd: 48
        case .billsSmall: 92
        case .billsMedium: 82
        }
    }
}

private struct SunLayout {
    let size: CGSize
    let shape: SunShape
    var k: CGFloat { size.height / shape.height }
    var ground: CGFloat { (shape.ground * k).rounded() }
}

// MARK: - Colors

/// The sky follows the money left: clear, golden after half, red near the end, night when it is over.
enum SunMood {
    case day, golden, dusk, night
}

private struct SunPalette {
    let sky: [Color]
    let ground, kerb, ink, soft, tile, tileInk, button, buttonInk: Color
    let sun, sunTop, glow: Color
    let people, tilePeople: CastColors
    let city: CityColors
    /// iOS took the background away (tinted and clear Home Screen, StandBy).
    let isPlain: Bool

    struct CityColors {
        let front: [Color]
        let side, window, roof: Color
        let todayFront: [Color]
        let todaySide, todayWindow: Color
    }

    init(_ scheme: ColorScheme, mood: SunMood, isPlain: Bool = false) {
        self.isPlain = isPlain
        let dark = scheme == .dark || isPlain
        // At night the light widget has a dark sky too.
        let darkSky = dark || mood == .night
        sky = Self.sky(dark: dark, mood)
        ground = Color(hex: dark ? 0x0A0F2C : 0x123E8C)
        kerb = isPlain ? .white.opacity(0.4) : Color(hex: dark ? 0x4A549E : 0x7FA0DC)
        ink = Color(hex: darkSky ? 0xF1F3F8 : 0x0C2454)
        soft = Color(hex: dark ? 0xB9C2E0 : 0xD3DEF6)
        // Tinting turns every solid color into the same one, so shapes behind others are faint.
        tile = isPlain ? .white.opacity(0.15) : Color(hex: dark ? 0x1C2358 : 0xFFCDBC)
        tileInk = Color(hex: dark ? 0xF1F3F8 : 0x0C2454)
        button = isPlain ? .white.opacity(0.2) : .white
        buttonInk = isPlain ? .white : ground
        sun = Color(hex: dark ? 0xFF6242 : 0xFF4030)
        sunTop = Color(hex: dark ? 0xFFB03A : 0xFF9A2E)
        glow = Color(hex: dark ? 0xFF9A3D : 0xFF7A4D)
        people = isPlain ? .plain : darkSky ? .onDark : .onLight
        tilePeople = isPlain ? .plain : dark ? .onDark : .onLight
        city = isPlain ? Self.plainCity : Self.city(dark: dark, mood)
    }

    private static func sky(dark: Bool, _ mood: SunMood) -> [Color] {
        let colors: [Int] = switch (mood, dark) {
        case (.day, true): [0x1C2358, 0x343C86]
        case (.golden, true): [0x1C2358, 0x5B4488]
        case (.dusk, true): [0x1A1B4B, 0x94456F]
        case (.night, true): [0x0D1230, 0x1C2358]
        case (.day, false): [0xFFCDBC, 0xFFE2D3]
        case (.golden, false): [0xFFC1A0, 0xFFDDB4]
        case (.dusk, false): [0xF29C92, 0xFFC7A0]
        case (.night, false): [0x27356F, 0x6A66A6]
        }
        return colors.map { Color(hex: $0) }
    }

    private static func city(dark: Bool, _ mood: SunMood) -> CityColors {
        let past: [Int] = switch (mood, dark) {
        case (_, true): [0x5560AE, 0x38417F, 0x29306A, 0x7480CB, 0x7480CB]
        case (.night, false): [0x8F92D6, 0x6E70B8, 0x55569B, 0xB5B6EA, 0xA9ABE2]
        case (.dusk, false): [0xDE8488, 0xBE6276, 0x9C4A63, 0xF5AFA0, 0x9C4A63]
        case (_, false): [0xEFB0A8, 0xDC9099, 0xBF7585, 0xFBD3C8, 0xC98190]
        }
        let isLightBuilding = dark || mood == .night
        let today = isLightBuilding ? [0xFFFFFF, 0xCDD5F2, 0x9DA8D6, 0xFF8A3D] : [0x1E4796, 0x0C2454, 0x081736, 0xFFC878]
        return CityColors(
            front: [Color(hex: past[0]), Color(hex: past[1])], side: Color(hex: past[2]), window: Color(hex: past[3]), roof: Color(hex: past[4]),
            todayFront: [Color(hex: today[0]), Color(hex: today[1])], todaySide: Color(hex: today[2]), todayWindow: Color(hex: today[3]))
    }

    /// Windows are holes here, see `BuildingArt`.
    private static let plainCity = CityColors(
        front: [.white.opacity(0.4), .white.opacity(0.4)], side: .white.opacity(0.25), window: .white, roof: .white.opacity(0.4),
        todayFront: [.white, .white], todaySide: .white.opacity(0.6), todayWindow: .white)
}

/// Gives its content the colors for the current look of the widget.
private struct WithPalette<Content: View>: View {
    var mood = SunMood.day
    @ViewBuilder let content: (SunPalette) -> Content
    @Environment(\.colorScheme) private var scheme
    @Environment(\.widgetRenderingMode) private var mode
    @Environment(\.showsWidgetContainerBackground) private var showsBackground

    var body: some View {
        content(SunPalette(scheme, mood: mood, isPlain: mode != .fullColor || !showsBackground))
    }
}

struct SunBackground: View {
    let shape: SunShape
    var mood = SunMood.day
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let palette = SunPalette(scheme, mood: mood)
        GeometryReader { proxy in
            VStack(spacing: 0) {
                LinearGradient(colors: palette.sky, startPoint: UnitPoint(x: 0.5, y: 0.25), endPoint: .bottom)
                    .frame(height: SunLayout(size: proxy.size, shape: shape).ground)
                palette.ground
            }
        }
    }
}

// MARK: - What the day shows

extension DayMoney {
    var mood: SunMood {
        if isOver { return .night }
        guard let share else { return .day }
        return share > 0.5 ? .day : share > 0.2 ? .golden : .dusk
    }
}

private extension DayMoney {
    var amount: Double {
        switch state {
        case .left(let value, _), .overToday(let value), .overMonth(let value): value
        case .noIncome: spent
        }
    }

    /// Height of the sun, 0 when it is down; nil when there is no plan and no sun.
    var share: Double? {
        switch state {
        case .left(_, let share): share
        case .overToday, .overMonth: 0
        case .noIncome: nil
        }
    }

    var isOver: Bool {
        switch state {
        case .overToday, .overMonth: true
        case .left, .noIncome: false
        }
    }

    var person: StreetPerson {
        if isOver { return .stander }
        return (share ?? 1) <= 0.5 ? .shopper : .walker
    }

    /// Text key for a place: "widget_day", "widget_lock" or "widget_inline".
    func text(_ place: String) -> String {
        switch state {
        case .left: widgetText(place + "_left")
        case .overToday: widgetText(place + "_over")
        case .overMonth: widgetText(place + "_over_month")
        case .noIncome: widgetText(place + "_spent")
        }
    }
}

// MARK: - Movement

/// No slide and no roll with Reduce Motion or on the dimmed Always On screen.
struct Movement<Value: Equatable>: ViewModifier {
    let duration: Double
    let value: Value
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.isLuminanceReduced) private var isDimmed

    func body(content: Content) -> some View {
        content.animation(reduceMotion || isDimmed ? nil : .smooth(duration: duration), value: value)
    }
}

/// One line that shrinks before it clips; its digits roll to the new value.
private struct SunNumber: View {
    let amount: Double
    let code: String
    let size: CGFloat
    /// Read by VoiceOver before the number.
    let label: String
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        Text(sunAmount(amount, code: code))
            .font(.custom("Big Shoulders Display", fixedSize: size).weight(.heavy))
            .monospacedDigit()
            .lineLimit(1)
            .minimumScaleFactor(0.4)
            .contentTransition(reduceMotion ? .identity : .numericText(value: amount))
            .modifier(Movement(duration: 0.5, value: amount))
            .accessibilityLabel(label)
            .accessibilityValue(sunAmount(amount, code: code))
    }
}

private struct SunLabel: View {
    let text: String
    let color: Color
    let k: CGFloat

    var body: some View {
        Text(text)
            .font(.system(size: 14 * k))
            .foregroundStyle(color)
            .lineLimit(1)
            .minimumScaleFactor(0.6)
            .frame(height: 18 * k)
    }
}

// MARK: - Sky

/// Where the sun, the moon and the buildings are, in points of a widget drawn at k = 1.
/// The sun and the moon are placed from the left edge of the buildings.
private struct SkyPlan {
    var radius: CGFloat
    var top: CGFloat = 10
    /// The sun goes a quarter circle from `sunHigh` down to `sunLow`.
    let sunHigh, sunLow, moon: CGFloat
    let moonY: CGFloat
    let dots: Int
    /// Width of the 7 buildings and the height of the tallest.
    var city: (width: CGFloat, gap: CGFloat, tall: CGFloat)

    static let small = SkyPlan(radius: 10.5, top: 12, sunHigh: -12, sunLow: -26, moon: -18, moonY: 28, dots: 9, city: (64, 2, 52))
    static let medium = SkyPlan(radius: 13, top: 11, sunHigh: 8, sunLow: -40, moon: 46, moonY: 26, dots: 12, city: (180, 6, 60))
    static let large = SkyPlan(radius: 15, top: 17, sunHigh: 24, sunLow: -38, moon: 48, moonY: 34, dots: 15, city: (176, 7, 94))
    /// No buildings: the sky is only a header.
    static let quickAdd = SkyPlan(radius: 9.5, top: 9, sunHigh: -84, sunLow: -14, moon: -30, moonY: 24, dots: 14, city: (0, 0, 0))

    /// The middle of the sun for a share of money left.
    func sun(_ share: Double, ground: CGFloat) -> CGPoint {
        let angle = (1 - min(max(share, 0), 1)) * .pi / 2
        return CGPoint(x: sunHigh + sin(angle) * (sunLow - sunHigh),
                       y: ground + radius - cos(angle) * (ground - top))
    }
}

/// The sky: the sun on its path or the moon, the week as buildings, and the people on the ground line.
private struct SunScene<People: View>: View {
    let entry: SmartSpendEntry
    let palette: SunPalette
    let plan: SkyPlan
    let k: CGFloat
    @ViewBuilder let people: People

    var body: some View {
        GeometryReader { proxy in
            let width = proxy.size.width, height = proxy.size.height
            let left = width - margin - plan.city.width * k
            ZStack(alignment: .bottomLeading) {
                if entry.money.isOver {
                    if plan.city.width > 0 { Stars(color: palette.ink, k: k) }
                    MoonView(radius: plan.radius * 0.9 * k)
                        .position(x: left + plan.moon * k, y: plan.moonY * k)
                        .transition(.opacity)
                }
                if let share = entry.money.share {
                    SunPath(plan: plan, left: left, k: k, color: palette.ink)
                        .opacity(entry.money.isOver ? 0 : 0.45)
                    let place = plan.sun(share, ground: height / k)
                    SunDisc(radius: plan.radius * k, top: palette.sunTop, bottom: palette.sun, glow: palette.glow)
                        .widgetAccentable()
                        .position(x: 0, y: 0)
                        .offset(x: left + place.x * k, y: place.y * k)
                        .opacity(entry.money.isOver ? 0 : 1)
                        .modifier(Movement(duration: 0.9, value: share))
                }
                if plan.city.width > 0 {
                    CityView(week: entry.week, colors: palette.city, isPlain: palette.isPlain, gap: plan.city.gap * k, tall: plan.city.tall * k)
                        .frame(width: plan.city.width * k)
                        .offset(x: left)
                }
                palette.kerb.frame(height: palette.isPlain ? 1 : 1.2)
                people
            }
            .frame(width: width, height: height, alignment: .bottomLeading)
            .clipped()
        }
    }
}

private struct SunPath: View {
    let plan: SkyPlan
    let left, k: CGFloat
    let color: Color

    var body: some View {
        Canvas { context, size in
            let ground = size.height / k
            for index in 0...plan.dots {
                let point = plan.sun(1 - Double(index) / Double(plan.dots), ground: ground)
                guard point.y < ground - 3 else { continue }
                context.fill(Path(ellipseIn: CGRect(x: left + (point.x - 1.3) * k, y: (point.y - 1.3) * k, width: 2.6 * k, height: 2.6 * k)), with: .color(color))
            }
        }
        .accessibilityHidden(true)
    }
}

private struct Stars: View {
    let color: Color
    let k: CGFloat

    /// Place across and down the sky, and size.
    private static let places: [(CGFloat, CGFloat, CGFloat)] = [(0.11, 0.2, 1.2), (0.27, 0.13, 0.9), (0.47, 0.1, 1.2), (0.8, 0.3, 0.9), (0.88, 0.12, 1.1)]

    var body: some View {
        Canvas { context, size in
            for (x, y, r) in Self.places {
                context.fill(Path(ellipseIn: CGRect(x: x * size.width - r * k, y: y * size.height - r * k, width: 2 * r * k, height: 2 * r * k)), with: .color(color))
            }
        }
        .accessibilityHidden(true)
    }
}

// MARK: - The week as buildings

private struct CityView: View {
    let week: SpendingWeek
    let colors: SunPalette.CityColors
    let isPlain: Bool
    let gap, tall: CGFloat

    private static let lowest: CGFloat = 3

    var body: some View {
        GeometryReader { proxy in
            let step = (proxy.size.width + gap) / 7
            let width = step - gap
            let shares = week.shares
            ZStack(alignment: .bottomLeading) {
                Canvas { context, size in
                    for index in 0..<6 {
                        var building = context
                        let height = max(shares[index] * tall, Self.lowest)
                        building.translateBy(x: CGFloat(index) * step, y: size.height - height)
                        BuildingArt(width: width, height: height, front: colors.front, side: colors.side, window: colors.window, roof: colors.roof, isPlain: isPlain)
                            .draw(building, roofStyle: index % 4)
                    }
                }
                // Always full height and moved down, so it grows out of the ground.
                let height = max(shares[6] * tall, Self.lowest)
                let full = tall + 8
                Canvas { context, _ in
                    var building = context
                    building.translateBy(x: 1, y: 2)
                    BuildingArt(width: width, height: full, front: colors.todayFront, side: colors.todaySide, window: colors.todayWindow, roof: colors.todaySide, isPlain: isPlain)
                        .draw(building, roofStyle: 0)
                }
                .frame(width: width + 2, height: full + 2)
                .offset(x: 6 * step - 1, y: full - height)
                .modifier(Movement(duration: 0.9, value: height))
            }
        }
        .accessibilityHidden(true)
    }
}

/// A front in the light, a narrow side in the shade, and windows in even rows. The top left corner is 0, 0.
private struct BuildingArt {
    let width, height: CGFloat
    let front: [Color]
    let side, window, roof: Color
    let isPlain: Bool

    func draw(_ context: GraphicsContext, roofStyle: Int) {
        let sideWidth = width * 0.24, frontWidth = width - sideWidth
        drawRoof(context, style: roofStyle, width: frontWidth)

        var shaded = Path()
        shaded.addLines([CGPoint(x: frontWidth, y: 0), CGPoint(x: width, y: min(sideWidth * 0.55, height)), CGPoint(x: width, y: height), CGPoint(x: frontWidth, y: height)])
        context.fill(shaded, with: .color(side))

        let windowWidth = frontWidth * 0.2, windowHeight = windowWidth * 1.3
        var windows = Path()
        var y = windowWidth * 1.5
        while y + windowHeight < height - 1.5 {
            for x in [0.18, 0.6] {
                windows.addRoundedRect(in: CGRect(x: frontWidth * x, y: y, width: windowWidth, height: windowHeight), cornerSize: CGSize(width: 0.4, height: 0.4))
            }
            y += windowHeight + windowWidth * 0.95
        }
        context.drawLayer { layer in
            layer.fill(Path(CGRect(x: 0, y: 0, width: frontWidth, height: height)), with: .linearGradient(
                Gradient(colors: front), startPoint: .zero, endPoint: CGPoint(x: 0, y: height)))
            // Tinting makes both colors the same, so there the windows are holes.
            if isPlain { layer.blendMode = .destinationOut }
            layer.fill(windows, with: .color(window))
        }
    }

    /// Small, so it does not change how tall a day looks.
    private func drawRoof(_ context: GraphicsContext, style: Int, width: CGFloat) {
        let edge = Path(CGRect(x: -0.6, y: -1.3, width: width + 0.6, height: 1.3))
        switch style {
        case 1:
            var dome = Path()
            dome.addArc(center: CGPoint(x: width / 2, y: 0), radius: width * 0.34, startAngle: .degrees(180), endAngle: .degrees(0), clockwise: false)
            context.fill(dome, with: .color(roof))
        case 2:
            context.fill(Path(CGRect(x: width * 0.15, y: -3, width: width * 0.42, height: 3)), with: .color(roof))
        case 3:
            context.fill(edge, with: .color(roof))
            context.fill(Path(CGRect(x: width * 0.35 - 0.45, y: -6, width: 0.9, height: 5)), with: .color(roof))
        default:
            context.fill(edge, with: .color(roof))
        }
    }
}

/// One letter under each building.
private struct WeekLetters: View {
    let week: SpendingWeek
    let plan: SkyPlan
    let palette: SunPalette
    let k: CGFloat

    var body: some View {
        let calendar = Self.calendar
        HStack(spacing: plan.city.gap * k) {
            ForEach(Array(week.days.enumerated()), id: \.offset) { index, day in
                Text(calendar.veryShortStandaloneWeekdaySymbols[calendar.component(.weekday, from: day.date) - 1])
                    .font(.system(size: 11 * k, weight: index == 6 ? .bold : .regular))
                    .foregroundStyle(index == 6 ? .white : palette.soft)
                    .fixedSize()
                    .frame(maxWidth: .infinity)
            }
        }
        .frame(width: plan.city.width * k, height: 14 * k)
        .accessibilityHidden(true)
    }

    private static var calendar: Calendar {
        var calendar = Calendar.current
        calendar.locale = Locale(identifier: widgetLanguage)
        return calendar
    }
}

// MARK: - Figures on the ground

/// Standing on the bottom edge with the middle `x` points from the left; nil is the middle of the view.
private struct SunPerson: View {
    let figure: StreetPerson
    var x: CGFloat?
    let scale: CGFloat
    let colors: CastColors
    var step = false

    var body: some View {
        let person = PersonView(figure: figure, colors: colors, scale: scale, step: step)
        if let x {
            person.offset(x: x - PersonView.width * scale / 2)
        } else {
            person.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
        }
    }
}

private struct SunLamp: View {
    let x: CGFloat
    let scale: CGFloat
    let color: Color

    var body: some View {
        Canvas { context, size in
            context.translateBy(x: x, y: size.height)
            context.scaleBy(x: scale, y: scale)
            StreetArt.drawLamp(context, metal: color)
        }
        .accessibilityHidden(true)
    }
}

/// The walker and the shopper, and the lamp between them and the buildings at night.
private struct TwoPeople: View {
    let entry: SmartSpendEntry
    let palette: SunPalette
    /// Middle of each person and the post of the lamp, from the left.
    let places: (walker: CGFloat, shopper: CGFloat, lamp: CGFloat)
    let scale, lampScale: CGFloat

    var body: some View {
        let step = entry.week.todayCount % 2 == 1
        if entry.money.isOver {
            SunLamp(x: places.lamp, scale: lampScale, color: palette.people.metal).transition(.opacity)
        }
        SunPerson(figure: .walker, x: places.walker, scale: scale, colors: palette.people, step: step)
        SunPerson(figure: .shopper, x: places.shopper, scale: scale, colors: palette.people, step: step)
    }
}

// MARK: - Home Screen: today

struct SunSmallView: View {
    let entry: SmartSpendEntry

    var body: some View {
        WithPalette(mood: entry.money.mood) { palette in
            GeometryReader { proxy in
                let layout = SunLayout(size: proxy.size, shape: .small), k = layout.k
                VStack(alignment: .leading, spacing: 0) {
                    SunScene(entry: entry, palette: palette, plan: .small, k: k) {
                        SunPerson(figure: entry.money.person, x: 28 * k, scale: k, colors: palette.people, step: entry.week.todayCount % 2 == 1)
                            .id(entry.money.person)
                            .transition(.opacity)
                    }
                    .frame(height: layout.ground)

                    VStack(alignment: .leading, spacing: 1 * k) {
                        SunLabel(text: entry.money.text("widget_day"), color: palette.soft, k: k)
                            .accessibilityHidden(true)
                        SunNumber(amount: entry.money.amount, code: entry.currencyCode, size: 36 * k, label: entry.money.text("widget_day"))
                            .frame(height: 38 * k)
                            .foregroundStyle(.white)
                    }
                    .padding(.top, 9 * k)
                    .padding(.horizontal, margin)
                }
            }
        }
    }
}

struct SunMediumView: View {
    let entry: SmartSpendEntry

    private var hasPlan: Bool { entry.money.state != .noIncome }

    var body: some View {
        WithPalette(mood: entry.money.mood) { palette in
            GeometryReader { proxy in
                let layout = SunLayout(size: proxy.size, shape: .medium), k = layout.k
                let plan = SkyPlan.medium
                let left = proxy.size.width - margin - plan.city.width * k
                VStack(alignment: .leading, spacing: 0) {
                    SunScene(entry: entry, palette: palette, plan: plan, k: k) {
                        TwoPeople(entry: entry, palette: palette, places: (30 * k, 76 * k, left - 50 * k), scale: k, lampScale: 1.2 * k)
                    }
                    .frame(height: layout.ground)

                    HStack(alignment: .top, spacing: 0) {
                        VStack(alignment: .leading, spacing: 1 * k) {
                            SunLabel(text: entry.money.text("widget_day"), color: palette.soft, k: k)
                                .accessibilityHidden(true)
                            SunNumber(amount: entry.money.amount, code: entry.currencyCode, size: 38 * k, label: entry.money.text("widget_day"))
                                .frame(height: 40 * k)
                        }
                        .padding(.top, 9 * k)
                        .frame(width: left - margin - 10, alignment: .leading)
                        .padding(.trailing, 10)

                        VStack(spacing: 5 * k) {
                            WeekLetters(week: entry.week, plan: plan, palette: palette, k: k)
                            HStack(spacing: 8) {
                                if hasPlan { spent(palette, k: k) }
                                Spacer(minLength: 0)
                                addButton(palette)
                            }
                        }
                        .padding(.top, 3 * k)
                    }
                    .foregroundStyle(.white)
                    .padding(.horizontal, margin)
                }
            }
        }
    }

    private func spent(_ palette: SunPalette, k: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            SunLabel(text: widgetText("widget_day_spent"), color: palette.soft, k: k).accessibilityHidden(true)
            SunNumber(amount: entry.money.spent, code: entry.currencyCode, size: 21 * k, label: widgetText("widget_day_spent"))
                .frame(height: 23 * k)
        }
    }

    private func addButton(_ palette: SunPalette) -> some View {
        Button(intent: OpenAddExpenseIntent()) {
            Image(systemName: "plus")
                .font(.system(size: 19, weight: .medium))
                .foregroundStyle(palette.buttonInk)
                .frame(width: 44, height: 44)
                .background(palette.button, in: Circle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(widgetText("widget_add_expense"))
    }
}

// MARK: - Home Screen: large

struct SunLargeView: View {
    let entry: SmartSpendEntry

    private var hasPlan: Bool { entry.money.state != .noIncome }

    var body: some View {
        WithPalette(mood: entry.money.mood) { palette in
            GeometryReader { proxy in
                let layout = SunLayout(size: proxy.size, shape: .large), k = layout.k
                let plan = SkyPlan.large
                let left = proxy.size.width - margin - plan.city.width * k
                VStack(alignment: .leading, spacing: 0) {
                    SunScene(entry: entry, palette: palette, plan: plan, k: k) {
                        TwoPeople(entry: entry, palette: palette, places: (34 * k, 92 * k, left - 40 * k), scale: 1.35 * k, lampScale: 1.75 * k)
                    }
                    .frame(height: layout.ground)

                    VStack(alignment: .leading, spacing: 0) {
                        amounts(palette, k: k)
                            .overlay(alignment: .topTrailing) {
                                WeekLetters(week: entry.week, plan: plan, palette: palette, k: k).offset(y: -8 * k)
                            }
                        UsualTiles(entry: entry, palette: palette, k: k)
                            .padding(.top, 10 * k)
                        Spacer(minLength: 0)
                        lastLine(palette, k: k)
                    }
                    .padding(.top, 12 * k)
                    .padding(.bottom, 13 * k)
                    .padding(.horizontal, margin)
                    .foregroundStyle(.white)
                }
            }
        }
    }

    private func amounts(_ palette: SunPalette, k: CGFloat) -> some View {
        HStack(alignment: .bottom, spacing: 12) {
            VStack(alignment: .leading, spacing: 2 * k) {
                SunLabel(text: entry.money.text("widget_day"), color: palette.soft, k: k)
                    .accessibilityHidden(true)
                SunNumber(amount: entry.money.amount, code: entry.currencyCode, size: 52 * k, label: entry.money.text("widget_day"))
                    .frame(height: 52 * k)
            }
            Spacer(minLength: 0)
            if hasPlan {
                VStack(alignment: .trailing, spacing: 0) {
                    SunLabel(text: widgetText("widget_day_spent"), color: palette.soft, k: k).accessibilityHidden(true)
                    SunNumber(amount: entry.money.spent, code: entry.currencyCode, size: 26 * k, label: widgetText("widget_day_spent"))
                        .frame(height: 28 * k)
                }
                .frame(maxWidth: 110 * k, alignment: .trailing)
                .padding(.bottom, 5 * k)
            }
        }
    }

    /// The next bill, or what this month has cost when no bill is coming.
    private func lastLine(_ palette: SunPalette, k: CGFloat) -> some View {
        let bill = entry.bills.next.first
        return HStack(spacing: 8) {
            if let bill {
                BillName(bill: bill, now: entry.date, color: palette.soft, k: k)
            } else {
                SunLabel(text: widgetText("widget_month_spent"), color: palette.soft, k: k)
            }
            Spacer(minLength: 0)
            Text(sunAmount(bill?.amount ?? entry.monthTotal, code: entry.currencyCode))
                .font(.system(size: 15 * k, weight: .semibold))
                .monospacedDigit()
                .lineLimit(1)
                .layoutPriority(1)
        }
        .accessibilityElement(children: .combine)
    }
}

// MARK: - Home Screen: next bills

/// "Internet, in 2 days".
private struct BillName: View {
    let bill: ComingBills.Bill
    let now: Date
    let color: Color
    let k: CGFloat
    /// A sign shows the date too, so a long name takes the room of the day.
    var hasSign = false

    var body: some View {
        ViewThatFits(in: .horizontal) {
            HStack(spacing: 0) {
                Text(bill.title)
                day
            }
            HStack(spacing: 0) {
                Text(bill.title)
                if !hasSign { day }
            }
        }
        .font(.system(size: 14 * k))
        .foregroundStyle(color)
        .lineLimit(1)
        .frame(height: 18 * k)
    }

    private var day: some View { Text(", " + dayText(bill.day, from: now)).fixedSize() }
}

/// A street sign with the day of the month, 32 wide and 52 tall, its post at the middle.
private struct DaySign: View {
    let day: Date
    let palette: SunPalette
    let k: CGFloat

    static let width: CGFloat = 32

    var body: some View {
        Canvas { context, _ in
            context.scaleBy(x: k, y: k)
            context.fill(Path(CGRect(x: 14.9, y: 26, width: 2.2, height: 26)), with: .color(palette.ink))
            context.drawLayer { sign in
                sign.fill(Path(roundedRect: CGRect(x: 0, y: 0, width: 32, height: 28), cornerRadius: 6), with: .color(palette.ink))
                // Tinting makes both colors the same, so there the number is a hole in the sign.
                if palette.isPlain { sign.blendMode = .destinationOut }
                let number = Text(String(Calendar.current.component(.day, from: day)))
                    .font(.system(size: 18, weight: .bold))
                    .foregroundStyle(palette.isPlain ? .white : palette.sky[0])
                sign.draw(number, at: CGPoint(x: 16, y: 14))
            }
        }
        .frame(width: Self.width * k, height: 52 * k)
        .accessibilityHidden(true)
    }
}

/// The road is the next 30 days: the further the sign, the later the bill. A mark for each week.
private struct BillsRoad: View {
    let bills: [ComingBills.Bill]
    let now: Date
    let palette: SunPalette
    let k: CGFloat
    /// Where today and day 30 are, and the sun: its distance from the right edge and its radius.
    let start, end: CGFloat
    let sun: (inset: CGFloat, radius: CGFloat)

    var body: some View {
        ZStack(alignment: .bottomLeading) {
            SunDisc(radius: sun.radius * k, top: palette.sunTop, bottom: palette.sun, glow: palette.glow)
                .widgetAccentable()
                .frame(maxWidth: .infinity, alignment: .trailing)
                .offset(x: (sun.radius * SunDisc.reach - sun.inset) * k, y: sun.radius * SunDisc.reach * k)
            Canvas { context, size in
                context.translateBy(x: 37 * k, y: size.height - 0.6 * k)
                context.scaleBy(x: 1.08 * k, y: 1.08 * k)
                context.draw(StreetArt.cyclist(palette.people))
            }
            .accessibilityHidden(true)
            palette.kerb.frame(height: palette.isPlain ? 1 : 1.2)
            ForEach(Array(zip(bills, places).enumerated()), id: \.offset) { _, item in
                DaySign(day: item.0.day, palette: palette, k: k)
                    .offset(x: item.1 - DaySign.width / 2 * k)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading)
        .clipped()
        .overlay(alignment: .bottomLeading) {
            ForEach([7, 14, 21, 28], id: \.self) { day in
                Rectangle().fill(palette.soft.opacity(0.7))
                    .frame(width: 2 * k, height: 5 * k)
                    .offset(x: place(Double(day)) - k, y: 5 * k)
            }
        }
    }

    private func place(_ day: Double) -> CGFloat { start + day / 30 * (end - start) }

    /// Signs that would cover each other move apart, first to the right, then back from the edge.
    private var places: [CGFloat] {
        let calendar = Calendar.current
        let today = calendar.startOfDay(for: now)
        let space = (DaySign.width + 6) * k
        var result = bills.map { place(Double(calendar.dateComponents([.day], from: today, to: $0.day).day ?? 0)) }
        for index in result.indices.dropFirst() { result[index] = max(result[index], result[index - 1] + space) }
        var limit = end - DaySign.width / 2 * k
        for index in result.indices.reversed() {
            result[index] = min(result[index], limit)
            limit = result[index] - space
        }
        return result
    }
}

struct BillsSmallView: View {
    let entry: SmartSpendEntry

    var body: some View {
        WithPalette { palette in
            GeometryReader { proxy in
                let layout = SunLayout(size: proxy.size, shape: .billsSmall), k = layout.k
                let bill = entry.bills.next.first
                VStack(alignment: .leading, spacing: 0) {
                    BillsRoad(bills: Array(entry.bills.next.prefix(1)), now: entry.date, palette: palette, k: k,
                              start: 80 * k, end: proxy.size.width - margin, sun: (28, 10))
                        .frame(height: layout.ground)

                    VStack(alignment: .leading, spacing: 2 * k) {
                        if let bill {
                            BillName(bill: bill, now: entry.date, color: palette.soft, k: k, hasSign: true).accessibilityHidden(true)
                            SunNumber(amount: bill.amount, code: entry.currencyCode, size: 36 * k,
                                      label: bill.title + ", " + dayText(bill.day, from: entry.date))
                                .frame(height: 38 * k)
                                .foregroundStyle(.white)
                        } else {
                            NoBills(k: k)
                        }
                    }
                    .padding(.top, 10 * k)
                    .padding(.horizontal, margin)
                }
            }
        }
    }
}

struct BillsMediumView: View {
    let entry: SmartSpendEntry

    var body: some View {
        WithPalette { palette in
            GeometryReader { proxy in
                let layout = SunLayout(size: proxy.size, shape: .billsMedium), k = layout.k
                let bills = Array(entry.bills.next.prefix(3))
                VStack(alignment: .leading, spacing: 0) {
                    BillsRoad(bills: bills, now: entry.date, palette: palette, k: k,
                              start: 76 * k, end: proxy.size.width - margin, sun: (36, 14))
                        .frame(height: layout.ground)

                    HStack(alignment: .top, spacing: 14 * k) {
                        if bills.isEmpty {
                            NoBills(k: k)
                        } else {
                            VStack(alignment: .leading, spacing: 2 * k) {
                                SunLabel(text: widgetText("widget_bills_total"), color: palette.soft, k: k).accessibilityHidden(true)
                                SunNumber(amount: entry.bills.total, code: entry.currencyCode, size: 36 * k, label: widgetText("widget_bills_total"))
                                    .frame(height: 38 * k)
                            }
                            .frame(width: 124 * k, alignment: .leading)
                            VStack(spacing: 0) {
                                ForEach(Array(bills.enumerated()), id: \.offset) { _, bill in row(bill, palette, k: k) }
                            }
                        }
                    }
                    .foregroundStyle(.white)
                    .padding(.top, 11 * k)
                    .padding(.horizontal, margin)
                }
            }
        }
    }

    private func row(_ bill: ComingBills.Bill, _ palette: SunPalette, k: CGFloat) -> some View {
        HStack(spacing: 8) {
            Text(bill.title).foregroundStyle(palette.soft)
            Spacer(minLength: 0)
            Text(sunAmount(bill.amount, code: entry.currencyCode)).fontWeight(.semibold).monospacedDigit().layoutPriority(1)
        }
        .font(.system(size: 14 * k))
        .lineLimit(1)
        .frame(height: 21 * k)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(bill.title + ", " + dayText(bill.day, from: entry.date))
        .accessibilityValue(sunAmount(bill.amount, code: entry.currencyCode))
    }
}

private struct NoBills: View {
    let k: CGFloat

    var body: some View {
        Text(widgetText("widget_bills_none"))
            .font(.system(size: 17 * k, weight: .semibold))
            .foregroundStyle(.white)
            .lineLimit(2)
            .minimumScaleFactor(0.7)
    }
}

// MARK: - Home Screen: quick add

struct QuickAddView: View {
    let entry: SmartSpendEntry

    var body: some View {
        WithPalette(mood: entry.money.mood) { palette in
            GeometryReader { proxy in
                let layout = SunLayout(size: proxy.size, shape: .quickAdd), k = layout.k
                VStack(spacing: 0) {
                    SunScene(entry: entry, palette: palette, plan: .quickAdd, k: k) { EmptyView() }
                        .frame(height: layout.ground)
                        .overlay(alignment: .leading) {
                            // Without room beside the number, the label goes above it.
                            ViewThatFits(in: .horizontal) {
                                header(labelSize: 14, k: k)
                                header(labelSize: 11, k: k)
                                VStack(alignment: .leading, spacing: 0) {
                                    label(size: 11, k: k)
                                    number(size: 25, k: k).frame(height: 26 * k)
                                }
                            }
                            .foregroundStyle(palette.ink)
                            .frame(width: proxy.size.width - margin - 120 * k, alignment: .leading)
                            .padding(.leading, margin)
                        }

                    UsualTiles(entry: entry, palette: palette, k: k)
                        .padding(.top, 12 * k)
                        .padding(.horizontal, margin)
                        .foregroundStyle(.white)
                }
            }
        }
    }

    private func header(labelSize: CGFloat, k: CGFloat) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 8 * k) {
            number(size: 32, k: k)
            label(size: labelSize, k: k)
        }
    }

    private func label(size: CGFloat, k: CGFloat) -> some View {
        Text(entry.money.text("widget_lock")).font(.system(size: size * k)).lineLimit(1).accessibilityHidden(true)
    }

    private func number(size: CGFloat, k: CGFloat) -> some View {
        SunNumber(amount: entry.money.amount, code: entry.currencyCode, size: size * k, label: entry.money.text("widget_day"))
    }
}

private struct UsualTiles: View {
    let entry: SmartSpendEntry
    let palette: SunPalette
    let k: CGFloat

    var body: some View {
        HStack(alignment: .top, spacing: 8) {
            ForEach(entry.usuals, id: \.usual.title) { tile in
                UsualTileButton(tile: tile, code: entry.currencyCode, palette: palette, k: k)
            }
            OtherTileButton(isAlone: entry.usuals.isEmpty, palette: palette, k: k)
        }
    }
}

private struct UsualTileButton: View {
    let tile: SmartSpendEntry.UsualTile
    let code: String
    let palette: SunPalette
    let k: CGFloat

    /// One button for both actions, so iOS fades the check mark instead of swapping the tile.
    private var intent: any AppIntent {
        if let id = tile.undoId { return UndoUsualExpenseIntent(expenseId: id) }
        return AddUsualExpenseIntent(tile.usual)
    }

    var body: some View {
        let amount = sunAmount(tile.usual.amount, code: code)
        let action = widgetText(tile.undoId == nil ? "widget_tile_add" : "widget_tile_undo")
        button(intent, UsualTileLabel(tile: tile, amount: amount, palette: palette, k: k))
            .buttonStyle(.plain)
            .accessibilityLabel(String(format: action, tile.usual.title, amount))
    }

    private func button(_ intent: some AppIntent, _ label: UsualTileLabel) -> Button<UsualTileLabel> {
        Button(intent: intent) { label }
    }
}

private struct UsualTileLabel: View {
    let tile: SmartSpendEntry.UsualTile
    let amount: String
    let palette: SunPalette
    let k: CGFloat

    private var isAdded: Bool { tile.undoId != nil }

    var body: some View {
        TileLabel(name: isAdded ? widgetText("widget_undo") : tile.usual.title, amount: amount, palette: palette, k: k) {
            TilePicture(icon: tile.icon, palette: palette, k: k)
                .opacity(palette.isPlain && isAdded ? 0 : 1)
            if isAdded {
                ZStack {
                    if !palette.isPlain { palette.sun }
                    Image(systemName: "checkmark").font(.system(size: 24 * k, weight: .bold)).foregroundStyle(.white)
                }
                .widgetAccentable()
                .transition(.opacity)
            }
        }
    }
}

private struct OtherTileButton: View {
    /// No usual expenses yet, so there is nothing for it to be "other" than.
    let isAlone: Bool
    let palette: SunPalette
    let k: CGFloat

    var body: some View {
        Button(intent: OpenAddExpenseIntent()) {
            TileLabel(name: widgetText(isAlone ? "widget_add_expense" : "widget_other"), amount: nil, palette: palette, k: k) {
                Image(systemName: "plus").font(.system(size: 24 * k, weight: .medium)).foregroundStyle(palette.tileInk)
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel(widgetText("widget_add_expense"))
    }
}

private struct TileLabel<Picture: View>: View {
    let name: String
    let amount: String?
    let palette: SunPalette
    let k: CGFloat
    @ViewBuilder let picture: Picture

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ZStack { picture }
                .frame(maxWidth: .infinity)
                .frame(height: 60 * k)
                .background(palette.tile)
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .padding(.bottom, 6 * k)
            Text(name)
                .font(.system(size: 14 * k))
                .minimumScaleFactor(0.75)
                .frame(height: 17 * k)
            if let amount {
                Text(amount)
                    .font(.system(size: 15 * k, weight: .semibold))
                    .monospacedDigit()
                    .minimumScaleFactor(0.5)
                    .frame(height: 17 * k)
            }
        }
        .lineLimit(1)
        .contentShape(Rectangle())
    }
}

/// The street picture for transport, food and shopping; the category's own symbol for the rest.
private struct TilePicture: View {
    let icon: String
    let palette: SunPalette
    let k: CGFloat

    var body: some View {
        switch icon {
        case "truck", "car", "car.fill":
            if palette.isPlain {
                // Tinted, the taxi would be one solid shape.
                symbol("car.fill")
            } else {
                taxi
            }
        case "shopping-cart", "cart", "cart.fill", "fork.knife":
            SunPerson(figure: .eater, scale: 1.08 * k, colors: palette.tilePeople).padding(.bottom, k)
        case "shopping-bag", "bag", "bag.fill", "building-storefront", "storefront", "storefront.fill":
            SunPerson(figure: .buyer, scale: 1.08 * k, colors: palette.tilePeople).padding(.bottom, k)
        default:
            symbol(symbolName(for: icon))
        }
    }

    private func symbol(_ name: String) -> some View {
        Image(systemName: name).font(.system(size: 24 * k, weight: .medium)).foregroundStyle(palette.tileInk)
    }

    private var taxi: some View {
        Canvas { context, size in
            context.translateBy(x: (size.width - 46 * 1.42 * k) / 2, y: size.height - 3 * k)
            context.scaleBy(x: 1.42 * k, y: 1.42 * k)
            context.draw(StreetArt.taxi)
        }
    }
}

// MARK: - Lock Screen

/// How much of today's money is left, as an open ring with the setting sun in it.
struct SunCircularView: View {
    let entry: SmartSpendEntry

    var body: some View {
        GeometryReader { proxy in
            let k = min(proxy.size.width, proxy.size.height) / 76
            ZStack {
                AccessoryWidgetBackground()
                if let share = entry.money.share {
                    ring(1, k: k).opacity(0.3)
                    if share > 0 { ring(share, k: k).modifier(Movement(duration: 0.9, value: share)).widgetAccentable() }
                }
                VStack(spacing: 1 * k) {
                    symbol(k: k)
                    Text((entry.money.isOver ? "-" : "") + shortAmount(entry.money.amount))
                        .font(.custom("Big Shoulders Display", fixedSize: 23 * k).weight(.heavy))
                        .monospacedDigit()
                        .lineLimit(1)
                        .minimumScaleFactor(0.6)
                        .frame(width: 48 * k, height: 23 * k)
                }
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(entry.money.text("widget_day"))
        .accessibilityValue(sunAmount(entry.money.amount, code: entry.currencyCode))
    }

    /// Three quarters of a circle, open at the bottom.
    private func ring(_ share: Double, k: CGFloat) -> some View {
        Circle()
            .trim(from: 0, to: 0.75 * share)
            .stroke(.white, style: StrokeStyle(lineWidth: 5 * k, lineCap: .round))
            .rotationEffect(.degrees(135))
            .frame(width: 62 * k, height: 62 * k)
    }

    @ViewBuilder private func symbol(k: CGFloat) -> some View {
        if entry.money.isOver {
            Image(systemName: "moon.fill").font(.system(size: 13 * k))
        } else if entry.money.share == nil {
            Image(systemName: "banknote.fill").font(.system(size: 15 * k))
        } else {
            VStack(spacing: 0) {
                UnevenRoundedRectangle(topLeadingRadius: 7 * k, topTrailingRadius: 7 * k).frame(width: 14 * k, height: 7 * k)
                Capsule().frame(width: 23 * k, height: 1.6 * k)
            }
            .foregroundStyle(.white)
        }
    }
}

struct SunRectangularView: View {
    let entry: SmartSpendEntry

    var body: some View {
        HStack(spacing: 10) {
            PersonView(figure: entry.money.person, colors: .plain, scale: 1.06, step: entry.week.todayCount % 2 == 1)
                .frame(width: 32)
            VStack(alignment: .leading, spacing: 0) {
                SunNumber(amount: entry.money.amount, code: entry.currencyCode, size: 27, label: entry.money.text("widget_day"))
                    .frame(height: 28)
                Text(entry.money.text("widget_lock"))
                    .font(.system(size: 14))
                    .lineLimit(1)
                    .minimumScaleFactor(0.6)
                    .accessibilityHidden(true)
                if let share = entry.money.share { bar(share).padding(.top, 5) }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }

    private func bar(_ share: Double) -> some View {
        GeometryReader { proxy in
            ZStack(alignment: .leading) {
                Capsule().fill(.white.opacity(0.3))
                Capsule().fill(.white)
                    .frame(width: share > 0 ? max(proxy.size.width * share, 5) : 0)
                    .modifier(Movement(duration: 0.9, value: share))
                    .widgetAccentable()
            }
        }
        .frame(height: 5)
        .accessibilityHidden(true)
    }
}

/// One line above the clock. iOS shows only a symbol and text here.
struct SunInlineView: View {
    let entry: SmartSpendEntry

    private var symbol: String {
        if entry.money.isOver { return "moon.fill" }
        return entry.money.share == nil ? "banknote.fill" : "sun.horizon.fill"
    }

    var body: some View {
        Label(
            String(format: entry.money.text("widget_inline"), sunAmount(entry.money.amount, code: entry.currencyCode)),
            systemImage: symbol
        )
    }
}
