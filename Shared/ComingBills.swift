import Foundation

/// Recurring bills of the next 30 days, today included, that are not recorded yet.
struct ComingBills {
    struct Bill {
        let title: String
        let amount: Double
        let day: Date
    }

    /// The next date of each bill, the soonest first.
    let next: [Bill]
    /// Every charge in these days, so a weekly bill counts each time.
    let total: Double

    init(_ bills: [RecurringExpense], from date: Date, calendar: Calendar = .current) {
        let today = calendar.startOfDay(for: date)
        let end = calendar.date(byAdding: .day, value: 30, to: today) ?? today
        let coming = bills.compactMap { bill in
            let days = bill.upcomingOccurrences(in: DateInterval(start: today, end: end), calendar: calendar)
            return days.first.map { (bill: Bill(title: bill.title, amount: bill.amount, day: $0), count: days.count) }
        }
        next = coming.map(\.bill).sorted { ($0.day, $0.title) < ($1.day, $1.title) }
        total = coming.reduce(0) { $0 + $1.bill.amount * Double($1.count) }
    }
}
