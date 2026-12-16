import SwiftUI

// Spending pace, the weekday bars of Your week, and Last 6 months. One warm color (`NightTheme.lit`)
// means "now" or "the answer" in all three.

/// "1.7M so'm more": a display-font amount with a smaller unit and a short word after it.
struct CardAnswer: View {
    let amount: String
    var tail = ""
    var tailColor: Color = .primary

    var body: some View {
        let parts = DisplayAmount.split(amount)
        HStack(alignment: .firstTextBaseline, spacing: 3) {
            Text(parts.number)
                .font(NightTheme.display(22, weight: .heavy, relativeTo: .title2))
                .monospacedDigit()
            if let unit = parts.unit {
                Text(unit)
                    .font(NightTheme.display(15, weight: .semibold, relativeTo: .title2))
                    .foregroundStyle(NightTheme.secondaryLabel)
            }
            if !tail.isEmpty {
                Text(tail)
                    .font(NightTheme.display(22, weight: .heavy, relativeTo: .title2))
                    .foregroundStyle(tailColor)
                    .padding(.leading, 3)
            }
        }
        .lineLimit(1)
        .minimumScaleFactor(0.6)
    }
}

/// This month against the same days of last month, week by week, and the categories that moved it.
struct PaceCard: View {
    let overview: DashboardOverview
    let monthName: String
    let previousMonthName: String
    /// "16 November", the same day of last month.
    let sameDay: String
    let money: (Double) -> String
    /// `money` without the unit.
    let number: (Double) -> String
    let categoryName: (UUID) -> String

    private var hasPrevious: Bool { !overview.previousMonthCumulative.isEmpty }
    private var difference: Double { overview.monthTotal - overview.previousMonthToDateTotal }

