import Foundation

/// What was spent on each of the last 7 days, today last. The widget draws them as buildings.
struct SpendingWeek: Equatable {
    struct Day: Equatable {
        let date: Date
        let spent: Double
    }

    let days: [Day]
    /// How many expenses today has. The people on the widget take a step when it changes.
    let todayCount: Int

    /// `withBills` false leaves out charges of recurring bills, so today agrees with `DayMoney.spent`.
    init(endingOn date: Date, expenses: [Expense], withBills: Bool, calendar: Calendar = .current) {
        let today = calendar.startOfDay(for: date)
        let starts = (0...7).map { calendar.date(byAdding: .day, value: $0 - 6, to: today) ?? today }
        var totals = [Double](repeating: 0, count: 7)
        var count = 0
        for expense in expenses where expense.date >= starts[0] && expense.date < starts[7] {
            guard withBills || !expense.id.isBillCharge,
                  let day = starts.lastIndex(where: { $0 <= expense.date }) else { continue }
            totals[day] += expense.amount
            if day == 6 { count += 1 }
        }
        days = zip(starts, totals).map(Day.init)
        todayCount = count
    }

    var today: Double { days.last?.spent ?? 0 }

    /// Height of each building, 1 for the day with the most spending.
    var shares: [Double] {
        let most = days.map(\.spent).max() ?? 0
        return days.map { most > 0 ? max($0.spent, 0) / most : 0 }
    }
}
