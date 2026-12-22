import Foundation
import Testing
@testable import SmartSpend

@Suite("Sun widget: money for a day")
struct DayMoneyTests {
    private let food = UUID()
    private var calendar: Calendar {
        var value = Calendar(identifier: .gregorian)
        value.timeZone = TimeZone(secondsFromGMT: 5 * 3600)!
        return value
    }

    private func date(_ month: Int, _ day: Int, hour: Int = 12) -> Date {
        calendar.date(from: DateComponents(year: 2026, month: month, day: day, hour: hour))!
    }

    private func expense(_ amount: Double, _ date: Date) -> Expense {
        Expense(title: "x", amount: amount, categoryId: food, date: date)
    }

    private func bill(_ amount: Double, from start: Date) -> RecurringExpense {
        RecurringExpense(title: "Internet", amount: amount, categoryId: food, recurrenceType: .monthly, startDate: start)
    }

    private func money(_ day: Date, income: Double, _ expenses: [Expense] = [], _ bills: [RecurringExpense] = []) -> DayMoney {
        DayMoney(on: day, income: income, expenses: expenses, bills: bills, calendar: calendar)
    }

    @Test("The rest of the month is shared by the days left, today included")
    func plan() {
        let result = money(date(12, 22), income: 1_000, [expense(500, date(12, 5)), expense(10, date(12, 22))])
        #expect(result.state == .left(40, share: 0.8)) // 500 / 10 days = 50
        #expect(result.spent == 10)
    }

    @Test("First and last day of the month")
    func monthEdges() {
        #expect(money(date(12, 1), income: 310, [expense(99, date(11, 30, hour: 23))]).state == .left(10, share: 1))
        #expect(money(date(12, 31, hour: 23), income: 310, [expense(300, date(12, 30))]).state == .left(10, share: 1))
    }

    @Test("Midnight starts a new plan")
    func midnight() {
        let spent = [expense(50, date(12, 30))]
        #expect(money(date(12, 30, hour: 23), income: 100, spent).state == .left(0, share: 0))
        #expect(money(date(12, 31, hour: 0), income: 100, spent).state == .left(50, share: 1))
    }

    @Test("No income: only what was spent today")
    func noIncome() {
        let result = money(date(12, 22), income: 0, [expense(7, date(12, 22)), expense(9, date(12, 21))])
        #expect(result.state == .noIncome)
        #expect(result.spent == 7)
    }

    @Test("Over for today, and over for the month")
    func over() {
        #expect(money(date(12, 31), income: 100, [expense(130, date(12, 31))]).state == .overToday(30))
        #expect(money(date(12, 31), income: 100, [expense(120, date(12, 30)), expense(5, date(12, 31))]).state == .overMonth(25))
    }

    @Test("A bill later this month, or not recorded yet, is kept aside")
    func laterBill() {
        #expect(money(date(12, 30), income: 100, [], [bill(20, from: date(12, 31))]).state == .left(40, share: 1))
        #expect(money(date(12, 30), income: 100, [], [bill(20, from: date(12, 29))]).state == .left(40, share: 1))
    }

    @Test("A bill due today gives the same plan before and after it is recorded")
    func billToday() {
        var internet = bill(20, from: date(12, 30))
        let before = money(date(12, 30), income: 100, [], [internet])
        var paid = expense(20, calendar.startOfDay(for: date(12, 30)))
        paid.id = internet.occurrenceExpenseID(for: paid.date, calendar: calendar)
        internet.lastProcessedDate = paid.date
        let after = money(date(12, 30), income: 100, [paid], [internet])
        #expect(before == after)
        #expect(after.state == .left(40, share: 1))
    }

    @Test("A recorded bill stays a bill after its schedule is deleted")
    func deletedBill() {
        var rent = expense(20, date(12, 30))
        rent.id = bill(20, from: date(12, 30)).occurrenceExpenseID(for: rent.date, calendar: calendar)
        #expect(money(date(12, 30), income: 100, [rent]).state == .left(40, share: 1))
    }