    var body: some View {
        let changes = hasPrevious ? overview.biggestChanges() : []
        VStack(alignment: .leading, spacing: 0) {
            VStack(alignment: .leading, spacing: 2) {
                if hasPrevious {
                    let less = difference <= 0
                    CardAnswer(amount: money(abs(difference)),
                               tail: (less ? "dash_pace_less" : "dash_pace_more").localized,
                               tailColor: less ? NightTheme.statusGreen : NightTheme.statusRed)
                    Text(String(format: "dash_pace_than_format".localized, sameDay, money(overview.previousMonthToDateTotal)))
                        .font(.footnote)
                        .foregroundStyle(NightTheme.secondaryLabel)
                        .fixedSize(horizontal: false, vertical: true)
                } else {
                    CardAnswer(amount: money(overview.monthTotal))
                    Text("dash_so_far".localized)
                        .font(.footnote)
                        .foregroundStyle(NightTheme.secondaryLabel)
                }
            }
            .accessibilityElement(children: .combine)

            weeks
                .padding(.top, 12)

            if hasPrevious {
                HStack(spacing: 14) {
                    key(monthName, color: NightTheme.accent)
                    key(previousMonthName, color: NightTheme.quietBar)
                }
                .padding(.top, 10)
                .accessibilityHidden(true)
            }

            if !changes.isEmpty {
                Rectangle().fill(NightTheme.hair).frame(height: 1)
                    .padding(.top, 14)
                HStack(alignment: .top, spacing: 12) {
                    ForEach(Array(changes.enumerated()), id: \.element.categoryID) { index, change in
                        if index > 0 { Spacer(minLength: 0) }
                        VStack(alignment: .leading, spacing: 2) {
                            Text(categoryName(change.categoryID))
                                .font(.footnote)
                                .foregroundStyle(NightTheme.secondaryLabel)
                            Text((change.amount > 0 ? "+" : "\u{2212}") + number(abs(change.amount)))
                                .font(NightTheme.display(17, weight: .semibold, relativeTo: .headline))
                                .monospacedDigit()
                                .foregroundStyle(change.amount > 0 ? NightTheme.statusRed : NightTheme.statusGreen)
                        }
                        .lineLimit(1)
                        .minimumScaleFactor(0.8)
                        .accessibilityElement(children: .combine)
                    }
                }
                .padding(.top, 12)
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .nightGroup()
    }

    private var weeks: some View {
        let weeks = overview.paceWeeks
        let top = max(weeks.flatMap { [$0.current, $0.previous] }.max() ?? 0, 1)
        return HStack(alignment: .bottom, spacing: 14) {
            ForEach(weeks) { week in
                VStack(spacing: 0) {
                    HStack(alignment: .bottom, spacing: 3) {
                        if !week.isFuture {
                            column(week.current, top: top, color: week.isNow ? NightTheme.lit : NightTheme.accent, labelled: true)
                        }
                        if hasPrevious {
                            column(week.previous, top: top, color: NightTheme.quietBar, labelled: week.isFuture)
                        }
                    }
                    .frame(height: 110, alignment: .bottom)
                    .frame(maxWidth: .infinity)
                    Rectangle().fill(NightTheme.hair).frame(height: 1)
                    Text(label(week))
                        .font(.caption2.weight(week.isNow ? .semibold : .regular))
                        .foregroundStyle(week.isNow ? AnyShapeStyle(.primary) : AnyShapeStyle(NightTheme.secondaryLabel))
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                        .padding(.top, 6)
                }
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(label(week))
                .accessibilityValue(speech(week))
            }
        }
        // the plot has a fixed height; VoiceOver and the lines around it carry the numbers at larger sizes
        .dynamicTypeSize(...DynamicTypeSize.xLarge)
    }

    private func label(_ week: DashboardOverview.PaceWeek) -> String {
        guard week.isNow else { return "\(week.from)–\(week.to)" }
        let days = week.from == overview.daysElapsed ? "\(week.from)" : "\(week.from)–\(overview.daysElapsed)"
        return String(format: "dash_pace_now_format".localized, days)
    }

    private func speech(_ week: DashboardOverview.PaceWeek) -> String {
        var parts: [String] = []
        if !week.isFuture { parts.append("\(monthName) \(money(week.current))") }
        if hasPrevious { parts.append("\(previousMonthName) \(money(week.previous))") }
        return parts.joined(separator: ", ")
    }

    private func column(_ value: Double, top: Double, color: Color, labelled: Bool) -> some View {
        VStack(spacing: 3) {
            if labelled {
                Text(number(value))
                    .font(.footnote.weight(.semibold))
                    .monospacedDigit()
                    .fixedSize()
                    // wider than its bar is fine, the bar keeps the column's width
                    .frame(width: 0)
            }
            UnevenRoundedRectangle(topLeadingRadius: 5, topTrailingRadius: 5, style: .continuous)
                .fill(color)
                .frame(height: value > 0 ? max(value / top * 88, 4) : 0)
        }
        .frame(maxWidth: .infinity)
    }

    private func key(_ title: String, color: Color) -> some View {
        HStack(spacing: 6) {
            RoundedRectangle(cornerRadius: 3).fill(color).frame(width: 10, height: 10)
            Text(title).font(.footnote).foregroundStyle(NightTheme.secondaryLabel)
        }
    }
}

/// Seven small bars beside a weekly highlight; the days it talks about are lit.
struct WeekdayBars: View {
    let bars: [DashboardOverview.WeekdaySpend]
    let lit: Set<Int>
    let symbols: [String]

    var body: some View {
        let top = max(bars.map(\.average).max() ?? 0, 1)
        HStack(alignment: .bottom, spacing: 4) {
            ForEach(bars) { bar in
                let on = lit.contains(bar.weekday)
                VStack(spacing: 2) {
                    RoundedRectangle(cornerRadius: 3, style: .continuous)
                        .fill(on ? NightTheme.lit : NightTheme.quietBar)
                        .frame(width: 11, height: max(bar.average / top * 32, 3))
                    Text(symbols[bar.weekday - 1])
                        .font(.system(size: 10, weight: on ? .bold : .regular))
                        .foregroundStyle(on ? AnyShapeStyle(.primary) : AnyShapeStyle(NightTheme.secondaryLabel))
                        .fixedSize()
                        .frame(width: 11, height: 12)
                }
            }
        }
        .frame(height: 46, alignment: .bottom)
        .accessibilityHidden(true)
    }
}

/// The last months as a street: every month is a building on one scale, lit floors are money spent,
/// dark floors are still to come at the current pace.
struct MonthStreet: View {
    struct Month: Identifiable {
        let id: Date
        let name: String
        let amount: Double
    }

    let months: [Month]
    /// Month-end total at the current pace; nil when there is nothing to forecast.
    let forecast: Double?
    let average: Double
    let number: (Double) -> String
    /// Windows light up from the ground when this turns true.
    let on: Bool

    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private static let plot: CGFloat = 118, names: CGFloat = 22, labels: CGFloat = 24
    private static let gutter: CGFloat = 62, gap: CGFloat = 12

    private var now: Double { months.last?.amount ?? 0 }
    private var scale: Double { max(months.map(\.amount).max() ?? 0, forecast ?? 0, average, 1) }
    private func height(_ value: Double) -> CGFloat { value > 0 ? max(value / scale * Self.plot, 5).rounded() : 2 }

    var body: some View {
        GeometryReader { proxy in
            let count = CGFloat(max(months.count, 1))
            let street = proxy.size.width - 16 - Self.gutter
            let width = min(64, ((street - Self.gap * (count - 1)) / count).rounded(.down))
            ZStack(alignment: .bottomLeading) {
                Rectangle().fill(NightTheme.hair).frame(height: 1)
                    .padding(.bottom, Self.names - 1)
                if average > 0 {
                    averageLine(width: width)
                        .stroke(NightTheme.secondaryLabel.opacity(0.55), style: StrokeStyle(lineWidth: 1.5, dash: [3, 3]))
                        .frame(width: street, height: 1.5)
                        .offset(x: 16, y: -(Self.names + height(average)))
                }
                HStack(alignment: .bottom, spacing: Self.gap) {
                    ForEach(Array(months.enumerated()), id: \.element.id) { index, month in
                        building(month, isNow: index == months.count - 1, width: width, index: index)
                    }
                }
                .padding(.leading, 16)
                marks(x: 16 + street + 8)
            }
            .frame(width: proxy.size.width, height: proxy.size.height, alignment: .bottomLeading)
        }
        .frame(height: Self.plot + Self.names + Self.labels)
        .dynamicTypeSize(...DynamicTypeSize.large)
    }

    /// The usual month across the street, with a gap where it would cross an amount.
    private func averageLine(width: CGFloat) -> DashLine {
        let y = height(average)
        let gaps = months.enumerated().compactMap { index, month -> ClosedRange<CGFloat>? in
            let top = height(index == months.count - 1 ? forecast ?? month.amount : month.amount)
            guard y > top + 1, y < top + 24 else { return nil }
            let x = CGFloat(index) * (width + Self.gap), room = max(0, (40 - width) / 2)
            return (x - room)...(x + width + room)
        }
        return DashLine(gaps: gaps)
    }

    private func building(_ month: Month, isNow: Bool, width: CGFloat, index: Int) -> some View {
        let total = isNow ? forecast ?? month.amount : month.amount
        let full = height(total), lit = height(month.amount)
        let style: AnyShapeStyle = isNow ? AnyShapeStyle(.primary) : AnyShapeStyle(NightTheme.secondaryLabel)
        return VStack(spacing: 0) {
            Text(number(total))
                .font(.footnote.weight(.semibold))
                .monospacedDigit()
                .foregroundStyle(style)
                .fixedSize()
                .padding(.bottom, 5)
            ZStack(alignment: .bottom) {
                Rectangle().fill(isNow ? palette.now : palette.wall)
                floors(width: width, total: full, spent: lit, lit: false)
                floors(width: width, total: full, spent: lit, lit: true)
                    .foregroundStyle(isNow ? NightTheme.window : palette.lit)
                    .mask(alignment: .bottom) { Rectangle().frame(height: on ? full : 0) }
                    .animation(reduceMotion ? nil : .easeOut(duration: 0.9).delay(0.1 + Double(index) * 0.08), value: on)
            }
            .frame(width: width, height: full)
            .overlay(alignment: .top) {
                RoundedRectangle(cornerRadius: 1).fill(palette.roof).frame(width: width + 4, height: 3).offset(y: -2)
            }
            Text(month.name)
                .font(.caption2)
                .foregroundStyle(style)
                .lineLimit(1)
                .minimumScaleFactor(0.7)
                .frame(width: width + 6, height: Self.names, alignment: .bottom)
        }
        .frame(width: width)
    }

    /// One layer of windows: the lit ones up to `spent`, or the dark ones above it.
    private func floors(width: CGFloat, total: CGFloat, spent: CGFloat, lit: Bool) -> some View {
        let dark = palette.dark
        return Canvas { ctx, size in
            let columns = Int((width - 6) / 10)
            guard columns > 0 else { return }
            let x0 = (width - (CGFloat(columns) * 10 - 4)) / 2
            var windows = Path(), unlit = Path()
            var y = size.height - 12
            while y >= 5 {
                let isLit = size.height - y - 3.5 <= spent
                for column in 0..<columns {
                    let pane = CGRect(x: x0 + CGFloat(column) * 10, y: y, width: 6, height: 7)
                    // a spent floor stays dark under its light until the light comes on
                    if isLit { windows.addRoundedRect(in: pane, cornerSize: CGSize(width: 1, height: 1)) }
                    unlit.addRoundedRect(in: pane, cornerSize: CGSize(width: 1, height: 1))
                }
                y -= 11
            }
            if lit { ctx.fill(windows, with: .foreground) } else { ctx.fill(unlit, with: .color(dark)) }
        }
        .frame(width: width, height: total)
    }

    /// "so far" and "usual" beside the street, moved apart when their heights are close.
    @ViewBuilder private func marks(x: CGFloat) -> some View {
        let spent = height(now), usual = height(average)
        let close = forecast != nil && average > 0 && abs(spent - usual) < 26
        if average > 0 {
            mark("dash_month_usual".localized, number(average), color: NightTheme.secondaryLabel, bold: false)
                .offset(x: x, y: -(Self.names + usual) + min(close ? (spent >= usual ? 26 : 0) : 13, usual - 2))
        }
        if forecast != nil {
            mark("dash_month_so_far".localized, number(now), color: NightTheme.litText, bold: true)
                .offset(x: x, y: -(Self.names + spent) + min(close ? (spent >= usual ? 0 : 26) : 13, spent - 2))
        }
    }

    private func mark(_ title: String, _ value: String, color: Color, bold: Bool) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(title)
            Text(value).monospacedDigit()
        }
        .font(.caption2.weight(bold ? .bold : .regular))
        .foregroundStyle(color)
        .lineLimit(1)
        .minimumScaleFactor(0.75)
        .frame(width: Self.gutter - 12, height: 26, alignment: .leading)
    }

