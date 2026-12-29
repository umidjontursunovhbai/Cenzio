import Foundation
import Testing
@testable import SmartSpend

@Suite("Default categories")
struct DefaultCategoryTests {
    private func withManager(_ body: (DataManager, UserDefaults) throws -> Void) throws {
        let suite = "SmartSpendTests.Defaults.\(UUID().uuidString)"
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        try body(DataManager(defaults: defaults, activityManager: GamificationManager(defaults: defaults)), defaults)
    }

    private func names(_ language: Language) -> [String] { DefaultCategory.all.map { $0.name(in: language) } }

    /// A device that added the defaults and has not heard from iCloud yet.
    private func newDevice(_ language: Language = .english) -> CloudSyncDataset {
        CloudSyncDataset(expenses: [], deletedExpenses: [], userCategories: DefaultCategory.all.map { $0.category(in: language) },
                         categoryBudgets: [], spendingGoals: [], monthlySalaries: [], recurringExpenses: [], user: User())
    }

    private func serverRecord(_ category: UserCategory) throws -> CloudSyncRemoteRecord {
        CloudSyncRemoteRecord(recordName: CloudSyncRecordKind.category.recordName(key: CloudSyncCoding.uuidKey(category.id)),
                              kind: .category, payload: try CloudSyncCoding.encode(category),
                              modifiedAt: Date(timeIntervalSince1970: 1_790_000_000), restoredAt: nil, isArchived: false,
                              systemFields: Data([1]), appleAccountHash: nil)
    }

