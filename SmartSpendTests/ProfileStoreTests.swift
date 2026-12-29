import Foundation
import Testing
@testable import SmartSpend

/// Sign out / sign in profile swaps: each Apple ID keeps its own data and sync state.
@Suite("Profiles")
@MainActor
struct ProfileStoreTests {
    private struct Fixture {
        let store: ProfileStore
        let manager: DataManager
        let appDefaults: UserDefaults
        let standardDefaults: UserDefaults
        let root: URL

        var metadataURL: URL { store.syncDirectory.appendingPathComponent("metadata.json") }

        func readMetadata() throws -> CloudSyncMetadata {
            guard let data = try? Data(contentsOf: metadataURL) else { return CloudSyncMetadata() }
            return try JSONDecoder().decode(CloudSyncMetadata.self, from: data)
        }

        func writeMetadata(_ metadata: CloudSyncMetadata) throws {
            try FileManager.default.createDirectory(at: store.syncDirectory, withIntermediateDirectories: true)
            try JSONEncoder().encode(metadata).write(to: metadataURL)
        }

        /// Swaps like ProfileSwitcher does, without the app singletons.
        @discardableResult
        func activate(_ slot: String) throws -> Bool {
            let changed = try store.activate(slot, activeHasData: manager.hasUserData)
            if changed { manager.reloadFromStorage() }
            return changed
        }
    }

    private func withFixture(_ body: (Fixture) throws -> Void) throws {
        let appSuite = "SmartSpendTests.Profiles.app.\(UUID().uuidString)"
        let standardSuite = "SmartSpendTests.Profiles.std.\(UUID().uuidString)"
        let appDefaults = try #require(UserDefaults(suiteName: appSuite))
        let standardDefaults = try #require(UserDefaults(suiteName: standardSuite))
        let root = FileManager.default.temporaryDirectory.appendingPathComponent("Profiles-\(UUID().uuidString)")
        defer {
            appDefaults.removePersistentDomain(forName: appSuite)
            standardDefaults.removePersistentDomain(forName: standardSuite)
            try? FileManager.default.removeItem(at: root)
        }
        let store = ProfileStore(appDefaults: appDefaults, standardDefaults: standardDefaults,
                                 syncDirectory: root.appendingPathComponent("CloudSync"),
                                 profilesDirectory: root.appendingPathComponent("Profiles"))
        let manager = DataManager(defaults: appDefaults, activityManager: GamificationManager(defaults: standardDefaults))
        try body(Fixture(store: store, manager: manager, appDefaults: appDefaults,
                         standardDefaults: standardDefaults, root: root))
    }

    private static let slotA = ProfileStore.slot(forUserID: "apple-user-a")
    private static let slotB = ProfileStore.slot(forUserID: "apple-user-b")

    private static func addLunch(to manager: DataManager) -> Expense {
        let food = UserCategory(name: "Food")
        manager.addUserCategory(food)
        let expense = Expense(title: "Lunch", amount: 12.5, categoryId: food.id)
        manager.addExpense(expense)
        return expense
    }

    @Test("Slot ids: guest without a user, a stable hash per Apple ID")
    func slotIDs() {
        #expect(ProfileStore.slot(forUserID: nil) == ProfileStore.guestSlot)
        #expect(Self.slotA == ProfileStore.slot(forUserID: "apple-user-a"))
        #expect(Self.slotA != Self.slotB)
    }

    @Test("Migration keeps current data in the active slot")
    func migrationKeepsData() throws {
        try withFixture { fixture in
            let expense = Self.addLunch(to: fixture.manager)
            fixture.store.migrateIfNeeded(currentSlot: Self.slotA)
            #expect(fixture.store.activeSlot == Self.slotA)
            try #expect(fixture.activate(Self.slotA) == false)
            let reopened = DataManager(defaults: fixture.appDefaults,
                                       activityManager: GamificationManager(defaults: fixture.standardDefaults))
            #expect(reopened.expenses.map(\.id) == [expense.id])
            // A later migration call never changes the active slot.
            fixture.store.migrateIfNeeded(currentSlot: ProfileStore.guestSlot)
            #expect(fixture.store.activeSlot == Self.slotA)
        }
    }

