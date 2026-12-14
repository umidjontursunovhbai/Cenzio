import Foundation
import Testing
@testable import SmartSpend

@Suite("Budget goal status")
struct BudgetGoalStatusTests {
    @Test("Disabled or zero limits are untracked")
    func untracked() {
        #expect(BudgetGoalStatus.evaluate(spent: 500, limit: 1000, isEnabled: false) == .noLimit)
        #expect(BudgetGoalStatus.evaluate(spent: 500, limit: 0, isEnabled: true) == .noLimit)
    }

    @Test("Under 80% is on track")
    func onTrack() {
        #expect(BudgetGoalStatus.evaluate(spent: 0, limit: 1000, isEnabled: true) == .onTrack)
        #expect(BudgetGoalStatus.evaluate(spent: 799, limit: 1000, isEnabled: true) == .onTrack)
    }

    @Test("80% up to and including the limit is near limit")
    func nearLimit() {
        #expect(BudgetGoalStatus.evaluate(spent: 800, limit: 1000, isEnabled: true) == .nearLimit)
        #expect(BudgetGoalStatus.evaluate(spent: 1000, limit: 1000, isEnabled: true) == .nearLimit)
    }

    @Test("More than the limit is over budget")
    func overBudget() {
        #expect(BudgetGoalStatus.evaluate(spent: 1000.01, limit: 1000, isEnabled: true) == .overBudget)
    }
}

@Suite("Budget goal status: ahead of pace")
struct BudgetGoalAheadOfPaceTests {
    @Test("Used share more than 10 points over the month share is ahead of pace")
    func ahead() {
        // Day 5 of 30: month share ~0.167, so more than ~0.267 used is ahead.
        let progress = 5.0 / 30.0
        #expect(BudgetGoalStatus.evaluate(spent: 300, limit: 1000, isEnabled: true, monthProgress: progress) == .aheadOfPace)
        #expect(BudgetGoalStatus.evaluate(spent: 250, limit: 1000, isEnabled: true, monthProgress: progress) == .onTrack)
    }

    @Test("Exactly 10 points over the month share is still on track")
    func boundary() {
        #expect(BudgetGoalStatus.evaluate(spent: 600, limit: 1000, isEnabled: true, monthProgress: 0.5) == .onTrack)
        #expect(BudgetGoalStatus.evaluate(spent: 601, limit: 1000, isEnabled: true, monthProgress: 0.5) == .aheadOfPace)
    }

    @Test("Near limit and over budget win over ahead of pace")
    func precedence() {
        #expect(BudgetGoalStatus.evaluate(spent: 850, limit: 1000, isEnabled: true, monthProgress: 0.1) == .nearLimit)
        #expect(BudgetGoalStatus.evaluate(spent: 1200, limit: 1000, isEnabled: true, monthProgress: 0.1) == .overBudget)
    }

    @Test("Without month progress there is no pace check")
    func noProgress() {
        #expect(BudgetGoalStatus.evaluate(spent: 700, limit: 1000, isEnabled: true) == .onTrack)
    }

    @Test("Month progress counts elapsed days including today")
    func monthProgress() {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: "UTC")!
        let date = calendar.date(from: DateComponents(year: 2026, month: 4, day: 6))!
        #expect(abs(BudgetGoalStatus.monthProgress(for: date, calendar: calendar) - 6.0 / 30.0) < 0.0001)
        let last = calendar.date(from: DateComponents(year: 2026, month: 4, day: 30))!
        #expect(BudgetGoalStatus.monthProgress(for: last, calendar: calendar) == 1)
    }

    @Test("Sort order is over, near, ahead, on track, no limit")
    func sortOrder() {
        let sorted = [BudgetGoalStatus.onTrack, .noLimit, .aheadOfPace, .overBudget, .nearLimit]
            .sorted { $0.sortRank < $1.sortRank }
        #expect(sorted == [.overBudget, .nearLimit, .aheadOfPace, .onTrack, .noLimit])
    }
}
