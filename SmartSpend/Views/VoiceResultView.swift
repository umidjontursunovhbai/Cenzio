import SwiftUI

/// Every expense from one voice input, prepared by the AI as separate drafts.
struct VoiceExpenseBatch: Identifiable {
    let id = UUID()
    let items: [VoiceExpensePrefill]
}

/// One editable draft of the batch. Mirrors the rules of `AddExpenseView`.
private struct VoiceBatchRow: Identifiable {
    let id: UUID
    let currency: String?
    let dateExpression: String?
    let needsDateConfirmation: Bool
    var title: String
    var amount: String
    var categoryID: UUID?
    var date: Date

    init(prefill: VoiceExpensePrefill, now: Date, categoryIDs: Set<UUID>) {
        id = prefill.id
        currency = prefill.currency
        dateExpression = prefill.dateExpression
        title = prefill.title
        amount = prefill.amount.map { AmountInputFormatter.formatValue($0, maxFractionDigits: AddExpenseDraft.maxFractionDigits) } ?? ""
        categoryID = prefill.categoryID.flatMap { categoryIDs.contains($0) ? $0 : nil }
        date = AddExpenseDraft.date(onDayOf: prefill.date, timeFrom: now)
        needsDateConfirmation = prefill.requiresDateConfirmation || prefill.date > AddExpenseDraft.latestAllowedDate(now: now)
    }

    func canSave(categoryIDs: Set<UUID>, ledgerCurrency: String) -> Bool {
        AddExpenseDraft.canSave(title: title, amount: amount, categoryID: categoryID,
                                availableCategoryIDs: categoryIDs,
                                currencyMatches: currency == ledgerCurrency)
    }

    /// Why this draft cannot be saved yet, or nil when it can.
    func problem(categoryIDs: Set<UUID>, ledgerCurrency: String) -> String? {
        if currency != ledgerCurrency { return "voice_result_other_currency".localized }
        if AddExpenseDraft.normalizedTitle(title).isEmpty || AddExpenseDraft.validAmount(amount) == nil {
            return "voice_result_need_title".localized
        }
        if categoryID.map({ !categoryIDs.contains($0) }) ?? true { return "voice_result_need_category".localized }
        return nil
    }
}

private enum VoiceResultField: Hashable {
    case title(UUID)
    case amount(UUID)
}

