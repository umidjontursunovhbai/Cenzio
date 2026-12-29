import SwiftUI

struct MonthlySalaryView: View {
    @Environment(\.dismiss) private var dismiss
    @ObservedObject private var dataManager = DataManager.shared
    @State private var selectedYear: Int
    @State private var selectedMonth: Int
    @State private var salaryAmount: String = ""
    @State private var monthDirection = StepDirection()
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    init(year: Int? = nil, month: Int? = nil) {
        let cal = Calendar.current
        let now = Date()
        _selectedYear  = State(initialValue: year  ?? cal.component(.year,  from: now))
        _selectedMonth = State(initialValue: month ?? cal.component(.month, from: now))
    }

    // MARK: - Computed

    private var monthYearLabel: String {
        var c = DateComponents()
        c.year = selectedYear; c.month = selectedMonth; c.day = 1
        guard let date = Calendar.current.date(from: c) else { return "" }
        return date.formatted(.dateTime.month(.wide).year().locale(.app))
    }

    private var displayAmount: String {
        salaryAmount.isEmpty ? "0" : salaryAmount
    }

    // MARK: - Body

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {

                // Month navigator
                HStack {
                    Button { stepMonth(by: -1) } label: {
                        HeroIcon(systemName: "chevron.left")
                            .fontWeight(.semibold)
                            .frame(width: 44, height: 44)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(PressEffectButtonStyle())
                    .foregroundStyle(.tint)
                    .accessibilityLabel("previous_month".localized)

                    ZStack {
                        Text(monthYearLabel)
                            .font(.headline)
                            .id(monthYearLabel)
                            .transition(StepSlide(direction: monthDirection, reduceMotion: reduceMotion))
                    }
                    .frame(maxWidth: .infinity)

                    Button { stepMonth(by: 1) } label: {
                        HeroIcon(systemName: "chevron.right")
                            .fontWeight(.semibold)
                            .frame(width: 44, height: 44)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(PressEffectButtonStyle())
                    .foregroundStyle(.tint)
                    .accessibilityLabel("next_month".localized)
                }
                .padding(.horizontal)
                .padding(.vertical, 8)

                Divider()

                // Amount display
                // Belongs to the month, so it slides with it; typed digits appear at once.
                ZStack {
                    HStack(alignment: .firstTextBaseline, spacing: 6) {
                        Text(displayAmount)
                            .font(NightTheme.display(64, weight: .heavy, relativeTo: .largeTitle))
                            .monospacedDigit()
                            .foregroundStyle(salaryAmount.isEmpty ? NightTheme.secondaryLabel : .primary)
                            .lineLimit(1)
                            .minimumScaleFactor(0.4)
                        Text(dataManager.user.currency == .uzs ? "so'm" : dataManager.user.currency.rawValue)
                            .font(NightTheme.display(28, weight: .semibold, relativeTo: .title2))
                            .foregroundStyle(NightTheme.secondaryLabel)
                            .fixedSize()
                    }
                    .id(monthYearLabel)
                    .transition(StepSlide(direction: monthDirection, reduceMotion: reduceMotion))
                }
                .padding(.horizontal)
                .accessibilityElement(children: .combine)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 20)

                Divider()

                // Built-in number pad — no system keyboard, sheet never expands
                SalaryNumberPad(amount: $salaryAmount, allowsDecimal: dataManager.user.currency != .uzs)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 12)
            }
            .navigationTitle("monthly_salary_title".localized)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("cancel".localized) { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button("save".localized) {
                        saveSalary()
                        dismiss()
                    }
                    .fontWeight(.semibold)
                    .disabled(salaryAmount.isEmpty || AmountInputFormatter.parse(salaryAmount) == nil)
                }
            }
            .onAppear { loadExistingSalary() }
        }
    }

    // MARK: - Helpers

    private func stepMonth(by delta: Int) {
        var m = selectedMonth + delta
        var y = selectedYear
        if m > 12 { m = 1;  y += 1 }
        if m < 1  { m = 12; y -= 1 }
        monthDirection.isForward = delta > 0
        withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .snappy(duration: 0.3)) {
            selectedMonth = m
            selectedYear  = y
            loadExistingSalary()
        }
    }

    private func loadExistingSalary() {
        if let existing = dataManager.monthlySalaries.first(where: {
            $0.year == selectedYear && $0.month == selectedMonth
        }) {
            salaryAmount = AmountInputFormatter.formatValue(existing.amount)
        } else {
            salaryAmount = ""
        }
    }

    private func saveSalary() {
        guard let amount = AmountInputFormatter.parse(salaryAmount) else { return }
        dataManager.setSalaryForMonth(year: selectedYear, month: selectedMonth, amount: amount)
    }
}

// MARK: - Number Pad

private struct SalaryNumberPad: View {
    @Binding var amount: String
    /// UZS has no minor unit, so its "." key stays blank.
    var allowsDecimal = true

    private let rows: [[String]] = [
        ["1", "2", "3"],
        ["4", "5", "6"],
        ["7", "8", "9"],
        [".", "0",  "⌫"]
    ]

    var body: some View {
        VStack(spacing: 8) {
            ForEach(rows, id: \.self) { row in
                HStack(spacing: 8) {
                    ForEach(row, id: \.self) { key in
                        if key == "." && !allowsDecimal {
                            Color.clear.frame(maxWidth: .infinity).frame(height: 58)
                                .accessibilityHidden(true)
                        } else {
                        Button { tap(key) } label: {
                            Group {
                                if key == "⌫" {
                                    HeroIcon(systemName: "delete.left", size: 26)
                                } else {
                                    Text(key)
                                        .font(.system(size: 28, weight: .regular))
                                }
                            }
                            .frame(maxWidth: .infinity)
                            .frame(height: 58)
                            .background(NightTheme.glassFill, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                            .foregroundStyle(.primary)
                        }
                        .buttonStyle(PressEffectButtonStyle())
                        .accessibilityLabel(key == "⌫" ? "delete".localized : key)
                        }
                    }
                }
            }
        }
    }

    private func tap(_ key: String) {
        switch key {
        case "⌫":
            if !amount.isEmpty { amount.removeLast() }
        case ".":
            guard !amount.contains(".") else { return }
            amount = amount.isEmpty ? "0." : amount + "."
        default:
            // Block leading zeros
            if amount == "0" { amount = key; return }
            // Limit to 2 decimal places
            if let dot = amount.firstIndex(of: ".") {
                let decimals = amount.distance(from: amount.index(after: dot), to: amount.endIndex)
                guard decimals < 2 else { return }
            }
            amount += key
        }

        amount = AmountInputFormatter.formatEditingText(amount)
    }
}
