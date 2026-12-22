import Foundation

/// The money for one day, as the sun widget shows it.
/// Plan = (income - spent before today - bills of this month) / days left, today included.
struct DayMoney: Equatable {
    enum State: Equatable {
        /// Money left for today; `share` is 1 with nothing spent and 0 with nothing left.
        case left(Double, share: Double)
        case overToday(Double)
        /// The month's money was already gone before today.
        case overMonth(Double)
        case noIncome
    }

    let state: State
    /// Spent today. A bill due today is left out when there is a plan, because the plan already pays for it.
    let spent: Double

    init(
        on date: Date,
        income: Double,
        expenses: [Expense],
        bills: [RecurringExpense],
        calendar: Calendar = .current
    ) {
        let month = BudgetPeriodCalculator.monthInterval(containing: date, calendar: calendar)
        let today = calendar.startOfDay(for: date)
        let tomorrow = calendar.date(byAdding: .day, value: 1, to: today) ?? month.end
        let ofMonth = BudgetPeriodCalculator.expenses(expenses, in: month)
        let ofToday = ofMonth.filter { $0.date >= today && $0.date < tomorrow }

        guard income > 0 else {
            state = .noIncome
            spent = ofToday.reduce(0) { $0 + $1.amount }
            return
        }

        let spentToday = ofToday.filter { !$0.id.isBillCharge }.reduce(0) { $0 + $1.amount }
        // Everything else of this month: earlier days, today's recorded bills, and expenses
        // already entered for a later day.
        let reserved = ofMonth.reduce(0) { $0 + $1.amount } - spentToday
        // From the 1st, not from today: a bill the app has not recorded yet still costs money.
        let unpaid = BudgetPeriodCalculator.projectedRecurringTotal(
            recurringExpenses: bills, in: month, calendar: calendar)
        let days = max(calendar.dateComponents([.day], from: today, to: month.end).day ?? 1, 1)
        let pool = Self.settled(income - reserved - unpaid)
        let plan = max(pool, 0) / Double(days)
        let left = Self.settled(plan - spentToday)

        spent = spentToday
        if left >= 0, pool >= 0 {
            state = .left(left, share: plan > 0 ? min(left / plan, 1) : 0)
        } else if pool > 0 {
            state = .overToday(-left)
        } else {
            state = .overMonth(spentToday - pool)
        }
    }

    /// Sums of cents can miss zero by a tiny fraction, which would show as "over by 0".
    private static func settled(_ value: Double) -> Double {
        abs(value) < 0.005 ? 0 : value
    }
}