/// The voice result page: every draft of one voice input on one full-screen page, in the
/// Add Expense night look, saved together with one button.
struct VoiceResultView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var typeSize
    @ObservedObject private var dataManager = DataManager.shared
    @State private var rows: [VoiceBatchRow]
    @State private var isSaving = false
    @State private var saved = false
    @State private var saveError: String?
    @State private var showingCategoryManagement = false
    @FocusState private var focusedField: VoiceResultField?
    private let calendar = Calendar.current

    init(batch: VoiceExpenseBatch) {
        let now = Date()
        let categoryIDs = Set(DataManager.shared.userCategories.map(\.id))
        _rows = State(initialValue: batch.items.map { VoiceBatchRow(prefill: $0, now: now, categoryIDs: categoryIDs) })
    }

    private var categoryIDs: Set<UUID> { Set(dataManager.userCategories.map(\.id)) }
    private var ledgerCurrency: String { dataManager.user.currency.rawValue }

    private var canSaveAll: Bool {
        !isSaving && !saved && !rows.isEmpty
            && rows.allSatisfy { $0.canSave(categoryIDs: categoryIDs, ledgerCurrency: ledgerCurrency) }
    }

    private var total: Double {
        rows.compactMap { AddExpenseDraft.validAmount($0.amount) }.reduce(0, +)
    }

    private var pageTitle: String {
        rows.count == 1 ? "voice_result_title_one".localized
            : String(format: "voice_result_title_format".localized, rows.count)
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 12) {
                    StreetSectionHeader(title: "voice_result_header".localized, figure: .cyclist)
                        .padding(.horizontal, 4)
                        .padding(.top, 8)

                    ForEach($rows) { $row in
                        let index = rows.firstIndex { $0.id == row.id } ?? 0
                        VoiceResultCard(
                            row: $row,
                            number: index + 1,
                            problem: row.problem(categoryIDs: categoryIDs, ledgerCurrency: ledgerCurrency),
                            focusedField: $focusedField,
                            onRemove: { remove(row.id) },
                            onCreateCategory: { showingCategoryManagement = true }
                        )
                        .transition(.opacity.combined(with: .scale(scale: 0.97)))
                    }

                    Text("voice_result_note".localized)
                        .font(.footnote)
                        .foregroundStyle(NightTheme.secondaryLabel)
                        .frame(maxWidth: .infinity)
                        .multilineTextAlignment(.center)
                        .padding(.top, 4)
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 16)
            }
            .background(NightGround())
            .safeAreaInset(edge: .bottom, spacing: 0) { saveBar }
            .scrollDismissesKeyboard(.interactively)
            .scrollIndicators(.hidden)
            .navigationTitle(pageTitle)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("cancel".localized) { dismiss() }
                        .foregroundStyle(.tint)
                        .accessibilityIdentifier("voice.batch.cancel")
                }
                ToolbarItemGroup(placement: .keyboard) {
                    Spacer()
                    Button("done".localized) { focusedField = nil }
                }
            }
            .onChange(of: rows.isEmpty) { _, isEmpty in
                if isEmpty && !saved { dismiss() }
            }
            .sheet(isPresented: $showingCategoryManagement) {
                NavigationStack {
                    CategoryManagementView()
                }
            }
            .alert("voice_result_not_saved".localized, isPresented: Binding(get: { saveError != nil }, set: { if !$0 { saveError = nil } })) {
                Button("ok".localized) { saveError = nil }
            } message: { Text(saveError ?? "") }
        }
    }

    /// Same bottom bar as Add Expense: total, mini city, then the Save capsule.
    private var saveBar: some View {
        VStack(spacing: 0) {
            HStack {
                Text("voice_result_total".localized)
                    .foregroundStyle(NightTheme.secondaryLabel)
                Spacer()
                Text(CurrencyFormatter.formatFull(total, currency: dataManager.user.currency))
                    .fontWeight(.semibold)
                    .monospacedDigit()
            }
            .font(.subheadline)
            .padding(.horizontal, 28)
            .padding(.top, 10)
            .accessibilityElement(children: .combine)

            if !typeSize.isAccessibilitySize {
                SkylineBandView(litDays: litDays, today: calendar.component(.day, from: Date()),
                                parkedTaxi: true, glow: saved ? 1 : 0)
                    .frame(height: focusedField == nil ? 100 : 64)
                    .animation(reduceMotion ? nil : .snappy(duration: 0.25), value: focusedField == nil)
            }
            Button(String(format: "voice_result_save_all_format".localized, rows.count), action: saveAll)
                .buttonStyle(PrimaryCapsuleButtonStyle())
                .disabled(!canSaveAll && !saved)
                .accessibilityIdentifier("voice.batch.save")
                .padding(.horizontal, 28)
                .padding(.top, typeSize.isAccessibilitySize ? 12 : 0)
                .padding(.bottom, 10)
        }
        .background(NightGround())
    }

    /// Days of this month with expenses, plus today once the batch is saved.
    private var litDays: Set<Int> {
        let now = Date()
        var days = Set(dataManager.expenses
            .filter { calendar.isDate($0.date, equalTo: now, toGranularity: .month) }
            .map { calendar.component(.day, from: $0.date) })
        if saved { days.insert(calendar.component(.day, from: now)) }
        return days
    }

    private func remove(_ id: UUID) {
        withAnimation(reduceMotion ? nil : .snappy) {
            rows.removeAll { $0.id == id }
        }
    }

    private func saveAll() {
        guard canSaveAll else { return }
        isSaving = true
        defer { isSaving = false }
        focusedField = nil
        let latest = AddExpenseDraft.latestAllowedDate()
        // Saved one by one: a failure keeps the unsaved drafts on screen, and each draft's
        // stable UUID makes a retry skip the ones that were already stored.
        var stored = 0
        for row in rows {
            guard let amount = AddExpenseDraft.validAmount(row.amount), let categoryID = row.categoryID else {
                withAnimation(reduceMotion ? nil : .snappy) { rows.removeFirst(stored) }
                return
            }
            var expense = Expense(title: AddExpenseDraft.normalizedTitle(row.title), amount: amount,
                                  categoryId: categoryID, date: min(row.date, latest))
            expense.id = row.id
            do {
                try dataManager.addReviewedVoiceExpense(expense, currency: row.currency ?? "")
            } catch {
                withAnimation(reduceMotion ? nil : .snappy) { rows.removeFirst(stored) }
                saveError = error.localizedDescription
                return
            }
            stored += 1
        }
        // Like Add Expense: one more window lights, then the page closes.
        withAnimation(reduceMotion ? nil : .easeOut(duration: 0.5)) { saved = true }
        DispatchQueue.main.asyncAfter(deadline: .now() + (reduceMotion ? 0.3 : 0.7)) {
            dismiss()
        }
    }
}