    @Test("The list is complete, unique and translated")
    func list() {
        #expect(DefaultCategory.all.count == 12)
        #expect(Set(DefaultCategory.all.map(\.id)).count == 12)
        for language in Language.allCases { #expect(Set(names(language)).count == 12) }
        for item in DefaultCategory.all {
            #expect(CategoryIconCatalog.gridIcons.contains(item.icon))
            #expect(UserCategory.presetColors.contains(item.color))
        }
    }

    @Test("A new profile gets them once; deleted ones do not come back")
    func newProfile() throws {
        try withManager { manager, _ in
            manager.addDefaultCategoriesIfNew(hasSyncHistory: false, language: .uzbek)
            #expect(manager.userCategories.map(\.name) == names(.uzbek))
            #expect(manager.defaultCategoriesState == .provisional)
            #expect(!manager.hasUserData)

            manager.userCategories.forEach(manager.deleteUserCategory)
            manager.reloadFromStorage()
            manager.addDefaultCategoriesIfNew(hasSyncHistory: false)
            #expect(manager.userCategories.isEmpty)
        }
    }

    @Test("Existing users get nothing")
    func existingProfiles() throws {
        try withManager { manager, _ in
            manager.addUserCategory(UserCategory(name: "Mine"))
            manager.addDefaultCategoriesIfNew(hasSyncHistory: false)
            #expect(manager.userCategories.map(\.name) == ["Mine"])
            #expect(manager.defaultCategoriesState == .done)
        }
        try withManager { manager, _ in
            manager.addDefaultCategoriesIfNew(hasSyncHistory: true)
            #expect(manager.userCategories.isEmpty)
            #expect(manager.defaultCategoriesState == .done)
        }
        // Stored data this version cannot read must not look like a new profile.
        try withManager { manager, defaults in
            defaults.set(Data("broken".utf8), forKey: "expenses")
            manager.addDefaultCategoriesIfNew(hasSyncHistory: false)
            #expect(manager.userCategories.isEmpty)
        }
    }

    @Test("The button adds only what is missing, by id or by name in any language")
    func addMissing() throws {
        try withManager { manager, _ in
            manager.addUserCategory(UserCategory(name: "транспорт"))
            manager.addMissingDefaultCategories(language: .english)
            #expect(manager.userCategories.count == 12)
            #expect(!manager.userCategories.contains { $0.name == "Transport" })
            #expect(manager.missingDefaultCategories.isEmpty)
            #expect(manager.hasUserData)
        }
    }

    @Test("Unedited names follow the app language, edited ones stay")
    func translation() throws {
        try withManager { manager, _ in
            manager.addDefaultCategoriesIfNew(hasSyncHistory: false, language: .english)
            var edited = manager.userCategories[0]
            edited.name = "Bozor"
            manager.updateUserCategory(edited)
            manager.translateDefaultCategories(to: .russian)
            #expect(manager.userCategories.map(\.name) == ["Bozor"] + names(.russian).dropFirst())
        }
    }

    @Test("An imported name finds an unedited default in another language")
    func importedNames() throws {
        try withManager { manager, _ in
            manager.addDefaultCategoriesIfNew(hasSyncHistory: false, language: .uzbek)
            #expect(manager.category(named: "Other")?.name == "Boshqa")
            #expect(manager.category(named: " salomatlik ")?.name == "Salomatlik")
            #expect(manager.category(named: "Cats") == nil)
        }
    }

    @Test("A new iCloud account keeps every default")
    func newAccount() {
        var dataset = newDevice()
        dataset.settleDefaultCategories(accountHasData: false, metadata: CloudSyncMetadata())
        #expect(dataset.userCategories.count == 12)
    }

    @Test("Reinstall: the account's list wins, used and synced defaults stay")
    func reinstall() throws {
        var dataset = newDevice(.uzbek)
        var metadata = CloudSyncMetadata()
        let transport = DefaultCategory.all[2], home = DefaultCategory.all[3]
        // The account has "Home" renamed and its own "Xaridlar"; the other defaults were deleted there.
        var renamedHome = home.category(in: .english)
        renamedHome.name = "Flat"
        let ownShopping = UserCategory(name: "Xaridlar")
        dataset.expenses = [Expense(title: "Taxi", amount: 5, categoryId: transport.id)]

        _ = CloudSyncMerge.apply(saves: [try serverRecord(renamedHome), try serverRecord(ownShopping)], deletions: [],
                                 to: &dataset, metadata: &metadata)
        #expect(metadata.knowsServerRecords)
        dataset.settleDefaultCategories(accountHasData: metadata.knowsServerRecords, metadata: metadata)
        #expect(Set(dataset.userCategories.map(\.name)) == ["Flat", "Xaridlar", "Transport"])
        #expect(dataset.userCategories.first { $0.name == "Xaridlar" }?.id == ownShopping.id)

        // Nothing is sent as a deletion for the ones that went away.
        let changes = CloudSyncTracker.capture(dataset.items(), metadata: &metadata, now: Date())
        #expect(changes.deletes.isEmpty)
    }

    @Test("While waiting for iCloud, defaults that arrive from it are not taken for deleted")
    func arrivingDefaults() throws {
        var dataset = newDevice()
        var metadata = CloudSyncMetadata()
        _ = CloudSyncMerge.apply(saves: [try serverRecord(DefaultCategory.all[0].category(in: .english))], deletions: [],
                                 to: &dataset, metadata: &metadata)
        let items = CloudSyncTracker.withoutUnsentDefaults(dataset.items(), metadata: metadata)
        #expect(items.values.filter { $0.kind == .category }.count == 1)
        #expect(CloudSyncTracker.capture(items, metadata: &metadata, now: Date()).deletes.isEmpty)
    }

    @Test("Two new devices end with one set, and an unedited default never beats an edit")
    func twoDevices() throws {
        var dataset = newDevice(.english)
        var metadata = CloudSyncMetadata()
        _ = CloudSyncTracker.capture(CloudSyncDataset(expenses: [], deletedExpenses: [], userCategories: [], categoryBudgets: [],
                                                      spendingGoals: [], monthlySalaries: [], recurringExpenses: [], user: User()).items(),
                                     metadata: &metadata, now: Date())
        _ = CloudSyncTracker.capture(dataset.items(), metadata: &metadata, now: Date())
        let records = try DefaultCategory.all.map { item in
            var category = item.category(in: .russian)
            if item.id == DefaultCategory.all[0].id { category.name = "Bozor" }
            return try serverRecord(category)
        }
        _ = CloudSyncMerge.apply(saves: records, deletions: [], to: &dataset, metadata: &metadata)
        #expect(dataset.userCategories.map(\.name) == ["Bozor"] + names(.russian).dropFirst())
    }
}