    @Test("Spending exactly the plan leaves zero, not over by a fraction")
    func exactZero() {
        let cents = [33.1, 33.2, 33.7].map { expense($0, date(12, 31)) }
        #expect(money(date(12, 31), income: 100, cents).state == .left(0, share: 0))
        #expect(money(date(12, 31), income: 100, [expense(100, date(12, 30))]).state == .left(0, share: 0))
    }

    @Test("An expense already entered for a later day is kept aside")
    func futureExpense() {
        #expect(money(date(12, 30), income: 100, [expense(20, date(12, 31))]).state == .left(40, share: 1))
    }
}

@Suite("Sun widget: usual expenses")
struct UsualExpenseTests {
    private let food = UUID()
    private let now = Date(timeIntervalSince1970: 1_797_900_000)

    private func repeated(_ title: String, _ amount: Double, _ count: Int, daysAgo: Int = 1) -> [Expense] {
        (0..<count).map { Expense(title: title, amount: amount, categoryId: food, date: now.addingTimeInterval(-86_400 * Double(daysAgo) - Double($0))) }
    }

    private func pick(_ expenses: [Expense], bills: [RecurringExpense] = []) -> [String] {
        UsualExpense.pick(from: expenses, categoryIds: [food], bills: bills, now: now).map(\.title)
    }

    @Test("Most repeated first, at least three times, at most three tiles")
    func order() {
        let all = repeated("Taxi", 28, 5) + repeated("Lunch", 45, 4) + repeated("Coffee", 9, 3)
            + repeated("Bread", 3, 6) + repeated("Shoes", 90, 2)
        #expect(pick(all) == ["Bread", "Taxi", "Lunch"])
    }

    @Test("One amount per title, whatever the letter case")
    func oneAmount() {
        let result = UsualExpense.pick(from: repeated("Taxi", 28, 4) + repeated("taxi ", 30, 3), categoryIds: [food], bills: [], now: now)
        #expect(result == [UsualExpense(title: "Taxi", amount: 28, categoryId: food)])
    }

    @Test("Old expenses, bills and removed categories are left out")
    func leftOut() {
        let old = RecurringExpense(title: "Cleaner", amount: 20, categoryId: food, recurrenceType: .weekly, startDate: now)
        let charges = repeated("Cleaner", 20, 4).enumerated().map { index, expense in
            var charge = expense
            charge.id = old.occurrenceExpenseID(for: now.addingTimeInterval(-604_800 * Double(index)))
            return charge
        }
        #expect(pick(charges).isEmpty)
        let bill = RecurringExpense(title: "Internet", amount: 99, categoryId: food, recurrenceType: .monthly, startDate: now)
        #expect(pick(repeated("Old", 5, 5, daysAgo: 61) + repeated("Internet", 99, 3), bills: [bill]).isEmpty)
        #expect(UsualExpense.pick(from: repeated("Taxi", 28, 5), categoryIds: [], bills: [], now: now).isEmpty)
    }
}

@Suite("Sun widget: inbox")
@MainActor
struct WidgetInboxTests {
    private let taxi = UsualExpense(title: "Taxi", amount: 28, categoryId: UUID())

    private func withInbox(_ body: (WidgetInbox, DataManager, UserDefaults) throws -> Void) throws {
        let suite = "SmartSpendTests.Inbox.\(UUID().uuidString)"
        let defaults = try #require(UserDefaults(suiteName: suite))
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(suite)
        defer {
            defaults.removePersistentDomain(forName: suite)
            try? FileManager.default.removeItem(at: directory)
        }
        try body(WidgetInbox(directory: directory), manager(defaults), defaults)
    }

    private func manager(_ defaults: UserDefaults) -> DataManager {
        DataManager(defaults: defaults, activityManager: GamificationManager(defaults: defaults))
    }