/// One draft as a glass card: title, amount, category, date, and a remove button.
private struct VoiceResultCard: View {
    @Binding var row: VoiceBatchRow
    let number: Int
    let problem: String?
    var focusedField: FocusState<VoiceResultField?>.Binding
    let onRemove: () -> Void
    let onCreateCategory: () -> Void
    @ObservedObject private var dataManager = DataManager.shared

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text(String(format: "voice_result_item_format".localized, number))
                    .font(.caption)
                    .textCase(.uppercase)
                    .foregroundStyle(NightTheme.secondaryLabel)
                Spacer()
                Button(action: onRemove) {
                    HeroIcon(systemName: "trash")
                        .foregroundStyle(NightTheme.secondaryLabel)
                        .frame(width: 44, height: 36)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .padding(.trailing, -12)
                .accessibilityLabel(String(format: "voice_result_remove_format".localized, number))
                .accessibilityIdentifier("voice.batch.remove.\(number - 1)")
            }
            .padding(.top, 6)

            TextField("expense_title_placeholder".localized, text: $row.title)
                .textFieldStyle(.plain)
                .font(.body)
                .focused(focusedField, equals: .title(row.id))
                .submitLabel(.next)
                .onSubmit { focusedField.wrappedValue = .amount(row.id) }
                .frame(minHeight: 44)

            divider

            HStack {
                Text(dataManager.user.currency.symbol)
                    .foregroundStyle(.secondary)
                TextField("0", text: $row.amount)
                    .keyboardType(.decimalPad)
                    .textFieldStyle(.plain)
                    .monospacedDigit()
                    .focused(focusedField, equals: .amount(row.id))
                    .onChange(of: row.amount) { oldValue, newValue in
                        let formatted = AmountInputFormatter.formatEditingText(newValue, previous: oldValue,
                                                                               maxFractionDigits: AddExpenseDraft.maxFractionDigits)
                        if formatted != newValue { row.amount = formatted }
                    }
            }
            .frame(minHeight: 44)

            divider

            CategoryMenuRow(categories: dataManager.userCategories, selectedID: $row.categoryID,
                            onCreate: onCreateCategory)
                .frame(minHeight: 44)

            divider

            DatePicker("column_date".localized, selection: $row.date,
                       in: ...AddExpenseDraft.latestAllowedDate(), displayedComponents: .date)
                .frame(minHeight: 44)

            if row.needsDateConfirmation, let phrase = row.dateExpression {
                Text(String(format: "voice_check_date_format".localized, phrase))
                    .font(.footnote)
                    .foregroundStyle(.orange)
                    .padding(.bottom, 6)
            }
            if let problem {
                Text(problem)
                    .font(.footnote)
                    .foregroundStyle(.orange)
                    .padding(.bottom, 6)
            }
        }
        .padding(.horizontal, 16)
        .padding(.bottom, 6)
        .nightGroup()
        .overlay {
            if problem != nil {
                RoundedRectangle(cornerRadius: 22, style: .continuous)
                    .stroke(Color.orange.opacity(0.55), lineWidth: 1)
            }
        }
    }

    private var divider: some View {
        Rectangle().fill(NightTheme.hair).frame(height: 1)
    }
}