    @Test("Sign out to guest clears the data; signing in again restores it with its sync state")
    func swapAndRestore() throws {
        try withFixture { fixture in
            fixture.store.migrateIfNeeded(currentSlot: Self.slotA)
            let expense = Self.addLunch(to: fixture.manager)
            var metadata = CloudSyncMetadata()
            _ = CloudSyncTracker.capture(fixture.manager.cloudSyncDataset.items(), metadata: &metadata, now: Date())
            try fixture.writeMetadata(metadata)
            fixture.standardDefaults.set(true, forKey: "cloudSync.zoneCreated")

            try #expect(fixture.activate(ProfileStore.guestSlot))
            #expect(fixture.store.activeSlot == ProfileStore.guestSlot)
            #expect(fixture.manager.expenses.isEmpty)
            #expect(fixture.manager.userCategories.isEmpty)
            #expect(fixture.appDefaults.data(forKey: "expenses") == nil)
            #expect(!FileManager.default.fileExists(atPath: fixture.metadataURL.path))
            #expect(fixture.standardDefaults.object(forKey: "cloudSync.zoneCreated") == nil)
            #expect(fixture.store.hasSavedSlot(Self.slotA))

            try #expect(fixture.activate(Self.slotA))
            #expect(fixture.manager.expenses.map(\.id) == [expense.id])
            try #expect(fixture.readMetadata() == metadata)
            #expect(fixture.standardDefaults.bool(forKey: "cloudSync.zoneCreated"))
            // The active slot lives in the normal keys only.
            #expect(!fixture.store.hasSavedSlot(Self.slotA))
        }
    }

    @Test("Another Apple ID starts empty and never sees the first account's data")
    func otherAccountStartsEmpty() throws {
        try withFixture { fixture in
            fixture.store.migrateIfNeeded(currentSlot: Self.slotA)
            _ = Self.addLunch(to: fixture.manager)
            try #expect(fixture.activate(ProfileStore.guestSlot))
            try #expect(fixture.activate(Self.slotB))
            #expect(fixture.store.activeSlot == Self.slotB)
            #expect(fixture.manager.expenses.isEmpty)
            #expect(fixture.manager.userCategories.isEmpty)
        }
    }

    @Test("Guest data moves into an account on its first sign-in on this iPhone")
    func guestDataMovesToNewAccount() throws {
        try withFixture { fixture in
            fixture.store.migrateIfNeeded(currentSlot: ProfileStore.guestSlot)
            let expense = Self.addLunch(to: fixture.manager)
            try #expect(fixture.activate(Self.slotA) == false)
            #expect(fixture.store.activeSlot == Self.slotA)
            #expect(fixture.manager.expenses.map(\.id) == [expense.id])

            // Guest is empty afterwards.
            try #expect(fixture.activate(ProfileStore.guestSlot))
            #expect(fixture.manager.expenses.isEmpty)
            try #expect(fixture.activate(Self.slotA))
            #expect(fixture.manager.expenses.map(\.id) == [expense.id])
        }
    }

    @Test("An account that already has saved data loads it instead of taking guest data")
    func existingAccountKeepsItsOwnData() throws {
        try withFixture { fixture in
            fixture.store.migrateIfNeeded(currentSlot: Self.slotA)
            let accountExpense = Self.addLunch(to: fixture.manager)
            try #expect(fixture.activate(ProfileStore.guestSlot))
            let guestExpense = Expense(title: "Coffee", amount: 3, categoryId: UUID())
            fixture.manager.addExpense(guestExpense)

            try #expect(fixture.activate(Self.slotA))
            #expect(fixture.manager.expenses.map(\.id) == [accountExpense.id])
            try #expect(fixture.activate(ProfileStore.guestSlot))
            #expect(fixture.manager.expenses.map(\.id) == [guestExpense.id])
        }
    }

    @Test("A swap leaves no tombstones or pending deletes for sync")
    func noTombstonesAfterSwap() throws {
        try withFixture { fixture in
            fixture.store.migrateIfNeeded(currentSlot: Self.slotA)
            _ = Self.addLunch(to: fixture.manager)
            var metadata = CloudSyncMetadata()
            _ = CloudSyncTracker.capture(fixture.manager.cloudSyncDataset.items(), metadata: &metadata, now: Date())
            try fixture.writeMetadata(metadata)

            try #expect(fixture.activate(ProfileStore.guestSlot))
            var guestMetadata = try fixture.readMetadata()
            let guestChanges = CloudSyncTracker.capture(fixture.manager.cloudSyncDataset.items(),
                                                        metadata: &guestMetadata, now: Date())
            #expect(guestChanges.deletes.isEmpty)
            #expect(!guestMetadata.entries.values.contains { $0.isTombstone })

            try #expect(fixture.activate(Self.slotA))
            var restored = try fixture.readMetadata()
            let changes = CloudSyncTracker.capture(fixture.manager.cloudSyncDataset.items(),
                                                   metadata: &restored, now: Date())
            #expect(changes.isEmpty)
        }
    }

