import AppIntents
import SwiftUI
import WidgetKit

// The sun is the money left for today: high in the morning, below the ground when it is spent.
// Sizes are for a 170 pt high widget and scale with the real height; side margins stay 16.

private let margin: CGFloat = 16

/// The height a widget is drawn for, and where its ground is.
enum SunShape {
    case regular, large, billsMedium

    var height: CGFloat { self == .large ? 382 : 170 }
    var ground: CGFloat {
        switch self {
        case .regular: 98
        case .large: 132
        case .billsMedium: 84
        }
    }
}

private struct SunLayout {
    let size: CGSize
    var shape = SunShape.regular
    var k: CGFloat { size.height / shape.height }
    var ground: CGFloat { (shape.ground * k).rounded() }
}

// MARK: - Colors

private struct SunPalette {
    let sky, sun, ground, ink, soft, tile, button, buttonInk: Color
    /// iOS took the background away (tinted and clear Home Screen, StandBy).
    let isPlain: Bool

    init(_ scheme: ColorScheme, isPlain: Bool = false) {
        self.isPlain = isPlain
        let dark = scheme == .dark || isPlain
        sky = dark ? Self.hex(0x1C2358) : Self.hex(0xFFCDBC)
        sun = dark ? Self.hex(0xFF6242) : Self.hex(0xFF4030)
        ground = dark ? Self.hex(0x0A0F2C) : Self.hex(0x123E8C)
        ink = dark ? Self.hex(0xF1F3F8) : Self.hex(0x0C2454)
        soft = dark ? Self.hex(0xB9C2E0) : Self.hex(0xD3DEF6)
        // Tinting turns every solid color into the same one, so shapes behind others are faint.
        tile = isPlain ? .white.opacity(0.15) : sky
        button = isPlain ? .white.opacity(0.2) : .white
        buttonInk = isPlain ? .white : ground
    }

    private static func hex(_ value: Int) -> Color {
        Color(red: Double(value >> 16 & 255) / 255, green: Double(value >> 8 & 255) / 255, blue: Double(value & 255) / 255)
    }
}

/// Gives its content the colors for the current look of the widget.
private struct WithPalette<Content: View>: View {
    @ViewBuilder let content: (SunPalette) -> Content
    @Environment(\.colorScheme) private var scheme
    @Environment(\.widgetRenderingMode) private var mode
    @Environment(\.showsWidgetContainerBackground) private var showsBackground

    var body: some View {
        content(SunPalette(scheme, isPlain: mode != .fullColor || !showsBackground))
    }
}

struct SunBackground: View {
    var shape = SunShape.regular
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let palette = SunPalette(scheme)
        GeometryReader { proxy in
            VStack(spacing: 0) {
                palette.sky.frame(height: SunLayout(size: proxy.size, shape: shape).ground)
                palette.ground
            }
        }
    }
}

struct QuickAddBackground: View {
    @Environment(\.colorScheme) private var scheme

    var body: some View { SunPalette(scheme).ground }
}

