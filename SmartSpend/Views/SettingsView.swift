import SwiftUI
import StoreKit
import WidgetKit

/// Settings as a plain native grouped list over the still night city: account, money,
/// app preferences, the user's data, and help. Street figures stand on the account
/// card and on three section headers (up to 5 per screen, see DESIGN.md).
struct SettingsView: View {
    @ObservedObject private var dataManager = DataManager.shared
    @ObservedObject private var appleAccount = AppleAccountStore.shared

    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.dynamicTypeSize) private var typeSize
    @State private var showingRate = false

    @State private var showingMonthlySalary = false
    @State private var showingCurrencySelection = false
    @State private var showingDeletedExpenses = false
    @State private var showingDataExport = false
    @State private var showingDataImport = false
    @State private var showingBudgetGoals = false
    @State private var showingAccount = false
    @State private var showingPrivacyPolicy = false
    @State private var showingClearData = false
    @State private var showingNotifications = false
    @AppStorage(AppearanceMode.storageKey) private var appearance = AppearanceMode.system
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// When the stars started to fly, for a moment after the moon came up.
    @State private var starsStart: Date?

    private var currency: Currency { dataManager.user.currency }
    private var salary: Double { dataManager.getCurrentMonthSalary() }

    var body: some View {
        NavigationStack {
            List {
                Group {
                accountSection
                moneySection
                appSection
                dataSection
                clearDataSection
                helpSection
                }
                .listRowBackground(SettingsRowGround())
                .listRowSeparatorTint(NightTheme.hair)
                versionFooter
            }
            .listStyle(.insetGrouped)
            .scrollContentBackground(.hidden)
            .background { cityBackground }
            .navigationTitle("settings".localized)
            .navigationBarTitleDisplayMode(.large)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) { SkyButton(turn: turnSky) }
            }
            .navigationDestination(isPresented: $showingPrivacyPolicy) { PrivacyPolicyView() }
            .navigationDestination(isPresented: $showingAccount) { AccountView() }
            .sheet(isPresented: $showingMonthlySalary) {
                MonthlySalaryView()
                    .presentationDetents([.fraction(0.65), .large])
                    .presentationDragIndicator(.visible)
                    .nightSheet()
            }
            .navigationDestination(isPresented: $showingCurrencySelection) { CurrencySelectionView() }
            .navigationDestination(isPresented: $showingDeletedExpenses) { DeletedExpensesView() }
            .navigationDestination(isPresented: $showingDataExport) { DataExportView() }
            .navigationDestination(isPresented: $showingDataImport) { DataImportView() }
            .navigationDestination(isPresented: $showingBudgetGoals) { BudgetSettingsView() }
            .navigationDestination(isPresented: $showingClearData) { ClearDataView() }
            .navigationDestination(isPresented: $showingNotifications) { NotificationSettingsView() }
        }
        .task(id: starsStart) {
            guard starsStart != nil else { return }
            try? await Task.sleep(for: .seconds(FlyingStars.length))
            if !Task.isCancelled { starsStart = nil }
        }
    }

    /// The new theme opens from the button; after dark, stars fly behind the groups.
    private func turnSky(to mode: AppearanceMode, from point: CGPoint) {
        starsStart = nil
        guard !reduceMotion else {
            appearance = mode
            return
        }
        Task {
            await SkyReveal.open(from: point) {
                appearance = mode
                mode.apply()
            }
            if mode == .dark { starsStart = Date() }
        }
    }

    /// Dark mode: the dashboard's flat ink ground, no city (owner, 2026-11-27).
    /// Light mode: the still, blurred day city.
    @ViewBuilder
    private var cityBackground: some View {
        if colorScheme == .dark {
            NightTheme.ink
                .ignoresSafeArea()
                .accessibilityHidden(true)
                .overlay {
                    if let starsStart { FlyingStars(start: starsStart) }
                }
        } else {
            lightCityBackground
        }
    }

    /// Light mode: a faint blurred skyline band behind the large title that fades out
    /// before the first group, so groups sit on the plain grouped background.
    private var lightCityBackground: some View {
        ZStack(alignment: .top) {
            NightTheme.day
            NightCityView(page: .privacy, reduceMotion: true, showsOverlay: false)
                .aspectRatio(City.W / City.H, contentMode: .fill)
                .frame(height: 170, alignment: .bottom)
                .clipped()
                .blur(radius: 14)
                .opacity(0.35)
                .mask(LinearGradient(colors: [.black, .black.opacity(0)], startPoint: .center, endPoint: .bottom))
                .drawingGroup()
        }
        .ignoresSafeArea()
        .accessibilityHidden(true)
    }

    // MARK: - Account and iCloud

    private var accountSection: some View {
        let account = appleAccount.account
        let name = account?.fullName.flatMap { $0.isEmpty ? nil : $0 } ?? account?.email

        return Section {
            Button { showingAccount = true } label: {
                HStack(spacing: 14) {
                    avatar(for: name)
                    Text(AppleAccountDisplay.title(for: account))
                        .font(.headline)
                        .foregroundStyle(.primary)
                        .lineLimit(1)
                    Spacer(minLength: 8)
                    NavigationChevron()
                }
                .padding(.vertical, 6)
                .contentShape(Rectangle())
            }
            .accessibilityIdentifier("settings.account")
        }
    }

    private func avatar(for name: String?) -> some View {
        let dark = colorScheme == .dark
        let signedOut = appleAccount.account == nil
        let fill: Color = signedOut ? Color(.systemGray4) : (dark ? .white : OnboardingPalette.ink)
        let glyph: Color = signedOut ? .white : (dark ? OnboardingPalette.ink : .white)
        return ZStack {
            Circle().fill(fill)
            if let photo = ProfilePhoto.image(from: dataManager.user.photo) {
                Image(uiImage: photo)
                    .resizable()
                    .scaledToFill()
                    .clipShape(Circle())
            } else if let initial = name?.trimmingCharacters(in: .whitespaces).first {
                Text(String(initial).uppercased())
                    .font(OnboardingPalette.display(26))
                    .foregroundStyle(glyph)
            } else {
                Image(systemName: "person.fill")
                    .font(.system(size: 22, weight: .medium))
                    .foregroundStyle(glyph)
            }
        }
        .frame(width: 52, height: 52)
        .accessibilityHidden(true)
    }

    // MARK: - Money

    private var moneySection: some View {
        Section {
            moneySummary

            Button { showingMonthlySalary = true } label: {
                SettingsRow(symbol: "wallet.bifold", title: "monthly_salary".localized) {
                    Text(salary > 0 ? CurrencyFormatter.formatFull(salary, currency: currency) : "not_set".localized)
                        .monospacedDigit()
                        .foregroundStyle(NightTheme.secondaryLabel)
                }
            }
            .accessibilityIdentifier("settings.salary")

            Button { showingBudgetGoals = true } label: {
                SettingsRow(symbol: "chart.pie", title: "settings_budgets".localized) {
                    let active = dataManager.categoryBudgets.filter(\.isEnabled).count
                    if active > 0 {
                        Text(String(format: "settings_active_count".localized, active))
                            .foregroundStyle(NightTheme.secondaryLabel)
                    }
                }
            }

            NavigationLink(destination: CategoryManagementView()) {
                SettingsRow(symbol: "tag", title: "categories".localized) {
                    if !dataManager.userCategories.isEmpty {
                        Text("\(dataManager.userCategories.count)")
                            .monospacedDigit()
                            .foregroundStyle(NightTheme.secondaryLabel)
                    }
                }
            }
            .navigationLinkIndicatorVisibility(.hidden)

            Button { showingCurrencySelection = true } label: {
                SettingsRow(symbol: "dollarsign.circle", title: "currency".localized) {
                    Text(currency.rawValue).foregroundStyle(NightTheme.secondaryLabel)
                }
            }
        } header: {
            StreetSectionHeader(title: "settings_money".localized, figure: .cyclist, loops: true, lamp: true)
        }
    }

    /// This month at a glance: what is left of the income, a bar, and spent / income.
    /// Without an income it shows what was spent and asks for the income.
    private var moneySummary: some View {
        let spent = dataManager.getCurrentMonthExpensesTotal()
        let left = salary - spent
        let over = salary > 0 && left < 0
        let label = salary == 0 ? "settings_spent_this_month" : (over ? "settings_over_income" : "settings_left_this_month")
        return Button { showingMonthlySalary = true } label: {
            VStack(alignment: .leading, spacing: 6) {
                Text(label.localized)
                    .font(.footnote)
                    .foregroundStyle(over ? NightTheme.statusRed : NightTheme.secondaryLabel)
                // Over income: the amount over, without a minus, in red.
                DisplayAmount(amount: salary > 0 ? abs(left) : spent, currency: currency, size: 30,
                              color: over ? NightTheme.statusRed : .primary)
                if salary > 0 {
                    ProgressView(value: min(1, max(0, spent / salary)))
                        .tint(over ? NightTheme.statusRed : NightTheme.accent)
                    HStack {
                        Text(String(format: "settings_spent_amount".localized, CurrencyFormatter.formatFull(spent, currency: currency)))
                        Spacer(minLength: 8)
                        Text(String(format: "settings_income_amount".localized, CurrencyFormatter.formatFull(salary, currency: currency)))
                    }
                    .font(.footnote)
                    .monospacedDigit()
                    .foregroundStyle(NightTheme.secondaryLabel)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
                } else {
                    Text("settings_set_income_hint".localized)
                        .font(.footnote)
                        .foregroundStyle(NightTheme.secondaryLabel)
                }
            }
            .padding(.vertical, 6)
            .frame(maxWidth: .infinity, alignment: .leading)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("settings.moneySummary")
    }

    // MARK: - App

    private var appSection: some View {
        Section {
            // A small menu (owner, 2026-11-27). Picking a language switches the app at once.
            Picker(selection: Binding(
                get: { AppLanguage.current },
                set: {
                    AppLanguage.override = $0
                    dataManager.translateDefaultCategories(to: $0)
                    WidgetCenter.shared.reloadAllTimelines()
                }
            )) {
                ForEach(Language.allCases) { language in
                    Text(language.name).tag(language)
                }
            } label: {
                SettingsRow(symbol: "globe", title: "language".localized, showsChevron: false)
            }
            .pickerStyle(.menu)
            .accessibilityIdentifier("settings.language")

            // Light or dark is the sun/moon button at the top; this hands the choice back to iPhone.
            Toggle(isOn: Binding(
                get: { appearance == .system },
                set: { appearance = $0 ? .system : (colorScheme == .dark ? .dark : .light) }
            )) {
                SettingsRow(symbol: "moon.stars", title: "settings_appearance_iphone".localized, showsChevron: false)
            }
            .accessibilityIdentifier("settings.appearance.system")

            Button { showingNotifications = true } label: {
                SettingsRow(symbol: "bell", title: "notifications".localized)
            }
            .accessibilityIdentifier("settings.notifications")
        } header: {
            StreetSectionHeader(title: "settings_app".localized)
        }
    }

    // MARK: - Your data

    private var dataSection: some View {
        Section {
            Button { showingDataExport = true } label: {
                SettingsRow(symbol: "square.and.arrow.up", title: "settings_export".localized)
            }
            Button { showingDataImport = true } label: {
                SettingsRow(symbol: "square.and.arrow.down", title: "settings_import".localized)
            }
            Button { showingDeletedExpenses = true } label: {
                SettingsRow(symbol: "archivebox", title: "settings_recently_deleted".localized) {
                    if !dataManager.deletedExpenses.isEmpty {
                        Text("\(dataManager.deletedExpenses.count)")
                            .monospacedDigit()
                            .foregroundStyle(NightTheme.secondaryLabel)
                    }
                }
            }
        } header: {
            StreetSectionHeader(title: "settings_your_data".localized, figure: .snacker, loops: true, reach: 0.45)
        }
    }

    private var clearDataSection: some View {
        Section {
            Button(role: .destructive) { showingClearData = true } label: {
                Text("clear_data_title".localized)
                    .frame(maxWidth: .infinity)
            }
        }
    }

    // MARK: - Help

    private var helpSection: some View {
        Section {
            Button {
                if let url = URL(string: "mailto:umidjon.muydinov@icloud.com") {
                    UIApplication.shared.open(url)
                }
            } label: {
                SettingsRow(symbol: "envelope", title: "email_us".localized, showsChevron: false)
            }
            Button { showingRate = true } label: {
                SettingsRow(symbol: "star", title: "settings_rate".localized, showsChevron: false)
            }
            Button { showingPrivacyPolicy = true } label: {
                SettingsRow(symbol: "hand.raised", title: "privacy_policy".localized)
            }
        } header: {
            StreetSectionHeader(title: "settings_help".localized)
        }
        .sheet(isPresented: $showingRate) { RateAppView() }
    }

    // MARK: - Footer

    private var appVersion: String {
        Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "2.0"
    }

    private var versionFooter: some View {
        Section {
        } footer: {
            Text("Cenzio \(appVersion)")
            .font(.footnote)
            .foregroundStyle(.secondary)
            .multilineTextAlignment(.center)
            .frame(maxWidth: .infinity)
            .accessibilityElement(children: .combine)
        }
    }
}