    @Test("When the other profile can't be read, the parked account data is never overwritten")
    func failedLoadKeepsParkedData() throws {
        try withFixture { fixture in
            fixture.store.migrateIfNeeded(currentSlot: ProfileStore.guestSlot)
            _ = Self.addLunch(to: fixture.manager)
            try fixture.store.swap(to: Self.slotA)
            fixture.manager.reloadFromStorage()
            let expense = Self.addLunch(to: fixture.manager)
            let guestFile = fixture.store.profilesDirectory.appendingPathComponent("guest/data.plist")
            try FileManager.default.removeItem(at: guestFile)

            #expect(throws: (any Error).self) { try fixture.activate(ProfileStore.guestSlot) }
            fixture.manager.reloadFromStorage()
            #expect(fixture.store.hasSavedSlot(Self.slotA))

            // Another account signs in, then the first one again.
            try #expect(fixture.activate(Self.slotB))
            #expect(fixture.manager.expenses.isEmpty)
            try #expect(fixture.activate(Self.slotA))
            #expect(fixture.manager.expenses.map(\.id) == [expense.id])
        }
    }

    @Test("Signing back in to the same account after a failed swap brings its data back")
    func failedLoadThenSameAccount() throws {
        try withFixture { fixture in
            fixture.store.migrateIfNeeded(currentSlot: ProfileStore.guestSlot)
            try fixture.store.swap(to: Self.slotA)
            fixture.manager.reloadFromStorage()
            let expense = Self.addLunch(to: fixture.manager)
            let guestFile = fixture.store.profilesDirectory.appendingPathComponent("guest/data.plist")
            try FileManager.default.removeItem(at: guestFile)
            #expect(throws: (any Error).self) { try fixture.activate(ProfileStore.guestSlot) }
            fixture.manager.reloadFromStorage()

            try #expect(fixture.activate(Self.slotA))
            #expect(fixture.manager.expenses.map(\.id) == [expense.id])
            #expect(fixture.store.activeSlot == Self.slotA)
            #expect(fixture.store.finishInterruptedSwap() == false)
        }
    }

    @Test("Unused defaults do not make a guest look like an owner with data, and each profile gets its own once")
    func defaultCategoriesPerProfile() throws {
        try withFixture { fixture in
            fixture.store.migrateIfNeeded(currentSlot: ProfileStore.guestSlot)
            fixture.manager.addDefaultCategoriesIfNew(hasSyncHistory: false)
            #expect(fixture.manager.userCategories.count == 12)

            // The guest is parked, not given to the account.
            #expect(try fixture.activate(Self.slotA))
            #expect(fixture.manager.userCategories.isEmpty)
            #expect(fixture.manager.defaultCategoriesState == nil)
            fixture.manager.addDefaultCategoriesIfNew(hasSyncHistory: false)
            #expect(fixture.manager.defaultCategoriesState == .provisional)

            // The app is closed before iCloud answers: the next launch still waits for the answer.
            fixture.manager.reloadFromStorage()
            #expect(fixture.manager.defaultCategoriesState == .provisional)
            fixture.manager.finishDefaultCategories()
            fixture.manager.userCategories.forEach(fixture.manager.deleteUserCategory)

            try fixture.activate(ProfileStore.guestSlot)
            #expect(fixture.manager.userCategories.count == 12)
            #expect(fixture.manager.defaultCategoriesState == .provisional)
            try fixture.activate(Self.slotA)
            fixture.manager.addDefaultCategoriesIfNew(hasSyncHistory: false)
            #expect(fixture.manager.userCategories.isEmpty)
        }
    }

    @Test("Removing a deleted account's saved slot leaves the active data alone")
    func removeSavedSlot() throws {
        try withFixture { fixture in
            fixture.store.migrateIfNeeded(currentSlot: Self.slotA)
            _ = Self.addLunch(to: fixture.manager)
            try #expect(fixture.activate(ProfileStore.guestSlot))
            let guestExpense = Expense(title: "Coffee", amount: 3, categoryId: UUID())
            fixture.manager.addExpense(guestExpense)
            fixture.store.removeSavedSlot(Self.slotA)
            #expect(!fixture.store.hasSavedSlot(Self.slotA))
            #expect(fixture.manager.expenses.map(\.id) == [guestExpense.id])
            #expect(fixture.store.finishInterruptedSwap() == false)
        }
    }
}
