import SwiftUI

struct BudgetSettingsView: View {
    @ObservedObject private var dataManager = DataManager.shared

    private let focusCategoryID: UUID?

    @State private var showingAddGoal = false
    @State private var showingResetConfirmation = false
    @State private var showingInfo = false
    /// Title of a goal that became completed by the goal just added; shown once the sheet closes.
    @State private var pendingCompletedGoal: String?
    @State private var completedGoalTitle: String?
    /// One id space for the rows of both cards, so a row is seen moving from one to the other.
    @Namespace private var categoryRows
    /// A category row grows into its page and the page closes back into the row.
    @Namespace private var categoryZoom
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.floatingTabBarClearance) private var tabBarClearance
    /// The goal deleted last, while it can still come back.
    @State private var removedGoal: RemovedGoal?
    /// Category whose detail page is pushed.
    @State private var detailCategory: UserCategory?

    private struct RemovedGoal {
        let token = UUID()
        let goal: SpendingGoal
        let index: Int
    }

    init(focusCategoryID: UUID? = nil) {
        self.focusCategoryID = focusCategoryID
    }

    private var canSuggestBudgets: Bool {
        dataManager.expenses.count >= 10
    }

    private var activeBudgets: [CategoryBudget] {
        // Skip budgets left behind by a deleted category.
        let categoryIDs = Set(dataManager.userCategories.map(\.id))
        return dataManager.categoryBudgets.filter { $0.isEnabled && $0.amount > 0 && categoryIDs.contains($0.categoryId) }
    }

    private var currentMonth: DateInterval {
        BudgetPeriodCalculator.monthInterval(containing: Date())
    }

    private var currentMonthSpendingByCategory: [UUID: Double] {
        BudgetPeriodCalculator.totalsByCategory(for: dataManager.expenses, in: currentMonth)
    }

    private var totalBudget: Double {
        activeBudgets.reduce(0) { $0 + $1.amount }
    }

    private func currentMonthSpent(using spendingByCategory: [UUID: Double]) -> Double {
        let activeCategoryIDs = Set(activeBudgets.map(\.categoryId))

        return spendingByCategory.reduce(into: 0) { total, entry in
            guard activeCategoryIDs.contains(entry.key) else { return }
            total += entry.value
        }
    }

    /// A real category to use as the worked example in the info popup.
    private var infoExample: (name: String, limit: Double)? {
        guard let budget = activeBudgets.first else { return nil }
        return (dataManager.resolveCategory(id: budget.categoryId).name, budget.amount)
    }

    var body: some View {
        let spendingByCategory = currentMonthSpendingByCategory
        let spentThisMonth = currentMonthSpent(using: spendingByCategory)

        // Pushed from Settings and the Dashboard: their stack gives the back button.
        return Group {
            ZStack {
                NightGround()

                ScrollViewReader { proxy in
                    ScrollView {
                        VStack(spacing: 28) {
                            monthlyOverview(currentMonthSpent: spentThisMonth)
                            categoryBudgetsSection(spendingByCategory: spendingByCategory)
                            spendingGoalsSection
                        }
                        .padding(.horizontal, iOSDesignSystem.Spacing.screenMargin)
                        .padding(.top, 8)
                        .padding(.bottom, 36)
                    }
                    .scrollIndicators(.hidden)
                    .scrollDismissesKeyboard(.interactively)
                    .onAppear {
                        scrollToFocusedCategory(using: proxy)
                    }
                }
            }
            .overlay(alignment: .bottom) {
                if let removedGoal {
                    UndoBar(message: "goal_deleted_format".localized(with: removedGoal.goal.title),
                            identifier: "budgetGoals.undo-delete") { undoRemove(removedGoal) }
                        .padding(.horizontal, iOSDesignSystem.Spacing.screenMargin)
                        .padding(.bottom, 12 + tabBarClearance)
                        .transition(reduceMotion ? .opacity : .move(edge: .bottom).combined(with: .opacity))
                }
            }
            .task(id: removedGoal?.token) {
                guard removedGoal != nil else { return }
                try? await Task.sleep(for: UndoBar.duration)
                guard !Task.isCancelled else { return }
                withAnimation(motion) { removedGoal = nil }
            }
            .navigationTitle("budget_goals".localized)
            .navigationBarTitleDisplayMode(.inline)
            // Default bar: on iOS 26 content scrolls under a soft, see-through top edge.
            .toolbar {
                // Trailing: the leading side holds the system back button.
                ToolbarItem(placement: .topBarTrailing) {
                    Button { showingInfo = true } label: {
                        // The bar already draws the glass circle, so no extra circle here
                        // and a plain "i" instead of a circled one.
                        Image(systemName: "info")
                            .font(.system(size: 18, weight: .semibold))
                        .foregroundStyle(NightTheme.accent)
                        .frame(width: iOSDesignSystem.Size.minimumTapTarget,
                               height: iOSDesignSystem.Size.minimumTapTarget)
                        .contentShape(Circle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("budget_info_title".localized)
                    .accessibilityIdentifier("budgetGoals.infoButton")
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Menu {
                        Button { withAnimation(motion) { suggestBudgets() } } label: {
                            Label("budget_suggest_title".localized, systemImage: "sparkles")
                        }
                        .disabled(!canSuggestBudgets)
                        Button(role: .destructive) {
                            showingResetConfirmation = true
                        } label: {
                            Label("budget_reset_row_title".localized, systemImage: "arrow.counterclockwise")
                        }
                    } label: {
                        Image(systemName: "ellipsis")
                            .font(.system(size: 18, weight: .semibold))
                            .foregroundStyle(NightTheme.accent)
                            .frame(width: iOSDesignSystem.Size.minimumTapTarget,
                                   height: iOSDesignSystem.Size.minimumTapTarget)
                            .contentShape(Circle())
                    }
                    .accessibilityLabel("budget_more_actions".localized)
                    .accessibilityIdentifier("budgetGoals.more")
                }
            }
            // Its own page in the same stack: back returns to Budget goals.
            .navigationDestination(isPresented: $showingInfo) {
                BudgetGoalsInfoPage(example: infoExample, currency: dataManager.user.currency)
            }
            .sheet(isPresented: $showingAddGoal, onDismiss: {
                completedGoalTitle = pendingCompletedGoal
                pendingCompletedGoal = nil
            }) {
                AddSpendingGoalView(onCompleted: { title in pendingCompletedGoal = title })
                    .presentationDetents([.medium, .large])
                    .presentationDragIndicator(.visible)
                    .nightSheet()
            }
            .navigationDestination(item: $detailCategory) { category in
                CategoryBudgetDetailView(categoryID: category.id)
                    .navigationTransition(.zoom(sourceID: category.id, in: categoryZoom))
            }
            .alert("budget_reset_title".localized, isPresented: $showingResetConfirmation) {
                Button("cancel".localized, role: .cancel) { }
                Button("reset".localized, role: .destructive, action: resetAllBudgets)
            } message: {
                Text("budget_reset_message".localized)
            }
            .alert("goal_completed_title".localized, isPresented: Binding(
                get: { completedGoalTitle != nil },
                set: { if !$0 { completedGoalTitle = nil } }
            )) {
                Button("ok".localized) { }
            } message: {
                Text("goal_completed_message".localized(with: completedGoalTitle ?? ""))
            }
            .onAppear {
                // Silent: a goal that completed while the page was closed shows green, no alert.
                dataManager.updateSpendingGoalProgress()
            }
            .onDisappear {
                dataManager.saveBudgets()
            }
        }
        .tint(NightTheme.accent)
    }

    // MARK: - Overview

    private func monthlyOverview(currentMonthSpent: Double) -> some View {
        let currency = dataManager.user.currency
        let hasBudgets = totalBudget > 0
        let status = BudgetGoalStatus.evaluate(spent: currentMonthSpent, limit: totalBudget, isEnabled: hasBudgets, monthProgress: BudgetGoalStatus.monthProgress())
        let progress = hasBudgets ? currentMonthSpent / totalBudget : 0
        let remaining = totalBudget - currentMonthSpent
        let tint = status == .overBudget ? status.color : NightTheme.accent
        let pace = BudgetMonthPace()

        return VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 8) {
                Text(hasBudgets
                     ? (remaining < 0 ? "budget_over_in_budgets" : "budget_left_in_budgets").localized
                     : Date().formatted(.dateTime.month(.wide).year().locale(.app)).capitalizedFirst)
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(NightTheme.secondaryLabel)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
                Spacer(minLength: 8)
                if hasBudgets {
                    BudgetStatusPill(status: status)
                }
            }

            if hasBudgets {
                VStack(alignment: .leading, spacing: 2) {
                    DisplayAmount(amount: abs(remaining), currency: currency, size: 40,
                                  color: remaining < 0 ? NightTheme.statusRed : .primary)
                    Text("budget_total_used_percent".localized(with: Int((progress * 100).rounded()))
                         + " · " + "exp_days_left_format".localized(count: pace.daysLeft))
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(NightTheme.secondaryLabel)
                }

                BudgetPaceBar(progress: progress, tint: tint, todayFraction: pace.elapsedFraction)

                BudgetSpentLimitSplit(spent: currentMonthSpent, limit: totalBudget,
                                      limitLabel: "budget_label_budget".localized, currency: currency)

                if let daily = pace.dailyAllowance(remaining: remaining) {
                    Text("budget_daily_allowance".localized(with: CurrencyFormatter.format(daily, currency: currency)))
                        .font(.footnote)
                        .foregroundStyle(NightTheme.secondaryLabel)
                        .fixedSize(horizontal: false, vertical: true)
                }
            } else {
                Text("budget_no_limits_title".localized)
                    .font(.title3.weight(.bold))
                Text("budget_no_limits_message".localized)
                    .font(.footnote)
                    .foregroundStyle(NightTheme.secondaryLabel)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
        .padding(20)
        .frame(maxWidth: .infinity, alignment: .leading)
        .budgetScrollCard(cornerRadius: 22)
        .accessibilityElement(children: .combine)
    }

    // MARK: - Category budgets

    private func categoryBudgetsSection(spendingByCategory: [UUID: Double]) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            sectionHeading(
                title: "budget_category_section".localized,
                detail: dataManager.userCategories.isEmpty
                    ? nil
                    : "budget_set_count".localized(with: activeBudgets.count, dataManager.userCategories.count)
            )

            if dataManager.userCategories.isEmpty {
                BudgetEmptyState(
                    title: "budget_no_categories_title".localized,
                    message: "budget_no_categories_message".localized
                )
            } else {
                let progress = BudgetGoalStatus.monthProgress()
                let limited = dataManager.userCategories
                    .filter { limit(for: $0.id) > 0 }
                    .enumerated()
                    .sorted { lhs, rhs in
                        let l = BudgetGoalStatus.evaluate(spent: spendingByCategory[lhs.element.id, default: 0], limit: limit(for: lhs.element.id), isEnabled: true, monthProgress: progress).sortRank
                        let r = BudgetGoalStatus.evaluate(spent: spendingByCategory[rhs.element.id, default: 0], limit: limit(for: rhs.element.id), isEnabled: true, monthProgress: progress).sortRank
                        return l == r ? lhs.offset < rhs.offset : l < r
                    }
                    .map(\.element)
                let unlimited = dataManager.userCategories.filter { limit(for: $0.id) <= 0 }

                if !limited.isEmpty {
                    categoryGroup(limited, spendingByCategory: spendingByCategory)
                }
                if !unlimited.isEmpty {
                    if !limited.isEmpty {
                        sectionHeading(title: "budget_no_limit_section".localized)
                            .padding(.top, 8)
                    }
                    categoryGroup(unlimited, spendingByCategory: spendingByCategory)
                }
            }
        }
    }

    private func limit(for categoryID: UUID) -> Double {
        guard let budget = dataManager.categoryBudgets.first(where: { $0.categoryId == categoryID }),
              budget.isEnabled else { return 0 }
        return budget.amount
    }

    /// One glass group of category rows. Tapping a row pushes its detail page.
    private func categoryGroup(_ categories: [UserCategory], spendingByCategory: [UUID: Double]) -> some View {
        VStack(spacing: 0) {
            ForEach(Array(categories.enumerated()), id: \.element.id) { index, category in
                if index > 0 {
                    Rectangle().fill(NightTheme.hair).frame(height: 1).padding(.leading, IconChip.separatorInset)
                }
                Button {
                    detailCategory = category
                } label: {
                    CategoryBudgetLine(
                        category: category,
                        limit: limit(for: category.id),
                        currentMonthSpent: spendingByCategory[category.id, default: 0],
                        currency: dataManager.user.currency,
                        isFocused: focusCategoryID == category.id
                    )
                }
                .buttonStyle(.plain)
                // Reduce Motion: another id per card, so a row that changes card fades instead of travelling.
                .matchedGeometryEffect(id: reduceMotion ? "\(category.id)-\(limit(for: category.id) > 0)" : "\(category.id)",
                                       in: categoryRows, isSource: true)
                .matchedTransitionSource(id: category.id, in: categoryZoom)
                .id(category.id)
            }
        }
        .budgetScrollCard(cornerRadius: 22)
    }

    private func scrollToFocusedCategory(using proxy: ScrollViewProxy) {
        guard let focusCategoryID else { return }

        DispatchQueue.main.async {
            withAnimation(.easeInOut(duration: 0.25)) {
                proxy.scrollTo(focusCategoryID, anchor: .center)
            }
        }
    }

    // MARK: - Spending goals

    private var spendingGoalsSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 12) {
                sectionHeading(
                    title: "budget_goals_section".localized,
                    detail: dataManager.spendingGoals.isEmpty ? nil : "\(dataManager.spendingGoals.count)"
                )

                if !dataManager.spendingGoals.isEmpty {
                Button {
                    showingAddGoal = true
                } label: {
                    HeroIcon("plus", size: 20)
                        .foregroundStyle(NightTheme.accent)
                        .frame(width: iOSDesignSystem.Size.minimumTapTarget,
                               height: iOSDesignSystem.Size.minimumTapTarget)
                        .liquidGlassSurface(Circle())
                        .contentShape(Circle())
                }
                .buttonStyle(PressEffectButtonStyle())
                .accessibilityLabel("budget_add_goal".localized)
                }
            }

            if dataManager.spendingGoals.isEmpty {
                BudgetEmptyState(
                    title: "budget_no_goals_title".localized,
                    message: "budget_no_goals_message".localized,
                    actionTitle: "budget_add_goal".localized,
                    action: { showingAddGoal = true }
                )
            } else {
                VStack(spacing: 0) {
                    ForEach(Array(dataManager.spendingGoals.enumerated()), id: \.element.id) { index, goal in
                        if index > 0 {
                            Rectangle().fill(NightTheme.hair).frame(height: 1).padding(.leading, IconChip.separatorInset)
                        }
                        SpendingGoalRow(goal: goal) {
                            removeGoal(goal, at: index)
                        }
                    }
                }
                .budgetScrollCard(cornerRadius: 18)
            }
        }
    }

    private func sectionHeading(title: String, detail: String? = nil) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 8) {
            Text(title)
                .font(NightTheme.display(21, weight: .semibold, relativeTo: .title3))
                .accessibilityAddTraits(.isHeader)
            Spacer()
            if let detail {
                Text(detail)
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(NightTheme.secondaryLabel)
            }
        }
        .frame(maxWidth: .infinity, minHeight: 32, alignment: .leading)
    }

    private var motion: Animation { reduceMotion ? .easeInOut(duration: 0.2) : .snappy }

    private func removeGoal(_ goal: SpendingGoal, at index: Int) {
        withAnimation(motion) {
            dataManager.deleteSpendingGoal(goal)
            removedGoal = RemovedGoal(goal: goal, index: index)
        }
        Haptics.removed()
    }

    private func undoRemove(_ removed: RemovedGoal) {
        withAnimation(motion) {
            dataManager.restoreSpendingGoal(removed.goal, at: removed.index)
            removedGoal = nil
        }
        Haptics.restored()
    }

    private func resetAllBudgets() {
        withAnimation(motion) {
            for index in dataManager.categoryBudgets.indices {
                dataManager.categoryBudgets[index].amount = 0
                dataManager.categoryBudgets[index].isEnabled = false
            }
            dataManager.saveBudgets()
            dataManager.objectWillChange.send()
        }
        Haptics.deleted()
    }

    private func suggestBudgets() {
        let calendar = Calendar.current
        let now = Date()

        // Average over whole past months only (up to 3), from the first month with data, so a
        // partial current month or one stray old expense does not skew the monthly figure.
        // With no past month yet, scale this month's spending up to a full month by days.
        let thisMonth = BudgetPeriodCalculator.monthInterval(containing: now, calendar: calendar)
        guard let windowStart = calendar.date(byAdding: .month, value: -3, to: thisMonth.start) else { return }

        var recentExpenses = dataManager.expenses.filter { $0.date >= windowStart && $0.date < thisMonth.start }
        let monthCount: Double
        if let firstDate = recentExpenses.map(\.date).min() {
            let firstMonthStart = BudgetPeriodCalculator.monthInterval(containing: firstDate, calendar: calendar).start
            let months = calendar.dateComponents([.month], from: firstMonthStart, to: thisMonth.start).month ?? 1
            monthCount = Double(max(1, months))
        } else {
            recentExpenses = BudgetPeriodCalculator.expenses(dataManager.expenses, in: thisMonth)
            let daysInMonth = Double(calendar.range(of: .day, in: .month, for: now)?.count ?? 30)
            let daysElapsed = Double(calendar.component(.day, from: now))
            monthCount = max(1, daysElapsed) / daysInMonth
        }

        for category in dataManager.userCategories {
            let categoryExpenses = recentExpenses.filter { $0.categoryId == category.id }
            guard !categoryExpenses.isEmpty else { continue }

            let total = categoryExpenses.reduce(0) { $0 + $1.amount }
            let suggested = ((total / monthCount) * 1.05).rounded()

            if let index = dataManager.categoryBudgets.firstIndex(where: { $0.categoryId == category.id }) {
                dataManager.categoryBudgets[index].amount = suggested
                dataManager.categoryBudgets[index].isEnabled = true
            } else {
                dataManager.categoryBudgets.append(
                    CategoryBudget(categoryId: category.id, amount: suggested, isEnabled: true)
                )
            }
        }

        dataManager.saveBudgets()
        dataManager.objectWillChange.send()
    }
}