    private struct Palette { let wall, now, roof, lit, dark: Color }

    private var palette: Palette {
        func rgb(_ hex: UInt32, _ alpha: Double = 1) -> Color {
            Color(red: Double(hex >> 16 & 0xFF) / 255, green: Double(hex >> 8 & 0xFF) / 255, blue: Double(hex & 0xFF) / 255, opacity: alpha)
        }
        return colorScheme == .dark
            ? Palette(wall: rgb(0x1B2853), now: rgb(0x24346B), roof: rgb(0xC4D2F5, 0.34), lit: rgb(0xFFC878, 0.5), dark: rgb(0x05070D, 0.42))
            : Palette(wall: rgb(0x8E84A8), now: rgb(0x3A3352), roof: rgb(0x3A3352, 0.55), lit: rgb(0xFFF0D6, 0.85), dark: .white.opacity(0.13))
    }

    private struct DashLine: Shape {
        let gaps: [ClosedRange<CGFloat>]

        func path(in rect: CGRect) -> Path {
            var path = Path(), x = rect.minX
            func line(to end: CGFloat) {
                guard end - x > 2 else { return }
                path.move(to: CGPoint(x: x, y: rect.midY))
                path.addLine(to: CGPoint(x: end, y: rect.midY))
            }
            for gap in gaps {
                line(to: gap.lowerBound)
                x = max(x, gap.upperBound)
            }
            line(to: rect.maxX)
            return path
        }
    }
}

