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

        let billIds = Set(bills.map { $0.occurrenceExpenseID(for: today, calendar: calendar) })
        let spentToday = ofToday.filter { !billIds.contains($0.id) }.reduce(0) { $0 + $1.amount }
        // Everything else of this month: earlier days, today's recorded bills, and expenses
        // already entered for a later day.
        let reserved = ofMonth.reduce(0) { $0 + $1.amount } - spentToday
        // From the 1st, not from today: a bill the app has not recorded yet still costs money.
        let unpaid = BudgetPeriodCalculator.projectedRecurringTotal(
            recurringExpenses: bills, in: month, calendar: calendar)
        let days = max(calendar.dateComponents([.day], from: today, to: month.end).day ?? 1, 1)
        let pool = income - reserved - unpaid
        let plan = pool / Double(days)

        spent = spentToday
        if pool <= 0 {
            state = .overMonth(spentToday - pool)
        } else if spentToday > plan {
            state = .overToday(spentToday - plan)
        } else {
            state = .left(plan - spentToday, share: 1 - spentToday / plan)
        }
    }
}