/// One category on the Budget goals page, complete without opening anything:
/// with a limit it shows what is left (or over), a bar, spent of limit and the percent used;
/// without one it shows this month's spending and a "Set limit" pill.
/// Tapping it pushes `CategoryBudgetDetailView`.
struct CategoryBudgetLine: View {
    let category: UserCategory
    let limit: Double
    let currentMonthSpent: Double
    let currency: Currency
    var isFocused = false

    private var status: BudgetGoalStatus {
        BudgetGoalStatus.evaluate(spent: currentMonthSpent, limit: limit, isEnabled: limit > 0, monthProgress: BudgetGoalStatus.monthProgress())
    }

    private var progress: Double { limit > 0 ? currentMonthSpent / limit : 0 }

    var body: some View {
        HStack(alignment: .center, spacing: 14) {
            IconChip(heroIcon: category.iconSystemName, tint: .primary)

            if limit > 0 {
                limitedContent
            } else {
                unlimitedContent
            }

            HeroIcon("chevron-right", size: 13)
                .foregroundStyle(Color(.tertiaryLabel))
                .accessibilityHidden(true)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, limit > 0 ? 16 : 12)
        .contentShape(Rectangle())
        .overlay {
            if isFocused {
                RoundedRectangle(cornerRadius: 22, style: .continuous)
                    .stroke(category.color.opacity(0.8), lineWidth: 2)
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityHint("budget_open_detail_hint".localized)
    }

    private var limitedContent: some View {
        let remaining = limit - currentMonthSpent
        let isOver = remaining < 0
        let tint = isOver ? BudgetGoalStatus.overBudget.color : NightTheme.accent

        return VStack(alignment: .leading, spacing: 9) {
            HStack(alignment: .firstTextBaseline, spacing: 10) {
                Text(category.name)
                    .font(.body.weight(.semibold))
                    .foregroundStyle(.primary)
                    .lineLimit(1)
                Spacer(minLength: 8)
                HStack(alignment: .firstTextBaseline, spacing: 4) {
                    Text((isOver ? "budget_row_over" : "budget_row_left")
                        .localized(with: CurrencyFormatter.formatFull(abs(remaining), currency: currency)))
                        .font(.body.weight(.semibold))
                        .monospacedDigit()
                }
                .foregroundStyle(isOver ? NightTheme.statusRed : .primary)
                .lineLimit(1)
                .minimumScaleFactor(0.75)
                .layoutPriority(1)
            }

            BudgetProgressBar(progress: progress, tint: tint, height: 6, showsThreshold: false)

            HStack(alignment: .firstTextBaseline, spacing: 10) {
                Text("budget_row_spent_of".localized(with:
                    CurrencyFormatter.formatFull(currentMonthSpent, currency: currency).replacingOccurrences(of: " so'm", with: ""),
                    CurrencyFormatter.formatFull(limit, currency: currency)
                ))
                .lineLimit(1)
                .minimumScaleFactor(0.75)
                .foregroundStyle(NightTheme.secondaryLabel)
                Spacer(minLength: 8)
                Text(progress.formatted(.percent.precision(.fractionLength(0))))
                    .foregroundStyle(status == .onTrack ? NightTheme.secondaryLabel : status.color)
                    .accessibilityLabel(status.title)
            }
            .font(.footnote)
            .monospacedDigit()
        }
    }

    private var unlimitedContent: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(category.name)
                    .font(.body.weight(.semibold))
                    .foregroundStyle(.primary)
                    .lineLimit(1)
                Text(currentMonthSpent > 0
                     ? "budget_row_spent_this_month".localized(with: CurrencyFormatter.format(currentMonthSpent, currency: currency))
                     : "budget_row_nothing_spent".localized)
                    .font(.footnote)
                    .monospacedDigit()
                    .foregroundStyle(NightTheme.secondaryLabel)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
            }
            Spacer(minLength: 8)
            Text("budget_set_limit".localized)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(.primary)
                .padding(.horizontal, 14)
                .padding(.vertical, 7)
                .background(NightTheme.iconFill, in: Capsule())
                .overlay(Capsule().stroke(NightTheme.glassLine, lineWidth: 1))
                .lineLimit(1)
                .fixedSize()
        }
    }
}