// MARK: - Data for the cards

extension DashboardOverview {
    /// Days 1-7, 8-14, 15-21 and 22 to the end of the month beside the same days of last month.
    struct PaceWeek: Identifiable, Equatable {
        let from: Int
        let to: Int
        let isNow: Bool
        let isFuture: Bool
        let current: Double
        let previous: Double
        var id: Int { from }
    }

    var paceWeeks: [PaceWeek] {
        func total(_ points: [DayPoint], through day: Int) -> Double {
            guard day >= 1, !points.isEmpty else { return 0 }
            return points[min(day, points.count) - 1].amount
        }
        return [(1, 7), (8, 14), (15, 21), (22, daysInMonth)].map { from, to in
            let isNow = (from...to).contains(daysElapsed), isFuture = from > daysElapsed
            // the running week is compared with the same days only, so the weeks add up to the headline
            let previousEnd = isNow ? daysElapsed : to == daysInMonth ? max(previousMonthCumulative.count, to) : to
            return PaceWeek(
                from: from, to: to, isNow: isNow, isFuture: isFuture,
                current: isFuture ? 0 : total(monthCumulative, through: to) - total(monthCumulative, through: from - 1),
                previous: total(previousMonthCumulative, through: previousEnd) - total(previousMonthCumulative, through: from - 1)
            )
        }
    }

    /// The categories that moved this month most against the same days of last month, biggest first.
    /// Changes under 2% of the month are left out.
    func biggestChanges(limit: Int = 3) -> [CategorySpend] {
        let floor = max(monthTotal, previousMonthToDateTotal) * 0.02
        return Set(categoryTotals.keys).union(previousToDateCategoryTotals.keys)
            .map { CategorySpend(categoryID: $0, amount: categoryTotals[$0, default: 0] - previousToDateCategoryTotals[$0, default: 0]) }
            .filter { $0.amount != 0 && abs($0.amount) >= floor }
            .sorted { abs($0.amount) != abs($1.amount) ? abs($0.amount) > abs($1.amount) : $0.categoryID.uuidString < $1.categoryID.uuidString }
            .prefix(limit)
            .map { $0 }
    }
}