    @Test("Undo for one minute; a double tap adds one expense, a later tap adds another")
    func undo() throws {
        try withInbox { inbox, _, _ in
            let now = Date()
            try inbox.add(taxi, now: now)
            try inbox.add(taxi, now: now.addingTimeInterval(1))
            #expect(inbox.expenses().count == 1)
            #expect(inbox.undoable(taxi, now: now.addingTimeInterval(59)) != nil)
            #expect(inbox.undoable(taxi, now: now.addingTimeInterval(60)) == nil)
            try inbox.add(taxi, now: now.addingTimeInterval(61))
            #expect(inbox.expenses().count == 2)
            inbox.remove(try #require(inbox.undoable(taxi, now: now.addingTimeInterval(62))).id)
            #expect(inbox.expenses().map(\.date) == [now])
        }
    }

    @Test("A clock turned back does not block taps")
    func clockBack() throws {
        try withInbox { inbox, _, _ in
            let now = Date()
            try inbox.add(taxi, now: now)
            try inbox.add(taxi, now: now.addingTimeInterval(-86_400))
            #expect(inbox.expenses().count == 2)
        }
    }

    @Test("Stored expenses that cannot be read are not replaced")
    func unreadable() throws {
        try withInbox { inbox, _, defaults in
            let broken = Data("broken".utf8)
            defaults.set(broken, forKey: "expenses")
            try inbox.add(taxi)
            manager(defaults).drainWidgetInbox(inbox)
            #expect(defaults.data(forKey: "expenses") == broken)
            #expect(inbox.expenses().count == 1)
        }
    }

    @Test("The app takes each expense once and stores it")
    func drain() throws {
        try withInbox { inbox, app, defaults in
            try inbox.add(taxi)
            let id = try #require(inbox.expenses().first).id
            app.drainWidgetInbox(inbox)
            app.drainWidgetInbox(inbox)
            #expect(app.expenses.map(\.id) == [id])
            #expect(inbox.expenses().isEmpty)
            #expect(manager(defaults).expenses.map(\.id) == [id])
        }
    }

    @Test("A crash after saving but before the file is deleted does not double it")
    func crash() throws {
        try withInbox { inbox, app, _ in
            try inbox.add(taxi)
            app.addExpense(try #require(inbox.expenses().first))
            app.drainWidgetInbox(inbox)
            #expect(app.expenses.count == 1)
            #expect(inbox.expenses().isEmpty)
        }
    }

    @Test("An expense already deleted in the app does not come back")
    func deleted() throws {
        try withInbox { inbox, app, _ in
            try inbox.add(taxi)
            let expense = try #require(inbox.expenses().first)
            app.addExpense(expense)
            app.moveToDeletedExpenses(expense)
            app.drainWidgetInbox(inbox)
            #expect(app.expenses.isEmpty)
            #expect(inbox.expenses().isEmpty)
        }
    }

    @Test("A save from an app that was asleep does not lose the widget's expense")
    func staleApp() throws {
        try withInbox { inbox, app, _ in
            try inbox.add(taxi)
            app.addExpense(Expense(title: "Lunch", amount: 45, categoryId: UUID()))
            app.reloadFromSharedStorage()
            app.drainWidgetInbox(inbox)
            #expect(Set(app.expenses.map(\.title)) == ["Lunch", "Taxi"])
        }
    }
}

@Suite("Sun widget: coming bills")
struct ComingBillsTests {
    private let category = UUID()
    private var calendar: Calendar {
        var value = Calendar(identifier: .gregorian)
        value.timeZone = TimeZone(secondsFromGMT: 5 * 3600)!
        return value
    }

    private func date(_ month: Int, _ day: Int, hour: Int = 0) -> Date {
        calendar.date(from: DateComponents(year: 2026, month: month, day: day, hour: hour))!
    }

    private func bill(_ title: String, _ amount: Double, _ type: RecurrenceType = .monthly, from start: Date) -> RecurringExpense {
        RecurringExpense(title: title, amount: amount, categoryId: category, recurrenceType: type, startDate: start)
    }

    @Test("The soonest first, also over the end of the month")
    func order() {
        let bills = [bill("Rent", 500, from: date(7, 5)), bill("Internet", 99, from: date(6, 28))]
        let coming = ComingBills(bills, from: date(6, 26, hour: 15), calendar: calendar)
        #expect(coming.next.map(\.title) == ["Internet", "Rent"])
        #expect(coming.next.map(\.day) == [date(6, 28), date(7, 5)])
        #expect(coming.total == 599)
    }

    @Test("A weekly bill is listed once and counted each time")
    func weekly() {
        let coming = ComingBills([bill("Gym", 10, .weekly, from: date(6, 1))], from: date(6, 1), calendar: calendar)
        #expect(coming.next.count == 1)
        #expect(coming.total == 50) // 1, 8, 15, 22 and 29 June
    }

    @Test("Today counts until it is recorded; paused, ended and far bills are left out")
    func edges() {
        let today = bill("Today", 7, from: date(6, 10))
        var recorded = bill("Recorded", 5, from: date(6, 10)); recorded.lastProcessedDate = date(6, 10)
        var paused = bill("Paused", 5, from: date(6, 12)); paused.isActive = false
        var ended = bill("Ended", 5, from: date(5, 12)); ended.endDate = date(6, 1)
        let far = bill("Far", 5, .yearly, from: date(7, 10)) // the 31st day
        let coming = ComingBills([recorded, paused, ended, far, today], from: date(6, 10, hour: 23), calendar: calendar)
        #expect(coming.next.map(\.title) == ["Today"])
        #expect(coming.total == 7)
        #expect(ComingBills([], from: date(6, 10), calendar: calendar).next.isEmpty)
    }
}

@Suite("Sun widget: the last 7 days")
struct SpendingWeekTests {
    private var calendar: Calendar {
        var value = Calendar(identifier: .gregorian)
        value.timeZone = TimeZone(secondsFromGMT: 5 * 3600)!
        return value
    }

    private func date(_ month: Int, _ day: Int, hour: Int = 12, minute: Int = 0) -> Date {
        calendar.date(from: DateComponents(year: 2026, month: month, day: day, hour: hour, minute: minute))!
    }

    private func expense(_ amount: Double, _ date: Date) -> Expense {
        Expense(title: "x", amount: amount, categoryId: UUID(), date: date)
    }

    @Test("Seven days with today last, also over the end of a month")
    func days() {
        let week = SpendingWeek(endingOn: date(3, 2), expenses: [
            expense(1, date(2, 23, hour: 23, minute: 59)), expense(10, date(2, 24, hour: 0)), expense(5, date(2, 28)),
            expense(20, date(3, 2, hour: 0)), expense(3, date(3, 2, hour: 23)), expense(7, date(3, 3, hour: 0)),
        ], withBills: true, calendar: calendar)
        #expect(week.days.map(\.spent) == [10, 0, 0, 0, 5, 0, 23])
        #expect(week.today == 23 && week.todayCount == 2)
        #expect(week.days.first?.date == date(2, 24, hour: 0))
    }

    @Test("The tallest building is the day with the most spending")
    func shares() {
        let week = SpendingWeek(endingOn: date(3, 2), expenses: [expense(50, date(3, 1)), expense(25, date(3, 2))], withBills: true, calendar: calendar)
        #expect(week.shares == [0, 0, 0, 0, 0, 1, 0.5])
        #expect(SpendingWeek(endingOn: date(3, 2), expenses: [], withBills: true, calendar: calendar).shares == [0, 0, 0, 0, 0, 0, 0])
    }

    @Test("A recorded bill is left out when there is a plan, so today agrees with the number")
    func bills() {
        let bill = RecurringExpense(title: "Rent", amount: 900, categoryId: UUID(), recurrenceType: .monthly, startDate: date(3, 2, hour: 0))
        var charge = expense(900, date(3, 2, hour: 0))
        charge.id = bill.occurrenceExpenseID(for: date(3, 2, hour: 0), calendar: calendar)
        let all = [charge, expense(40, date(3, 2))]
        let money = DayMoney(on: date(3, 2), income: 3_000, expenses: all, bills: [bill], calendar: calendar)
        #expect(SpendingWeek(endingOn: date(3, 2), expenses: all, withBills: false, calendar: calendar).today == money.spent)
        #expect(SpendingWeek(endingOn: date(3, 2), expenses: all, withBills: true, calendar: calendar).today == 940)
    }
}
