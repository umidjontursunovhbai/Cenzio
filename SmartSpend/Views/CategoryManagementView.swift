import SwiftUI

struct CategoryManagementView: View {
    @Environment(\.dismiss) private var dismiss
    @ObservedObject private var dataManager = DataManager.shared

    @State private var editorRoute: CategoryEditorRoute?
    @State private var pendingDeletion: UserCategory?

    var body: some View {
        List {
            if dataManager.userCategories.isEmpty {
                Text("category_none_yet".localized)
                    .foregroundStyle(.secondary)
            } else {
                ForEach(dataManager.userCategories) { category in
                    HStack(spacing: 12) {
                        IconChip(categoryIcon: category.iconSystemName, tint: category.color)
                        Text(category.name)
                            .alignmentGuide(.listRowSeparatorLeading) { $0[.leading] }
                        Spacer()
                        HeroIcon(systemName: "chevron.right")
                            .font(.caption)
                            .foregroundStyle(.tertiary)
                    }
                    .frame(minHeight: iOSDesignSystem.Size.minimumTapTarget)
                    .contentShape(Rectangle())
                    .accessibilityElement(children: .combine)
                    .accessibilityAddTraits(.isButton)
                    .onTapGesture {
                        editorRoute = .edit(category)
                    }
                    .swipeActions(edge: .trailing, allowsFullSwipe: true) {
                        // No destructive role: the row must stay until the confirm dialog says delete.
                        Button {
                            pendingDeletion = category
                        } label: {
                            HeroIconLabel(title: "delete".localized, systemName: "trash")
                        }
                        .tint(.red)
                    }
                    .swipeActions(edge: .leading) {
                        Button {
                            editorRoute = .edit(category)
                        } label: {
                            HeroIconLabel(title: "edit".localized, systemName: "pencil")
                        }
                        .tint(.orange)
                    }
                }
            }
            if !dataManager.missingDefaultCategories.isEmpty {
                Section {
                    Button("category_add_defaults".localized) {
                        withAnimation { dataManager.addMissingDefaultCategories() }
                    }
                    .foregroundStyle(NightTheme.accent)
                    .frame(minHeight: iOSDesignSystem.Size.minimumTapTarget)
                }
            }
        }
        .listStyle(.insetGrouped)
        .scrollContentBackground(.hidden)
        .background(NightGround())
        .navigationTitle("categories".localized)
        .navigationBarTitleDisplayMode(.large)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button {
                    editorRoute = .add
                } label: {
                    HeroIcon("plus", size: 21)
                        .iOSMinimumTapTarget()
                }
                .liquidGlassButtonStyle()
                .accessibilityLabel("category_new_title".localized)
            }
        }
        .sheet(item: $editorRoute) { route in
            CategoryEditorView(category: route.category)
                .presentationDetents([.large])
                .nightSheet()
        }
        .deleteSheet(
            pendingDeletion?.name ?? "",
            isPresented: Binding(
                get: { pendingDeletion != nil },
                set: { if !$0 { pendingDeletion = nil } }
            )
        ) {
            guard let category = pendingDeletion else { return }
            withAnimation { dataManager.deleteUserCategory(category) }
            Haptics.deleted()
        }
    }
}

private enum CategoryEditorRoute: Identifiable {
    case add
    case edit(UserCategory)

    var id: String {
        switch self {
        case .add:
            return "add"
        case .edit(let category):
            return category.id.uuidString
        }
    }

    var category: UserCategory? {
        switch self {
        case .add:
            return nil
        case .edit(let category):
            return category
        }
    }
}

// MARK: - Editor

struct CategoryEditorView: View {
    @Environment(\.dismiss) private var dismiss
    @ObservedObject private var dataManager = DataManager.shared

    let category: UserCategory?

    @State private var name: String
    @State private var iconSystemName: String
    @State private var selectedColorName: String
    @State private var showValidationError = false
    /// An icon from search, or an older one the grid does not have. It sits just before "+".
    @State private var extraIcon: String?
    /// Until the user picks an icon, a new category's icon follows its name.
    @State private var iconChosenByUser: Bool
    @State private var showingIconSearch = false

    init(category: UserCategory?) {
        self.category = category
        _name             = State(initialValue: category?.name ?? "")
        _iconSystemName   = State(initialValue: category?.iconSystemName ?? CategorySymbol.fallback)
        _selectedColorName = State(initialValue: category?.colorName ?? "systemBlue")
        _iconChosenByUser = State(initialValue: category != nil)
        let current = category.map { CategorySymbol.name(for: $0.iconSystemName) }
        _extraIcon = State(initialValue: current.flatMap { CategoryIconCatalog.gridIcons.contains($0) ? nil : $0 })
    }

    private var selectedColor: Color { color(for: selectedColorName) }
    private var isEditing: Bool { category != nil }

