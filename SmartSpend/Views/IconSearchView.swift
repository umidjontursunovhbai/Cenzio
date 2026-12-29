import SwiftUI

/// Search over all category icons, opened by "+" in the category editor.
struct IconSearchView: View {
    let selected: String
    let tint: Color
    let onPick: (String) -> Void

    @Environment(\.dismiss) private var dismiss
    @State private var query = ""

    var body: some View {
        let results = CategoryIconCatalog.shared.search(query)
        NavigationStack {
            ScrollView {
                LazyVGrid(columns: IconTile.columns, spacing: iOSDesignSystem.Spacing.small) {
                    ForEach(results, id: \.self) { symbol in
                        IconTile(symbol: symbol, isSelected: symbol == selected, tint: tint) {
                            onPick(symbol)
                            dismiss()
                        }
                    }
                }
                .padding(iOSDesignSystem.Spacing.screenMargin)
            }
            .overlay {
                if results.isEmpty {
                    ContentUnavailableView {
                        Text(String(format: "exp_no_results_title_format".localized, query))
                    } description: {
                        Text("exp_no_results_search_body".localized)
                    }
                }
            }
            .background(NightGround())
            .navigationTitle("category_icon".localized)
            .navigationBarTitleDisplayMode(.inline)
            .searchable(
                text: $query,
                placement: .navigationBarDrawer(displayMode: .always),
                prompt: "icon_search".localized
            )
            .autocorrectionDisabled()
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("cancel".localized) { dismiss() }
                }
            }
        }
        .tint(NightTheme.accent)
    }
}

/// One icon in the category editor's grid and in the search.
struct IconTile: View {
    static let columns = Array(repeating: GridItem(.flexible(), spacing: iOSDesignSystem.Spacing.small), count: 6)

    let symbol: String
    let isSelected: Bool
    let tint: Color
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            CategoryIcon(symbol, size: 22)
                .foregroundStyle(isSelected ? tint : .primary)
                .frame(width: iOSDesignSystem.Size.minimumTapTarget, height: iOSDesignSystem.Size.minimumTapTarget)
                .liquidGlassSurface(RoundedRectangle(cornerRadius: iOSDesignSystem.Radius.small, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: iOSDesignSystem.Radius.small)
                        .stroke(isSelected ? tint : Color.clear, lineWidth: 1.5)
                )
        }
        .buttonStyle(.plain)
        .accessibilityLabel(CategoryIconCatalog.accessibilityName(symbol))
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }
}
