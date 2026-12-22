import SwiftUI

// MARK: - Region grouping

private enum CurrencyRegion: String, CaseIterable {
    case major
    case asian
    case middleEast
    case european
    case african
    case latinAmerica
    case other

    var currencies: [Currency] {
        switch self {
        case .major:        return [.usd, .eur, .gbp, .jpy, .cny, .aud, .cad, .chf, .inr, .brl]
        case .asian:        return [.uzs, .krw, .sgd, .hkd, .twd, .thb, .myr, .idr, .php, .vnd]
        case .middleEast:   return [.aed, .sar, .ils, .try_, .egp, .irr]
        case .european:     return [.rub, .pln, .sek, .nok, .dkk, .czk, .huf, .ron, .bgn]
        case .african:      return [.zar, .ngn, .kes, .etb, .ghs]
        case .latinAmerica: return [.mxn, .ars, .clp, .cop, .pen]
        case .other:        return [.nzd]
        }
    }
}

// MARK: - Main View

struct CurrencySelectionView: View {
    @ObservedObject private var dataManager = DataManager.shared
    @Environment(\.dismiss) private var dismiss
    @State private var selectedCurrency: Currency
    @State private var searchText = ""

    init() {
        self._selectedCurrency = State(initialValue: DataManager.shared.user.currency)
    }

    private var searchResults: [Currency] {
        let query = searchText.lowercased()
        return Currency.allCases.filter {
            $0.rawValue.lowercased().contains(query) ||
            $0.name.lowercased().contains(query) ||
            $0.localizedName.lowercased().contains(query)
        }
    }

    private func select(_ currency: Currency) {
        selectedCurrency = currency
        dataManager.updateCurrency(currency)
        dismiss()
    }

    var body: some View {
        Group { // pushed from Settings: its stack gives the back button
            List {
                if searchText.isEmpty {
                    // The checked currency first, so it is always visible.
                    Section("currency_selected_section".localized) {
                        CurrencyRowView(currency: selectedCurrency, isSelected: true, onTap: { select(selectedCurrency) })
                    }
                    ForEach(CurrencyRegion.allCases.filter { region in region.currencies.contains { $0 != selectedCurrency } }, id: \.self) { region in
                        Section("currency_region_\(region.rawValue)".localized) {
                            ForEach(region.currencies.filter { $0 != selectedCurrency }, id: \.self) { currency in
                                CurrencyRowView(
                                    currency: currency,
                                    isSelected: selectedCurrency == currency,
                                    onTap: { select(currency) }
                                )
                            }
                        }
                    }
                } else {
                    ForEach(searchResults, id: \.self) { currency in
                        CurrencyRowView(
                            currency: currency,
                            isSelected: selectedCurrency == currency,
                            onTap: { select(currency) }
                        )
                    }
                }
            }
            .listStyle(.insetGrouped)
            .scrollContentBackground(.hidden)
            .background(NightGround())
            .navigationTitle("currency".localized)
            .navigationBarTitleDisplayMode(.inline)
            .searchable(
                text: $searchText,
                placement: .navigationBarDrawer(displayMode: .always),
                prompt: "currency_search".localized
            )
        }
        .tint(NightTheme.accent)
    }
}

private extension Currency {
    /// `name` is English only; the system knows the other languages.
    var localizedName: String {
        guard AppLanguage.current != .english else { return name }
        return Locale(identifier: AppLanguage.current.rawValue).localizedString(forCurrencyCode: rawValue)?.capitalizedFirst ?? name
    }
}

// MARK: - Row

struct CurrencyRowView: View {
    let currency: Currency
    let isSelected: Bool
    let onTap: () -> Void

    var body: some View {
        Button(action: onTap) {
            HStack {
                Text(currency.flag)
                    .font(.title3)

                Text(currency.localizedName)
                    .foregroundStyle(.primary)

                Spacer()

                Text(currency.rawValue)
                    .foregroundStyle(NightTheme.secondaryLabel)

                if isSelected {
                    HeroIcon(systemName: "checkmark")
                        .fontWeight(.semibold)
                        .foregroundStyle(.tint)
                }
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .listRowBackground(NightTheme.glassFill)
        .listRowSeparatorTint(NightTheme.hair)
    }
}

#Preview {
    CurrencySelectionView()
}