    var body: some View {
        NavigationStack {
            Form {
                // Name
                Section {
                    HStack(spacing: 12) {
                        // Live preview of the chosen icon and color.
                        CategoryIcon(iconSystemName, size: 20)
                            .foregroundStyle(selectedColor)
                            .frame(width: 36, height: 36)
                            .background(selectedColor.opacity(0.15), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                            .accessibilityHidden(true)
                        TextField("category_name".localized, text: $name)
                            .textInputAutocapitalization(.words)
                            .onChange(of: name) { _, newName in
                                guard !iconChosenByUser else { return }
                                show(CategoryIconCatalog.shared.suggestion(for: newName) ?? CategorySymbol.fallback)
                            }
                    }
                }

                // Icon
                Section("category_icon".localized) {
                    iconGrid
                        .listRowInsets(EdgeInsets(top: iOSDesignSystem.Spacing.medium, leading: iOSDesignSystem.Spacing.screenMargin, bottom: iOSDesignSystem.Spacing.medium, trailing: iOSDesignSystem.Spacing.screenMargin))
                }

                // Color
                Section("category_color".localized) {
                    colorGrid
                        .listRowInsets(EdgeInsets(top: iOSDesignSystem.Spacing.medium, leading: iOSDesignSystem.Spacing.screenMargin, bottom: iOSDesignSystem.Spacing.medium, trailing: iOSDesignSystem.Spacing.screenMargin))
                }
            }
            .scrollContentBackground(.hidden)
            .background(NightGround())
            .navigationTitle((isEditing ? "category_edit_title" : "category_new_title").localized)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("cancel".localized) { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button(isEditing ? "save".localized : "add".localized) {
                        saveCategory()
                    }
                    .fontWeight(.semibold)
                    .disabled(name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
            }
            .sheet(isPresented: $showingIconSearch) {
                IconSearchView(selected: CategorySymbol.name(for: iconSystemName), tint: selectedColor) { pick($0) }
                    .presentationDetents([.large])
                    .nightSheet()
            }
            .alert("category_invalid_name".localized, isPresented: $showValidationError) {
                Button("ok".localized, role: .cancel) { }
            } message: {
                Text("category_unique_name".localized)
            }
        }
    }

    // MARK: - Grids

    private var iconGrid: some View {
        // 35 icons and "+": 6 full rows of 6.
        LazyVGrid(columns: IconTile.columns, spacing: iOSDesignSystem.Spacing.small) {
            ForEach(CategoryIconCatalog.grid(extra: extraIcon), id: \.self) { symbol in
                IconTile(symbol: symbol, isSelected: CategorySymbol.name(for: iconSystemName) == symbol, tint: selectedColor) {
                    pick(symbol)
                }
            }
            IconTile(symbol: "plus", isSelected: false, tint: selectedColor) { showingIconSearch = true }
                .accessibilityLabel("icon_search".localized)
        }
    }

    private func pick(_ symbol: String) {
        iconChosenByUser = true
        // Tapping the icon the category already has keeps the name it was stored with.
        guard symbol != CategorySymbol.name(for: iconSystemName) else { return }
        show(symbol)
    }

    private func show(_ symbol: String) {
        iconSystemName = symbol
        if !CategoryIconCatalog.gridIcons.contains(symbol) {
            extraIcon = symbol
        } else if symbol == CategoryIconCatalog.gridIcons.last {
            // The extra icon sits in this one's place.
            extraIcon = nil
        }
    }

    private var colorGrid: some View {
        // 7 columns; the selected color gets a ring.
        let columns = Array(repeating: GridItem(.flexible(), spacing: 4), count: 7)
        return LazyVGrid(columns: columns, spacing: iOSDesignSystem.Spacing.medium) {
            ForEach(UserCategory.presetColors, id: \.self) { colorName in
                let isSelected = selectedColorName == colorName
                Button { selectedColorName = colorName } label: {
                    Circle()
                        .fill(color(for: colorName))
                        .frame(width: 30, height: 30)
                        .padding(4)
                        .overlay {
                            Circle().strokeBorder(isSelected ? color(for: colorName) : .clear, lineWidth: 2)
                        }
                        .frame(width: iOSDesignSystem.Size.minimumTapTarget, height: iOSDesignSystem.Size.minimumTapTarget)
                        .contentShape(Circle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel(UserCategory.colorAccessibilityName(colorName))
                .accessibilityAddTraits(isSelected ? .isSelected : [])
            }
        }
    }

    // MARK: - Helpers

    private func color(for name: String) -> Color { UserCategory.color(named: name) }

    private func saveCategory() {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }

        let isDuplicate = dataManager.userCategories.contains {
            $0.name.lowercased() == trimmed.lowercased() && $0.id != category?.id
        }
        guard !isDuplicate else { showValidationError = true; return }

        if var updated = category {
            updated.name = trimmed
            updated.iconSystemName = iconSystemName
            updated.colorName = selectedColorName
            dataManager.updateUserCategory(updated)
        } else {
            let new = UserCategory(name: trimmed, iconSystemName: iconSystemName, colorName: selectedColorName)
            dataManager.addUserCategory(new)
        }
        dismiss()
    }
}

#Preview {
    NavigationStack {
        CategoryManagementView()
    }
}