// MARK: - What the day shows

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

    var person: SunFigure {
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
private struct Movement<Value: Equatable>: ViewModifier {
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
            .font(.system(size: size, weight: .semibold))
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

// MARK: - Drawing

private enum SunFigure {
    case walker, shopper, stander, eater, buyer

    var pose: StreetCast.Pose {
        // The swing is sin(phase) / 2: a full step when walking, legs almost together when standing.
        let standing = Double.pi - asin(0.32)
        switch self {
        case .walker: return .init(walk: true, ph: .pi / 2)
        case .shopper: return .init(walk: true, ph: .pi / 2, bags: true)
        case .stander: return .init(walk: true, ph: standing)
        case .eater: return .init(walk: true, ph: standing, eat: true)
        case .buyer: return .init(walk: true, ph: standing, bags: true)
        }
    }
}

/// A person whose feet touch the bottom of the view, `x` points from its left edge.
private struct SunPerson: View {
    let figure: SunFigure
    /// nil: in the middle.
    var x: CGFloat?
    let scale: CGFloat
    let color: Color

    var body: some View {
        Canvas { context, size in
            var pose = figure.pose
            pose.scale = scale
            // The legs end in a round cap, 1.3 below the feet.
            StreetCast.person(context, x ?? size.width / 2, size.height - 1.3 * scale, pose, color: color, reduce: false)
        }
        .accessibilityHidden(true)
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
            StreetCast.lamp(context, color: color, light: Color(red: 1, green: 184 / 255, blue: 77 / 255))
        }
        .accessibilityHidden(true)
    }
}

/// A sun that goes down behind the bottom edge of its frame.
private struct SettingSun: View {
    let share: Double
    let radius: CGFloat
    /// Space above the highest sun.
    let top: CGFloat
    let color: Color

    var body: some View {
        GeometryReader { proxy in
            let y = top + (1 - min(max(share, 0), 1)) * (proxy.size.height - top)
            Circle()
                .fill(color)
                .frame(width: radius * 2, height: radius * 2)
                .offset(y: y)
                .modifier(Movement(duration: 0.9, value: y))
                .widgetAccentable()
        }
        .frame(width: radius * 2)
        .clipped()
        .accessibilityHidden(true)
    }
}

/// The sky: the sun, the lamp when the money is gone, and the people on the ground line.
private struct SunScene<People: View>: View {
    let money: DayMoney
    let palette: SunPalette
    let k: CGFloat
    let radius: CGFloat
    /// From the right edge to the lamp post.
    let lampInset: CGFloat
    var lampScale: CGFloat = 1.9
    @ViewBuilder let people: People

    var body: some View {
        GeometryReader { proxy in
            ZStack(alignment: .trailing) {
                if let share = money.share {
                    SettingSun(share: share, radius: radius * k, top: 12 * k, color: palette.sun)
                        .padding(.trailing, margin)
                        .transition(.opacity)
                }
                if money.isOver {
                    SunLamp(x: proxy.size.width - lampInset * k, scale: lampScale * k, color: palette.ink)
                        .transition(.opacity)
                }
                people
            }
            .frame(width: proxy.size.width, height: proxy.size.height)
            .clipped()
            .groundLine(palette)
        }
    }
}

private extension View {
    /// Without the two background colors the ground is only a line.
    func groundLine(_ palette: SunPalette) -> some View {
        overlay(alignment: .bottom) {
            if palette.isPlain { Rectangle().fill(.white.opacity(0.4)).frame(height: 1) }
        }
    }
}

// MARK: - Home Screen: today

struct SunSmallView: View {
    let entry: SmartSpendEntry

    var body: some View {
        WithPalette { palette in
            GeometryReader { proxy in
                let layout = SunLayout(size: proxy.size), k = layout.k
                VStack(alignment: .leading, spacing: 0) {
                    SunScene(money: entry.money, palette: palette, k: k, radius: 28, lampInset: 54) {
                        SunPerson(figure: entry.money.person, x: margin + 12 * k, scale: 1.9 * k, color: palette.ink)
                            .id(entry.money.person)
                            .transition(.opacity)
                    }
                    .frame(height: layout.ground)

                    VStack(alignment: .leading, spacing: 0) {
                        SunLabel(text: entry.money.text("widget_day"), color: palette.soft, k: k)
                            .accessibilityHidden(true)
                        SunNumber(amount: entry.money.amount, code: entry.currencyCode, size: 28 * k, label: entry.money.text("widget_day"))
                            .foregroundStyle(.white)
                    }
                    .padding(.top, 10 * k)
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
        WithPalette { palette in
            GeometryReader { proxy in
                let layout = SunLayout(size: proxy.size), k = layout.k
                VStack(alignment: .leading, spacing: 0) {
                    SunScene(money: entry.money, palette: palette, k: k, radius: 30, lampInset: 56) {
                        SunPerson(figure: .walker, x: margin + 12 * k, scale: 1.9 * k, color: palette.ink)
                        SunPerson(figure: .shopper, x: margin + 60 * k, scale: 1.9 * k, color: palette.ink)
                    }
                    .frame(height: layout.ground)

                    HStack(spacing: 8) {
                        values(palette, k: k, width: proxy.size.width - 2 * margin - 44 - 8)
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
                    .padding(.horizontal, margin)
                    .frame(maxHeight: .infinity)
                }
            }
        }
    }

    /// Two columns with labels on one line and numbers on one baseline, even when one shrinks.
    private func values(_ palette: SunPalette, k: CGFloat, width: CGFloat) -> some View {
        let first = hasPlan ? width * 0.53 : width
        return VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 8) {
                SunLabel(text: entry.money.text("widget_day"), color: palette.soft, k: k)
                    .frame(width: first, alignment: .leading)
                if hasPlan {
                    SunLabel(text: widgetText("widget_day_spent"), color: palette.soft, k: k)
                }
            }
            .accessibilityHidden(true)
            HStack(alignment: .lastTextBaseline, spacing: 8) {
                SunNumber(amount: entry.money.amount, code: entry.currencyCode, size: 28 * k, label: entry.money.text("widget_day"))
                    .frame(width: first, alignment: .leading)
                if hasPlan {
                    SunNumber(amount: entry.money.spent, code: entry.currencyCode, size: 28 * k, label: widgetText("widget_day_spent"))
                }
            }
            .foregroundStyle(.white)
        }
        .frame(width: width, alignment: .leading)
    }
}

// MARK: - Home Screen: large

struct SunLargeView: View {
    let entry: SmartSpendEntry

    var body: some View {
        WithPalette { palette in
            GeometryReader { proxy in
                let layout = SunLayout(size: proxy.size, shape: .large), k = layout.k
                VStack(alignment: .leading, spacing: 0) {
                    SunScene(money: entry.money, palette: palette, k: k, radius: 38, lampInset: 65, lampScale: 2.2) {
                        SunPerson(figure: .walker, x: margin + 14 * k, scale: 2.2 * k, color: palette.ink)
                        SunPerson(figure: .shopper, x: margin + 70 * k, scale: 2.2 * k, color: palette.ink)
                    }
                    .frame(height: layout.ground)

                    VStack(alignment: .leading, spacing: 0) {
                        SunLabel(text: entry.money.text("widget_day"), color: palette.soft, k: k)
                            .accessibilityHidden(true)
                        SunNumber(amount: entry.money.amount, code: entry.currencyCode, size: 36 * k, label: entry.money.text("widget_day"))
                            .frame(height: 40 * k)
                        UsualTiles(entry: entry, palette: palette, k: k)
                            .padding(.top, 20 * k)
                        Spacer(minLength: 0)
                        lastLine(palette, k: k)
                    }
                    .padding(.top, 14 * k)
                    .padding(.bottom, 16 * k)
                    .padding(.horizontal, margin)
                    .foregroundStyle(.white)
                }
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

private struct SunCyclist: View {
    let k: CGFloat
    let color: Color

    var body: some View {
        Canvas { context, size in
            // The wheels are 0.5 thicker than their circle.
            context.translateBy(x: margin + 22 * k, y: size.height - 0.95 * k)
            context.scaleBy(x: 1.9 * k, y: 1.9 * k)
            StreetCast.cyclist(context, color: color)
        }
        .accessibilityHidden(true)
    }
}

/// A street sign with the day of the month, 34 wide and 58 tall.
private struct DaySign: View {
    let day: Date
    let palette: SunPalette
    let k: CGFloat

    var body: some View {
        Canvas { context, _ in
            context.scaleBy(x: k, y: k)
            var post = Path()
            post.move(to: CGPoint(x: 17, y: 29))
            post.addLine(to: CGPoint(x: 17, y: 58))
            context.stroke(post, with: .color(palette.ink), lineWidth: 2.4)
            context.drawLayer { sign in
                sign.fill(Path(roundedRect: CGRect(x: 0, y: 0, width: 34, height: 30), cornerRadius: 6), with: .color(palette.ink))
                // Tinting makes both colors the same, so there the number is a hole in the sign.
                if palette.isPlain { sign.blendMode = .destinationOut }
                let number = Text(String(Calendar.current.component(.day, from: day)))
                    .font(.system(size: 19, weight: .semibold))
                    .foregroundStyle(palette.isPlain ? .white : palette.sky)
                sign.draw(number, at: CGPoint(x: 17, y: 15))
            }
        }
        .frame(width: 34 * k, height: 58 * k)
        .accessibilityHidden(true)
    }
}

struct BillsSmallView: View {
    let entry: SmartSpendEntry

    var body: some View {
        WithPalette { palette in
            GeometryReader { proxy in
                let layout = SunLayout(size: proxy.size), k = layout.k
                let bill = entry.bills.next.first
                VStack(alignment: .leading, spacing: 0) {
                    ZStack(alignment: .bottomTrailing) {
                        SunCyclist(k: k, color: palette.ink)
                        if let bill { DaySign(day: bill.day, palette: palette, k: k).padding(.trailing, margin) }
                    }
                    .frame(height: layout.ground)
                    .groundLine(palette)

                    VStack(alignment: .leading, spacing: 0) {
                        if let bill {
                            BillName(bill: bill, now: entry.date, color: palette.soft, k: k, hasSign: true).accessibilityHidden(true)
                            SunNumber(amount: bill.amount, code: entry.currencyCode, size: 28 * k,
                                      label: bill.title + ", " + dayText(bill.day, from: entry.date))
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
                let column = (proxy.size.width - 2 * margin - 2 * 8) / 3
                let bills = Array(entry.bills.next.prefix(2).enumerated())
                VStack(alignment: .leading, spacing: 0) {
                    ZStack(alignment: .bottomLeading) {
                        SunCyclist(k: k, color: palette.ink)
                        ForEach(bills, id: \.offset) { index, bill in
                            DaySign(day: bill.day, palette: palette, k: k)
                                .padding(.leading, margin + CGFloat(index + 1) * (column + 8))
                        }
                    }
                    .frame(height: layout.ground)
                    .groundLine(palette)

                    HStack(alignment: .top, spacing: 8) {
                        if bills.isEmpty {
                            NoBills(k: k)
                        } else {
                            self.column(widgetText("widget_bills_total"), entry.bills.total, day: nil, palette, k: k)
                                .frame(width: column, alignment: .leading)
                            ForEach(bills, id: \.offset) { _, bill in
                                self.column(bill.title, bill.amount, day: dayText(bill.day, from: entry.date), palette, k: k)
                                    .frame(width: column, alignment: .leading)
                            }
                        }
                    }
                    .padding(.top, 10 * k)
                    .padding(.horizontal, margin)
                }
            }
        }
    }

    private func column(_ name: String, _ amount: Double, day: String?, _ palette: SunPalette, k: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(name)
                .font(.system(size: 14 * k))
                .foregroundStyle(palette.soft)
                .lineLimit(1)
                .minimumScaleFactor(0.85)
                .frame(height: 18 * k)
                .accessibilityHidden(true)
            SunNumber(amount: amount, code: entry.currencyCode, size: 20 * k, label: [name, day].compactMap { $0 }.joined(separator: ", "))
                .foregroundStyle(.white)
                .frame(height: 24 * k)
            if let day { SunLabel(text: day, color: palette.soft, k: k).accessibilityHidden(true) }
        }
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
        WithPalette { palette in
            GeometryReader { proxy in
                let k = SunLayout(size: proxy.size).k
                VStack(spacing: 0) {
                    HStack(alignment: .lastTextBaseline, spacing: 8) {
                        SunLabel(text: entry.money.text("widget_day"), color: palette.soft, k: k)
                            .accessibilityHidden(true)
                        Spacer(minLength: 0)
                        SunNumber(amount: entry.money.amount, code: entry.currencyCode, size: 20 * k, label: entry.money.text("widget_day"))
                            .layoutPriority(1)
                    }
                    .frame(height: 24 * k)
                    .padding(.top, 15 * k)
                    .padding(.bottom, 11 * k)

                    UsualTiles(entry: entry, palette: palette, k: k)
                }
                .padding(.horizontal, margin)
                .foregroundStyle(.white)
            }
        }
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
                Image(systemName: "plus").font(.system(size: 24 * k, weight: .medium)).foregroundStyle(palette.ink)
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
                .frame(height: 62 * k)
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
            SunPerson(figure: .eater, scale: 1.8 * k, color: palette.ink)
        case "shopping-bag", "bag", "bag.fill", "building-storefront", "storefront", "storefront.fill":
            SunPerson(figure: .buyer, scale: 1.8 * k, color: palette.ink)
        default:
            symbol(symbolName(for: icon))
        }
    }

    private func symbol(_ name: String) -> some View {
        Image(systemName: name).font(.system(size: 24 * k, weight: .medium)).foregroundStyle(palette.ink)
    }

    private var taxi: some View {
        Canvas { context, size in
            context.translateBy(x: (size.width - 46 * 1.5 * k) / 2, y: size.height - k)
            context.scaleBy(x: 1.5 * k, y: 1.5 * k)
            StreetCast.taxi(context, 0, 0, wheel: Color(red: 16 / 255, green: 24 / 255, blue: 51 / 255), rims: true, beam: false)
        }
    }
}

// MARK: - Lock Screen

/// The sun over a ground line. Without a plan there is no sun, so a banknote stands there.
private struct SunGlyph: View {
    let share: Double?

    var body: some View {
        if let share {
            VStack(spacing: 0) {
                SettingSun(share: share, radius: 11, top: 0, color: .white)
                    .frame(height: 24)
                Capsule().fill(.white).frame(width: 40, height: 2)
            }
        } else {
            Image(systemName: "banknote.fill").font(.system(size: 18)).frame(height: 26)
        }
    }
}

struct SunCircularView: View {
    let entry: SmartSpendEntry

    var body: some View {
        ZStack {
            AccessoryWidgetBackground()
            VStack(spacing: 3) {
                SunGlyph(share: entry.money.share)
                Text((entry.money.isOver ? "-" : "") + shortAmount(entry.money.amount))
                    .font(.system(size: 16, weight: .semibold))
                    .monospacedDigit()
                    .lineLimit(1)
                    .minimumScaleFactor(0.6)
                    .padding(.horizontal, 10)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(entry.money.text("widget_day"))
        .accessibilityValue(sunAmount(entry.money.amount, code: entry.currencyCode))
    }
}

struct SunRectangularView: View {
    let entry: SmartSpendEntry

    var body: some View {
        HStack(spacing: 12) {
            SunPerson(figure: .walker, scale: 1.95, color: .white)
                .frame(width: 28, height: 54)
            VStack(alignment: .leading, spacing: 0) {
                SunNumber(amount: entry.money.amount, code: entry.currencyCode, size: 20, label: entry.money.text("widget_day"))
                Text(entry.money.text("widget_lock"))
                    .font(.system(size: 15))
                    .lineLimit(1)
                    .minimumScaleFactor(0.6)
                    .accessibilityHidden(true)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
}

/// One line above the clock. iOS shows only a symbol and text here.
struct SunInlineView: View {
    let entry: SmartSpendEntry

    private var symbol: String {
        if entry.money.isOver { return "sunset.fill" }
        return entry.money.share == nil ? "banknote.fill" : "sun.horizon.fill"
    }

    var body: some View {
        Label(
            String(format: entry.money.text("widget_inline"), sunAmount(entry.money.amount, code: entry.currencyCode)),
            systemImage: symbol
        )
    }
}