struct SpendingGoalRow: View {
    let goal: SpendingGoal
    var onDelete: (() -> Void)?

    @ObservedObject private var dataManager = DataManager.shared

    private var category: UserCategory {
        dataManager.resolveCategory(id: goal.categoryId)
    }

    var body: some View {
        HStack(spacing: 12) {
            IconChip(heroIcon: category.iconSystemName, tint: .primary)

            VStack(alignment: .leading, spacing: 6) {
                Text(goal.title)
                    .font(.subheadline.weight(.semibold))
                    .lineLimit(2)
                    .fixedSize(horizontal: false, vertical: true)
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text("budget_row_spent_of".localized(with:
                        CurrencyFormatter.format(goal.currentAmount, currency: dataManager.user.currency),
                        CurrencyFormatter.format(goal.targetAmount, currency: dataManager.user.currency)
                    ))
                    .lineLimit(1)
                    .minimumScaleFactor(0.75)
                    Spacer(minLength: 8)
                    Text((goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 0)
                        .formatted(.percent.precision(.fractionLength(0))))
                }
                .font(.caption.weight(.semibold))
                .monospacedDigit()
                .foregroundStyle(NightTheme.secondaryLabel)
                BudgetProgressBar(
                    progress: goal.progress,
                    tint: goal.currentAmount >= goal.targetAmount ? NightTheme.statusGreen : NightTheme.accent,
                    height: 4,
                    showsThreshold: false
                )
            }
            .accessibilityElement(children: .combine)

            if let onDelete {
                Button(role: .destructive, action: onDelete) {
                    HeroIcon("trash", size: 17)
                        .foregroundStyle(NightTheme.secondaryLabel)
                        .frame(width: 36, height: 44)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel("goal_delete_format".localized(with: goal.title))
            }
        }
        .padding(.leading, 12)
        .padding(.trailing, 4)
        .frame(minHeight: 60)
        // Delete stays its own element, so activating the row never deletes the goal.
        .accessibilityElement(children: .contain)
    }
}

