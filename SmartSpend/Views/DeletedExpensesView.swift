import SwiftUI

struct DeletedExpensesView: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @ObservedObject private var dataManager = DataManager.shared
    @Environment(\.dismiss) private var dismiss
    @State private var searchText = ""
    @State private var pendingPermanentDelete: ArchivedExpense?
    /// The row swiped open, if any.
    @State private var openRow: UUID?

    private var filteredDeletedExpenses: [ArchivedExpense] {
        let sorted = dataManager.deletedExpenses.sorted { $0.archivedDate > $1.archivedDate }
        let query = searchText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !query.isEmpty else { return sorted }
        return sorted.filter { $0.title.range(of: query, options: [.caseInsensitive, .diacriticInsensitive]) != nil }
    }

    var body: some View {
        let items = filteredDeletedExpenses
        Group { // pushed from Settings or Expenses: their stack gives the back button
            List {
                if items.isEmpty {
                    Group {
                        if searchText.isEmpty {
                            ContentUnavailableView {
                                HeroIconLabel(title: "no_deleted_expenses".localized, systemName: "archivebox")
                            } description: {
                                Text("exp_deleted_empty_body".localized)
                            }
                        } else {
                            ContentUnavailableView.search(text: searchText)
                        }
                    }
                    .listRowBackground(Color.clear)
                } else {
                    Section {
                        ForEach(items) { expense in
                            DeletedExpenseRowView(deletedExpense: expense)
                                // Delete sits at the edge, Restore next to the row.
                                .rowSwipe(expense.id, open: $openRow, actions: [
                                    RowSwipeAction(title: "restore_button".localized, icon: "arrow-uturn-left", isQuiet: true) {
                                        withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .snappy) { dataManager.restoreExpense(expense) }
                                    },
                                    RowSwipeAction(title: "delete_button".localized, icon: "trash") { pendingPermanentDelete = expense },
                                ])
                                .contextMenu {
                                    Button {
                                        withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .snappy) { dataManager.restoreExpense(expense) }
                                    } label: {
                                        Label("restore_button".localized, systemImage: "arrow.uturn.backward")
                                    }
                                    Button(role: .destructive) {
                                        pendingPermanentDelete = expense
                                    } label: {
                                        Label("delete_button".localized, systemImage: "trash")
                                    }
                                }
                        }
                    } footer: {
                        Text("exp_deleted_footer".localized)
                            .foregroundStyle(NightTheme.secondaryLabel)
                    }
                    .listRowBackground(NightTheme.glassFill)
                }
            }
            .listStyle(.insetGrouped)
            .closesRowSwipeOnScroll($openRow)
            .listRowSeparatorTint(NightTheme.hair)
            .scrollContentBackground(.hidden)
            .background(NightGround())
            .searchable(
                text: $searchText,
                placement: .navigationBarDrawer(displayMode: .always),
                prompt: "search_deleted_expenses".localized
            )
            .navigationTitle("deleted_expenses_title".localized)
            .navigationBarTitleDisplayMode(.large)
            // Permanent deletion can't be undone, so it always asks first.
            .deleteSheet(
                "exp_delete_forever_title".localized,
                message: "exp_delete_forever_message".localized,
                button: "delete_button".localized,
                isPresented: Binding(
                    get: { pendingPermanentDelete != nil },
                    set: { if !$0 { pendingPermanentDelete = nil } }
                )
            ) {
                guard let expense = pendingPermanentDelete else { return }
                withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .snappy) { dataManager.permanentlyDeleteExpense(expense) }
                Haptics.deleted()
            }
            // The row waits open while the question is on screen.
            .onChange(of: pendingPermanentDelete == nil) { _, answered in if answered { openRow = nil } }
        }
    }
}

struct DeletedExpenseRowView: View {
    let deletedExpense: ArchivedExpense
    @ObservedObject private var dataManager = DataManager.shared

    var body: some View {
        let category = dataManager.resolveCategory(id: deletedExpense.categoryId)
        let days = dataManager.getDaysRemainingForExpense(deletedExpense)
        HStack(spacing: iOSDesignSystem.Spacing.medium) {
            IconChip(categoryIcon: category.iconSystemName, tint: NightTheme.accent)
                .opacity(0.7)

            VStack(alignment: .leading, spacing: 2) {
                Text(deletedExpense.title.isEmpty ? "exp_untitled".localized : deletedExpense.title)
                    .alignmentGuide(.listRowSeparatorLeading) { d in d[.leading] }
                    .font(.body.weight(.medium))
                    .lineLimit(1)
                Text(category.name + " · " + deletedExpense.date.formatted(Date.FormatStyle(date: .abbreviated, time: .omitted, locale: .app)))
                    .font(.footnote)
                    .foregroundStyle(NightTheme.secondaryLabel)
                    .lineLimit(1)
            }

            Spacer(minLength: iOSDesignSystem.Spacing.small)

            VStack(alignment: .trailing, spacing: 2) {
                Text(CurrencyFormatter.format(deletedExpense.amount, currency: dataManager.user.currency))
                    .font(.body.weight(.semibold))
                    .monospacedDigit()
                    .foregroundStyle(NightTheme.secondaryLabel)
                Text(days > 0 ? "exp_days_left_format".localized(count: days) : "expired".localized)
                    .font(.caption2)
                    .foregroundStyle(days <= 7 ? NightTheme.statusRed : NightTheme.secondaryLabel)
            }
        }
        .accessibilityElement(children: .combine)
    }
}

#Preview {
    DeletedExpensesView()
}