// MARK: - Row

/// One native row: an icon tile, the title, an optional trailing value, and a chevron
/// for rows that open something. The separator starts under the title.
private struct SettingsRow<Trailing: View>: View {
    let symbol: String
    let title: String
    var showsChevron = true
    @ViewBuilder var trailing: () -> Trailing

    init(symbol: String, title: String, showsChevron: Bool = true,
         @ViewBuilder trailing: @escaping () -> Trailing) {
        self.symbol = symbol
        self.title = title
        self.showsChevron = showsChevron
        self.trailing = trailing
    }

    var body: some View {
        HStack(spacing: 12) {
            IconChip(systemName: symbol, tint: .primary)
            Text(title)
                .foregroundStyle(.primary)
                .lineLimit(1)
                .alignmentGuide(.listRowSeparatorLeading) { $0[.leading] }
            Spacer(minLength: 8)
            trailing()
                .lineLimit(1)
            if showsChevron {
                NavigationChevron()
            }
        }
        .contentShape(Rectangle())
    }
}

extension SettingsRow where Trailing == EmptyView {
    init(symbol: String, title: String, showsChevron: Bool = true) {
        self.init(symbol: symbol, title: title, showsChevron: showsChevron) { EmptyView() }
    }
}

/// The small gray chevron native lists show on rows that open a screen.
private struct NavigationChevron: View {
    var body: some View {
        Image(systemName: "chevron.right")
            .font(.system(size: 13, weight: .semibold))
            // A fixed color: .tertiary in a button is a pale version of its blue tint.
            .foregroundStyle(NightTheme.secondaryLabel.opacity(0.75))
            .accessibilityHidden(true)
    }
}
