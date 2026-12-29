import Foundation
import os
import WidgetKit

/// Keeps each Apple ID's data apart on one iPhone. A profile ("slot") is "guest" or the hash
/// of an Apple user ID. The active slot always lives in the normal keys and files, so
/// DataManager, gamification, iCloud sync and the widget read it as before. Other slots are
/// parked under Application Support/Profiles/<slot>/. Data and its iCloud sync state always
/// move together, so a swap never looks like a mass delete to sync.
struct ProfileStore {
    static let guestSlot = "guest"

    static func slot(forUserID userID: String?) -> String {
        CloudSyncRecordMapper.appleAccountHash(userID) ?? guestSlot
    }

    /// App-group keys that belong to one profile (the widget reads some of them).
    static let appGroupKeys = DataManager.persistedKeys
    /// UserDefaults.standard keys that belong to one profile.
    static let standardKeys = GamificationManager.persistedKeys + CloudSyncController.slotDefaultsKeys
    /// Files in the CloudSync folder that belong to one profile.
    static let syncFileNames = CloudSyncController.slotFileNames

    let appDefaults: UserDefaults
    let standardDefaults: UserDefaults
    let syncDirectory: URL
    let profilesDirectory: URL

    static var live: ProfileStore {
        let support = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return ProfileStore(
            appDefaults: UserDefaults(suiteName: "group.ai.humblebee.smartspend") ?? .standard,
            standardDefaults: .standard,
            syncDirectory: CloudSyncController.storageDirectory,
            profilesDirectory: support.appendingPathComponent("Profiles", isDirectory: true)
        )
    }

    private enum Keys {
        static let activeSlot = "profiles.activeSlot"
        /// Set while a swap runs, so a swap cut off by a crash is finished on the next launch.
        static let swapTarget = "profiles.swapTarget"
        static let swapPhase = "profiles.swapPhase"
    }

    private enum Phase {
        /// The active slot is being copied out; the normal keys are still untouched.
        static let saving = "saving"
        /// The copy is complete; the normal keys are being replaced with the target slot.
        static let loading = "loading"
    }

    private static let dataFileName = "data.plist"
    private static let syncFolderName = "CloudSync"
    private let logger = Logger(subsystem: "ai.humblebee.smartspend", category: "Profiles")

    var activeSlot: String? { standardDefaults.string(forKey: Keys.activeSlot) }

    /// A swap parked the active slot but could not load the other one. The normal keys are
    /// not the active slot's data then, so they must never be saved over its parked copy.
    var isActiveSlotParked: Bool {
        standardDefaults.string(forKey: Keys.swapTarget) != nil
            && standardDefaults.string(forKey: Keys.swapPhase) == Phase.loading
    }

    /// First launch of this version: whatever is stored now belongs to the current session.
    /// Nothing is moved, so nobody loses data.
    func migrateIfNeeded(currentSlot: String) {
        guard activeSlot == nil else { return }
        standardDefaults.set(currentSlot, forKey: Keys.activeSlot)
    }

    func hasSavedSlot(_ slot: String) -> Bool {
        FileManager.default.fileExists(atPath: slotDirectory(slot).path)
    }

    /// Deletes a parked slot (account deletion). The active slot is not touched.
    func removeSavedSlot(_ slot: String) {
        try? FileManager.default.removeItem(at: slotDirectory(slot))
    }

    /// Makes `target` the visible profile. On the first sign-in of an Apple ID on this iPhone,
    /// guest data is given to that account instead of being parked (guest becomes empty).
    /// Returns true when the stored data changed and must be reloaded.
    @discardableResult
    func activate(_ target: String, activeHasData: Bool) throws -> Bool {
        let active = activeSlot ?? Self.guestSlot
        guard active != target || isActiveSlotParked else {
            migrateIfNeeded(currentSlot: target)
            return false
        }
        if !isActiveSlotParked, active == Self.guestSlot, target != Self.guestSlot, activeHasData, !hasSavedSlot(target) {
            standardDefaults.set(target, forKey: Keys.activeSlot)
            return false
        }
        try swap(to: target)
        return true
    }

