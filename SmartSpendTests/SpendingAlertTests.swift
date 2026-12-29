import Foundation
import Testing
@testable import SmartSpend

@Suite("Spending alerts: rules")
struct SpendingAlertPlannerTests {
    private let food = UUID()
    private let fun = UUID()
    private var calendar: Calendar {
        var value = Calendar(identifier: .gregorian)
        value.timeZone = TimeZone(secondsFromGMT: 5 * 3600)!
        return value
    }
    private var now: Date { day(12, 20) }

    private func day(_ month: Int, _ day: Int) -> Date {
        calendar.date(from: DateComponents(year: 2026, month: month, day: day, hour: 12))!
    }

    private func key(_ kind: String, _ id: UUID, month: String = "2026-12") -> String { "\(month)/\(kind)/\(id.uuidString)" }

    private func plan(_ amounts: [(UUID, Double)], _ change: SpendingChange = .entry, limits: [UUID: Double],
                      sent: SpendingAlertPlanner.Sent = [:], on date: Date? = nil) -> SpendingAlertPlanner.Plan {
        let date = date ?? now
        return SpendingAlertPlanner.plan(
            change, expenses: amounts.map { Expense(title: "x", amount: $0.1, categoryId: $0.0, date: date) },
            limits: limits, sent: sent, delay: 10, now: date, calendar: calendar)
    }

    @Test("Levels", arguments: [
        (79.0, nil, 79), (80, SpendingAlert.Kind.near, 80), (99.9, .near, 99), (100, .near, 100), (100.5, .over, 100), (250, .over, 250),
    ] as [(Double, SpendingAlert.Kind?, Int)])
    func levels(amount: Double, kind: SpendingAlert.Kind?, percent: Int) {
        let alert = plan([(food, amount)], limits: [food: 100]).send
        #expect(alert?.kind == kind)
        if let alert { #expect(alert.percent == percent) }
    }

    @Test("An absurdly large amount does not crash")
    func hugeAmount() {
        #expect(plan([(food, 1e300)], limits: [food: 0.01]).send?.kind == .over)
    }

    @Test("Sums of cents that miss 100 by a fraction are not over")
    func cents() {
        #expect(plan([(food, 0.1), (food, 0.2)], limits: [food: 0.3]).send?.kind == .near)
    }

    @Test("One expense past both levels sends only 'over', and marks both")
    func bothLevels() {
        let result = plan([(food, 150)], limits: [food: 100])
        #expect(result.send?.kind == .over)
        #expect(result.sent == [key("near", food): now, key("over", food): now.addingTimeInterval(10)])
    }

    @Test("Nothing is said twice in a month, and a new month starts fresh")
    func repeats() {
        let first = plan([(food, 85)], limits: [food: 100])
        #expect(plan([(food, 90)], limits: [food: 100], sent: first.sent).send == nil)
        let next = plan([(food, 85)], limits: [food: 100], sent: first.sent, on: day(1, 5))
        #expect(next.send != nil)
        #expect(next.sent.count == 1)
        #expect(next.cancel.isEmpty)
    }

    @Test("Quiet changes only remember where things stand")
    func quiet() {
        let result = plan([(food, 150)], .quiet, limits: [food: 100])
        #expect(result.send == nil)
        #expect(Set(result.sent.keys) == [key("near", food), key("over", food)])
        #expect(plan([(food, 160)], limits: [food: 100], sent: result.sent).send == nil)
    }

    @Test("An undone or corrected expense takes its message back, and a real one later is reported")
    func undone() {
        let wrong = plan([(food, 1_000)], limits: [food: 100])
        let fixed = plan([(food, 10)], .quiet, limits: [food: 100], sent: wrong.sent)
        #expect(fixed.cancel == [key("near", food), key("over", food)])
        #expect(fixed.sent.isEmpty)
        #expect(plan([(food, 101)], limits: [food: 100], sent: fixed.sent).send?.kind == .over)
    }

    @Test("'Over' replaces an earlier 'close to the limit' message")
    func overReplacesNear() {
        let near = plan([(food, 85)], limits: [food: 100])
        let over = plan([(food, 120)], limits: [food: 100], sent: near.sent)
        #expect(over.send?.kind == .over)
        #expect(over.cancel == [key("near", food)])
    }

    @Test("Several categories at once send one message, the most urgent")
    func oneMessage() {
        let result = plan([(food, 95), (fun, 110)], limits: [food: 100, fun: 100])
        #expect(result.send?.categoryId == fun)
        #expect(result.sent.count == 3)
    }

    @Test("Only this month and only categories with a limit count")
    func scope() {
        let old = Expense(title: "x", amount: 500, categoryId: food, date: day(11, 30))
        let result = SpendingAlertPlanner.plan(.entry, expenses: [old], limits: [food: 100, fun: 0], sent: [:],
                                               delay: 10, now: now, calendar: calendar)
        #expect(result.send == nil)
        #expect(result.sent.isEmpty)
    }

    @Test("A check over 10,000 expenses is fast")
    func speed() {
        let expenses = (0..<10_000).map {
            Expense(title: "x", amount: 1, categoryId: food, date: now.addingTimeInterval(Double(-$0) * 3_600))
        }
        let time = ContinuousClock().measure {
            _ = SpendingAlertPlanner.plan(.entry, expenses: expenses, limits: [food: 100], sent: [:],
                                          delay: 10, now: now, calendar: calendar)
        }
        #expect(time < .milliseconds(100))
    }
}

@MainActor
private final class FakeScheduler: NotificationScheduling {
    var allowed = true
    var added: [PlannedNotification] = []
    var removed: [String] = []
    var clearedPrefixes: [String] = []