private extension View {
    func budgetScrollCard(cornerRadius: CGFloat) -> some View {
        let shape = RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)

        return self
            .background(NightTheme.glassFill, in: shape)
            .overlay(shape.stroke(NightTheme.glassLine, lineWidth: 1))
    }
}

struct AddSpendingGoalView: View {
    @Environment(\.dismiss) private var dismiss
    @ObservedObject private var dataManager = DataManager.shared

    @State private var title = ""
    @State private var targetAmount = ""
    @State private var deadline = Date().addingTimeInterval(30 * 24 * 60 * 60)
    @State private var selectedCategory: UserCategory?

    /// Called with the goal's title when it is already completed on save.
    var onCompleted: ((String) -> Void)?

    private var canSave: Bool {
        guard !title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
              let amount = AmountInputFormatter.parse(targetAmount),
              amount > 0,
              selectedCategory != nil else { return false }
        return true
    }

    var body: some View {
        NavigationStack {
            ZStack {
                NightGround()

                ScrollView {
                    VStack(spacing: 22) {
                        VStack(alignment: .leading, spacing: 8) {
                            goalDetails
                            Text("goal_form_footer".localized)
                                .font(.footnote)
                                .foregroundStyle(NightTheme.secondaryLabel)
                                .fixedSize(horizontal: false, vertical: true)
                                .padding(.horizontal, 16)
                        }

                        Button(action: saveGoal) {
                            HStack(spacing: 8) {
                                HeroIcon("plus", size: 18)
                                Text("budget_add_goal".localized)
                                    .fontWeight(.semibold)
                            }
                            .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(PrimaryCapsuleButtonStyle())
                        .disabled(!canSave)
                    }
                    .padding(.horizontal, iOSDesignSystem.Spacing.screenMargin)
                    .padding(.top, 16)
                    .padding(.bottom, 30)
                }
                .scrollIndicators(.hidden)
            }
            .navigationTitle("goal_new_title".localized)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("cancel".localized) {
                        dismiss()
                    }
                    .frame(minHeight: iOSDesignSystem.Size.minimumTapTarget)
                }
            }
            .onAppear {
                if selectedCategory == nil {
                    selectedCategory = dataManager.userCategories.first
                }
            }
        }
    }

    private var goalDetails: some View {
        VStack(spacing: 0) {
            goalField(label: "goal_name".localized) {
                TextField("goal_name_example".localized, text: $title)
                    .textInputAutocapitalization(.words)
                    .multilineTextAlignment(.trailing)
            }

            Divider().overlay(NightTheme.hair).padding(.leading, 16)

            goalField(label: "goal_target_amount".localized) {
                HStack(spacing: 8) {
                    TextField("0", text: $targetAmount)
                        .keyboardType(.decimalPad)
                        .multilineTextAlignment(.trailing)
                        .fontDesign(.rounded)
                        .onChange(of: targetAmount) { old, _ in formatTargetAmountInput(previous: old) }
                    Text(dataManager.user.currency == .uzs ? "so'm" : dataManager.user.currency.rawValue)
                        .foregroundStyle(NightTheme.secondaryLabel)
                }
                .frame(maxWidth: 180)
            }

            Divider().overlay(NightTheme.hair).padding(.leading, 16)

            goalField(label: "goal_deadline".localized) {
                DatePicker("", selection: $deadline, in: Date()..., displayedComponents: .date)
                    .labelsHidden()
            }

            Divider().overlay(NightTheme.hair).padding(.leading, 16)

            goalField(label: "category".localized) {
                if dataManager.userCategories.isEmpty {
                    Text("goal_no_categories".localized)
                        .foregroundStyle(NightTheme.secondaryLabel)
                } else {
                    Menu {
                        ForEach(dataManager.userCategories) { category in
                            Button {
                                selectedCategory = category
                            } label: {
                                Text(category.name)
                            }
                        }
                    } label: {
                        HStack(spacing: 8) {
                            if let selectedCategory {
                                HeroIcon(systemName: selectedCategory.iconSystemName, size: 17)
                                    .foregroundStyle(selectedCategory.color)
                                Text(selectedCategory.name)
                                    .foregroundStyle(.primary)
                                    .lineLimit(1)
                            } else {
                                Text("goal_select_category".localized)
                                    .foregroundStyle(NightTheme.secondaryLabel)
                            }
                            HeroIcon("chevron-right", size: 14)
                                .foregroundStyle(Color(.tertiaryLabel))
                        }
                        .frame(minHeight: iOSDesignSystem.Size.minimumTapTarget)
                    }
                }
            }
        }
        .padding(.horizontal, 16)
        .budgetScrollCard(cornerRadius: 18)
    }

    private func goalField<Content: View>(
        label: String,
        @ViewBuilder content: () -> Content
    ) -> some View {
        HStack(spacing: 16) {
            Text(label)
                .font(.subheadline.weight(.medium))
            Spacer(minLength: 12)
            content()
        }
        .frame(minHeight: 58)
        .contentShape(Rectangle())
    }

    private func saveGoal() {
        guard canSave,
              let amount = AmountInputFormatter.parse(targetAmount),
              let categoryId = selectedCategory?.id else { return }

        let goal = SpendingGoal(
            title: title.trimmingCharacters(in: .whitespacesAndNewlines),
            targetAmount: amount,
            deadline: deadline,
            categoryId: categoryId
        )
        dataManager.addSpendingGoal(goal)
        // Fill in its progress now, so the row is right as soon as the sheet closes.
        if dataManager.updateSpendingGoalProgress().contains(goal.id) {
            onCompleted?(goal.title)
        }
        dismiss()
    }

    private func formatTargetAmountInput(previous: String) {
        let formatted = AmountInputFormatter.formatEditingText(targetAmount, previous: previous)
        if formatted != targetAmount {
            targetAmount = formatted
        }
    }
}

private struct BudgetEmptyState: View {
    let title: String
    let message: String
    var actionTitle: String?
    var action: (() -> Void)?

    var body: some View {
        NightEmptyState(title: title, message: message, actionTitle: actionTitle, action: action)
            .budgetScrollCard(cornerRadius: 18)
    }
}

#Preview {
    BudgetSettingsView()
}