    /// Finishes a swap a crash interrupted. Returns true when stored data changed.
    @discardableResult
    func finishInterruptedSwap() -> Bool {
        guard let target = standardDefaults.string(forKey: Keys.swapTarget) else { return false }
        do {
            try runSwap(to: target)
        } catch {
            logger.error("Could not finish the profile swap: \(error.localizedDescription, privacy: .public)")
        }
        return true
    }

    /// Parks the active slot and loads `target` (empty when it was never saved).
    func swap(to target: String) throws {
        let isParked = isActiveSlotParked
        guard target != activeSlot || isParked else { return }
        standardDefaults.set(target, forKey: Keys.swapTarget)
        if !isParked { standardDefaults.set(Phase.saving, forKey: Keys.swapPhase) }
        do {
            try runSwap(to: target)
        } catch where standardDefaults.string(forKey: Keys.swapPhase) == Phase.saving {
            // Nothing was cleared yet: keep the current data and forget the swap.
            standardDefaults.removeObject(forKey: Keys.swapTarget)
            standardDefaults.removeObject(forKey: Keys.swapPhase)
            throw error
        }
    }

    // MARK: - Swap steps

    /// Each phase can be run again after a crash: saving reads only the untouched normal
    /// keys, and loading reads only the parked target, which is removed last.
    private func runSwap(to target: String) throws {
        if standardDefaults.string(forKey: Keys.swapPhase) != Phase.loading {
            try saveActive(as: activeSlot ?? Self.guestSlot)
            standardDefaults.set(Phase.loading, forKey: Keys.swapPhase)
        }
        clearActive()
        try load(target)
        standardDefaults.set(target, forKey: Keys.activeSlot)
        standardDefaults.removeObject(forKey: Keys.swapTarget)
        standardDefaults.removeObject(forKey: Keys.swapPhase)
        // The target now lives in the normal keys; its parked copy is no longer needed.
        removeSavedSlot(target)
    }

    private func saveActive(as slot: String) throws {
        let fileManager = FileManager.default
        let final = slotDirectory(slot)
        let staging = profilesDirectory.appendingPathComponent(slot + ".saving", isDirectory: true)
        try? fileManager.removeItem(at: staging)
        try fileManager.createDirectory(at: staging.appendingPathComponent(Self.syncFolderName), withIntermediateDirectories: true)

        let snapshot: [String: Any] = [
            "appGroup": Self.values(of: Self.appGroupKeys, in: appDefaults),
            "standard": Self.values(of: Self.standardKeys, in: standardDefaults),
        ]
        let data = try PropertyListSerialization.data(fromPropertyList: snapshot, format: .binary, options: 0)
        try data.write(to: staging.appendingPathComponent(Self.dataFileName), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        for name in Self.syncFileNames {
            let source = syncDirectory.appendingPathComponent(name)
            guard fileManager.fileExists(atPath: source.path) else { continue }
            try fileManager.copyItem(at: source, to: staging.appendingPathComponent(Self.syncFolderName).appendingPathComponent(name))
        }
        try? fileManager.removeItem(at: final)
        try fileManager.moveItem(at: staging, to: final)
    }

    private func clearActive() {
        Self.appGroupKeys.forEach(appDefaults.removeObject(forKey:))
        Self.standardKeys.forEach(standardDefaults.removeObject(forKey:))
        for name in Self.syncFileNames {
            try? FileManager.default.removeItem(at: syncDirectory.appendingPathComponent(name))
        }
    }

    private func load(_ slot: String) throws {
        let directory = slotDirectory(slot)
        let fileManager = FileManager.default
        guard fileManager.fileExists(atPath: directory.path) else { return } // never saved: empty
        let data = try Data(contentsOf: directory.appendingPathComponent(Self.dataFileName))
        let snapshot = try PropertyListSerialization.propertyList(from: data, format: nil) as? [String: Any] ?? [:]
        for (key, value) in snapshot["appGroup"] as? [String: Any] ?? [:] where Self.appGroupKeys.contains(key) {
            appDefaults.set(value, forKey: key)
        }
        for (key, value) in snapshot["standard"] as? [String: Any] ?? [:] where Self.standardKeys.contains(key) {
            standardDefaults.set(value, forKey: key)
        }
        try fileManager.createDirectory(at: syncDirectory, withIntermediateDirectories: true)
        for name in Self.syncFileNames {
            let source = directory.appendingPathComponent(Self.syncFolderName).appendingPathComponent(name)
            guard fileManager.fileExists(atPath: source.path) else { continue }
            let destination = syncDirectory.appendingPathComponent(name)
            try? fileManager.removeItem(at: destination)
            try fileManager.copyItem(at: source, to: destination)
        }
    }

    private func slotDirectory(_ slot: String) -> URL {
        profilesDirectory.appendingPathComponent(slot, isDirectory: true)
    }

    private static func values(of keys: [String], in defaults: UserDefaults) -> [String: Any] {
        var result: [String: Any] = [:]
        for key in keys {
            if let value = defaults.object(forKey: key) { result[key] = value }
        }
        return result
    }
}

/// Switches the visible profile: stops iCloud sync, swaps the stored data, and reloads
/// everything that shows it. Switches run one at a time.
@MainActor
final class ProfileSwitcher {
    static let shared = ProfileSwitcher()