    func add(_ notification: PlannedNotification) { added.append(notification) }
    func remove(ids: [String]) { removed += ids }
    func removeAll(prefix: String) { clearedPrefixes.append(prefix) }
    func requestPermission() async -> Bool { allowed }
    func isAllowed() async -> Bool { allowed }
}

@Suite("Spending alerts: every way an expense gets in", .serialized)
@MainActor
struct SpendingAlertPathTests {
    private let defaults: UserDefaults
    private let suiteName: String
    private let data: DataManager
    private let scheduler = FakeScheduler()
    private let alerts: SpendingAlerts
    private let food = UserCategory(name: "Food", iconSystemName: "cart", colorName: "blue")

    init() {
        suiteName = "SmartSpendTests.SpendingAlerts.\(UUID().uuidString)"
        defaults = UserDefaults(suiteName: suiteName)!
        data = DataManager(defaults: defaults, activityManager: GamificationManager(defaults: defaults))
        alerts = SpendingAlerts(dataManager: data, defaults: defaults, scheduler: scheduler)
        alerts.start()
        data.addUserCategory(food)
        data.addCategoryBudget(CategoryBudget(categoryId: food.id, amount: 100, isEnabled: true))
    }

    private func expense(_ amount: Double) -> Expense { Expense(title: "x", amount: amount, categoryId: food.id) }

    @Test("Off sends nothing; turning it on does not report old overspending")
    func toggle() async {
        data.addExpense(expense(85))
        #expect(scheduler.added.isEmpty)
        #expect(await alerts.turnOn())
        #expect(scheduler.added.isEmpty)
        data.addExpense(expense(1))
        #expect(scheduler.added.isEmpty)
        data.addExpense(expense(30))
        #expect(scheduler.added.map(\.route) == [.budget(food.id)])
        defaults.removePersistentDomain(forName: suiteName)
    }

    @Test("Without permission the switch stays off")
    func refused() async {
        scheduler.allowed = false
        #expect(await alerts.turnOn() == false)
        #expect(!alerts.isEnabled)
        defaults.removePersistentDomain(forName: suiteName)
    }

