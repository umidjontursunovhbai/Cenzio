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