    private let store: ProfileStore
    private var lastSwitch: Task<Void, Never>?
    private let logger = Logger(subsystem: "ai.humblebee.smartspend", category: "Profiles")

    init(store: ProfileStore = .live) {
        self.store = store
    }

    /// Called once at launch before sync starts: finishes a swap a crash cut off, marks the
    /// current data as the current session's on the first launch of this version, and fixes
    /// a profile that does not match the stored Apple ID (a crash between the two writes).
    func prepareAtLaunch(userID: String?) {
        let target = ProfileStore.slot(forUserID: userID)
        drainWidgetInbox()
        var changed = store.finishInterruptedSwap()
        store.migrateIfNeeded(currentSlot: target)
        changed = activate(target) || changed
        if changed { reloadAll() }
        addDefaultCategoriesIfNew()
    }

    /// Stops sync and shows `userID`'s data (guest when nil). The caller starts sync again
    /// for a signed-in user once the session state is updated.
    func activate(userID: String?) async {
        let previous = lastSwitch
        let task = Task { @MainActor in
            await previous?.value
            await CloudSyncController.shared.stop()
            self.drainWidgetInbox()
            if self.activate(ProfileStore.slot(forUserID: userID)) { self.reloadAll() }
            self.addDefaultCategoriesIfNew()
        }
        lastSwitch = task
        await task.value
    }

    /// Account deletion: the deleted account's parked data is removed too.
    func removeSavedProfile(userID: String) {
        store.removeSavedSlot(ProfileStore.slot(forUserID: userID))
    }

    /// Expenses added from the widget belong to the profile shown now, so they are taken before
    /// a swap. While another profile is still loading they wait in the inbox.
    func drainWidgetInbox() {
        guard !store.isActiveSlotParked else { return }
        DataManager.shared.drainWidgetInbox()
    }

    /// While another profile is still loading, the stored data is not this profile's.
    private func addDefaultCategoriesIfNew() {
        guard !store.isActiveSlotParked else { return }
        DataManager.shared.addDefaultCategoriesIfNew(hasSyncHistory: CloudSyncController.shared.hasSyncHistory)
    }

    private func activate(_ target: String) -> Bool {
        do {
            return try store.activate(target, activeHasData: DataManager.shared.hasUserData)
        } catch {
            logger.error("Could not switch profile: \(error.localizedDescription, privacy: .public)")
            return true // reloading what is stored now is always safe
        }
    }

    private func reloadAll() {
        DataManager.shared.reloadFromStorage()
        GamificationManager.shared.reload()
        SpendingAlerts.shared.profileDidChange()
        CloudSyncController.shared.reloadSlotState()
        WidgetCenter.shared.reloadAllTimelines()
    }
}