    @Test("Typed, spoken, edited, from the widget, and bills send an alert")
    func entries() async throws {
        #expect(await alerts.turnOn())
        func expectAlert(_ name: String, _ add: () throws -> Void) rethrows {
            data.clearData([.expenses, .recurring])
            scheduler.added = []
            try add()
            #expect(scheduler.added.count == 1, "\(name)")
        }
        expectAlert("typed") { data.addExpense(expense(85)) }
        try expectAlert("spoken") { try data.addReviewedVoiceExpense(expense(85), currency: data.user.currency.rawValue) }
        expectAlert("edited") {
            var small = expense(5)
            data.addExpense(small)
            small.amount = 85
            data.updateExpense(small)
        }
        try expectAlert("widget") {
            let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
            defer { try? FileManager.default.removeItem(at: folder) }
            let inbox = WidgetInbox(directory: folder)
            try inbox.add(UsualExpense(title: "Coffee", amount: 85, categoryId: food.id))
            data.drainWidgetInbox(inbox)
        }
        expectAlert("bill") {
            data.addRecurringExpense(RecurringExpense(title: "Rent", amount: 85, categoryId: food.id,
                                                      recurrenceType: .monthly, startDate: Date()))
        }
        defaults.removePersistentDomain(forName: suiteName)
    }

    @Test("Import, iCloud, restore and a lower budget stay quiet")
    func quietPaths() async {
        #expect(await alerts.turnOn())
        func expectQuiet(_ name: String, _ change: () -> Void) {
            data.clearData([.expenses, .deletedExpenses])
            scheduler.added = []
            change()
            #expect(scheduler.added.isEmpty, "\(name)")
            data.addExpense(expense(1))
            #expect(scheduler.added.isEmpty, "\(name), next expense")
        }
        expectQuiet("import") { data.addExpensesBatch([expense(85)]) }
        expectQuiet("iCloud") {
            var dataset = data.cloudSyncDataset
            dataset.expenses = [expense(85)]
            data.applyCloudSyncDataset(dataset)
        }
        expectQuiet("restore") {
            let deleted = expense(85)
            data.addExpensesBatch([deleted])
            data.moveToDeletedExpenses(deleted)
            data.restoreExpenses(ids: [deleted.id])
        }
        expectQuiet("budget") {
            data.addExpense(expense(50))
            data.categoryBudgets[0].amount = 55
            data.saveBudgets()
        }
        defaults.removePersistentDomain(forName: suiteName)
    }

    @Test("Deleting the expense takes the message back; clearing everything turns alerts off")
    func takenBack() async {
        #expect(await alerts.turnOn())
        let wrong = expense(500)
        data.addExpense(wrong)
        let id = scheduler.added[0].id
        data.moveToDeletedExpenses(wrong)
        #expect(scheduler.removed.contains(id))
        data.clearAllData()
        #expect(!alerts.isEnabled)
        #expect(scheduler.clearedPrefixes == [SpendingAlerts.idPrefix])
        #expect(defaults.object(forKey: SpendingAlerts.sentKey) == nil)
        defaults.removePersistentDomain(forName: suiteName)
    }

    @Test("Texts in every app language, without amounts")
    func texts() {
        let previous = AppLanguage.override
        let systemLanguages = UserDefaults.standard.object(forKey: "AppleLanguages")
        defer {
            AppLanguage.override = previous
            UserDefaults.standard.set(systemLanguages, forKey: "AppleLanguages")
            defaults.removePersistentDomain(forName: suiteName)
        }
        let near = SpendingAlert(kind: .near, categoryId: food.id, percent: 84, key: "k")
        let over = SpendingAlert(kind: .over, categoryId: food.id, percent: 120, key: "k")
        var titles = Set<String>()
        for language in Language.allCases {
            AppLanguage.override = language
            let message = SpendingAlerts.notification(near, category: "100% fun")
            titles.insert(message.title)
            #expect(message.title.hasPrefix("100% fun:"))
            #expect(message.body.contains("84%"))
            #expect(!SpendingAlerts.notification(over, category: "Food").body.contains("alert_"))
            #expect(!message.hiddenText.contains("alert_"))
        }
        #expect(titles.count == Language.allCases.count)
    }

    @Test("A tapped message leads back to its category")
    func route() {
        let route = NotificationRoute.budget(food.id)
        #expect(NotificationRoute(userInfo: route.userInfo) == route)
        #expect(NotificationRoute(userInfo: ["ck": 1]) == nil)
    }
}
