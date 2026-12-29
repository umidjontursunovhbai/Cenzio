import CloudKit
import Foundation
import os

/// Automatic iCloud sync between a user's devices, built on CKSyncEngine with a custom zone
/// in the private database. One record per item (see `CloudSyncRecordKind`); local changes
/// are detected by diffing against per-record metadata after every save, so every mutation
/// path (UI, voice, MCP/Notion apply, intents) is covered without touching each call site.
@MainActor
final class CloudSyncController: ObservableObject {
    static let containerIdentifier = "iCloud.ai.humblebee.smartspend"
    static let shared = CloudSyncController()

    enum Status: Equatable {
        case checking
        case syncing
        case upToDate
        case noAccount
        case restricted
        case temporarilyUnavailable
        case failed(String)
    }

    @Published private(set) var status: Status = .checking
    @Published private(set) var lastSyncedAt: Date?
    /// A record arrived that was written while signed in to SmartSpend with another Apple ID.
    @Published private(set) var accountMismatch = false

    private let logger = Logger(subsystem: "ai.humblebee.smartspend", category: "CloudSync")
    private let defaults: UserDefaults
    private let directory: URL
    private let dataManager: DataManager
    private var engine: CKSyncEngine?
    private var delegateBridge: CloudSyncEngineDelegateBridge?
    private var metadata = CloudSyncMetadata()
    private var debounce: Task<Void, Never>?
    private var activity = 0
    private var lastError: String?
    /// Changes iCloud refused (storage full, for example). The engine forgets these, so they are
    /// kept in `pendingURL` and queued again on the next foreground or launch.
    private var unsent: Set<CKSyncEngine.PendingRecordZoneChange> = []
    /// Foreground fetches are throttled; pushes deliver changes in between.
    private var lastForegroundFetch: Date?
    private static let foregroundFetchInterval: TimeInterval = 60
    /// Local edits are batched so a burst of saves becomes one diff and one upload.
    private static let localChangeDelay: Duration = .seconds(5)
    private var accountObserver: NSObjectProtocol?
    /// Sync runs only for a signed-in Apple ID; `stop()` turns this off until `start()`.
    private var isEnabled = false
    /// Local edits get this long to upload before sync stops for a profile switch.
    private static let stopSendTimeout: Duration = .seconds(3)

    private enum Keys {
        static let lastSyncedAt = "cloudSync.lastSyncedAt"
        static let zoneCreated = "cloudSync.zoneCreated"
        /// Hash of the iCloud user the metadata describes.
        static let iCloudUser = "cloudSync.iCloudUser"
    }

    /// Per-profile sync state (see `ProfileStore`): these keys and files swap with the data.
    nonisolated static let slotDefaultsKeys = ["cloudSync.lastSyncedAt", "cloudSync.zoneCreated", "cloudSync.iCloudUser"]
    nonisolated static let slotFileNames = ["metadata.json", "engine-state.json", "pending.json"]
    nonisolated static var storageDirectory: URL {
        FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("CloudSync", isDirectory: true)
    }

    /// Unit tests and UI tests run with the app as host; keep them off the network.
    private static var isDisabledForTesting: Bool {
        let env = ProcessInfo.processInfo.environment
        return env["XCTestConfigurationFilePath"] != nil || env["SMARTSPEND_UI_TEST_SKIP_SIGNIN"] == "1"
    }

    private init(dataManager: DataManager = .shared, defaults: UserDefaults = .standard) {
        self.dataManager = dataManager
        self.defaults = defaults
        directory = Self.storageDirectory
        // Sync is always on; drop the switch an earlier build stored.
        defaults.removeObject(forKey: "cloudSync.enabled")
        reloadSlotState()
    }

    // MARK: - Lifecycle

    /// Reads the active profile's sync state after a profile swap. Only while stopped.
    func reloadSlotState() {
        guard engine == nil else { return }
        lastSyncedAt = defaults.object(forKey: Keys.lastSyncedAt) as? Date
        if let data = try? Data(contentsOf: metadataURL),
           let decoded = try? JSONDecoder().decode(CloudSyncMetadata.self, from: data) {
            metadata = decoded
        } else {
            metadata = CloudSyncMetadata()
        }
        lastError = nil
        accountMismatch = false
    }

    /// After signing in with Apple: everything stored in iCloud comes to this device again, not
    /// only what is new since the last sync. Without its saved state the engine fetches all
    /// records; the metadata stays, so local edits and deletions not sent yet still count.
    func startAfterSignIn() {
        if engine == nil { try? FileManager.default.removeItem(at: stateURL) }
        start()
    }

    /// Starts sync for a signed-in Apple ID (at launch and after sign-in). Safe to call again.
    func start() {
        guard !Self.isDisabledForTesting else { return }
        isEnabled = true
        dataManager.onLocalDataPersisted = { [weak self] in
            Task { @MainActor in self?.localDataDidChange() }
        }
        if accountObserver == nil {
            accountObserver = NotificationCenter.default.addObserver(
                forName: .CKAccountChanged, object: nil, queue: .main
            ) { [weak self] _ in
                Task { @MainActor in await self?.accountDidChange() }
            }
        }
        Task { await startEngineIfPossible() }
    }

    /// Stops sync before the visible profile changes. Pending local edits get a short chance
    /// to upload first (unless `sendPending` is false); what is still pending is kept for this
    /// profile's next start. Events the old engine sends later are ignored (`handle` checks
    /// the engine), so they never write into the next profile's files.
    func stop(sendPending: Bool = true) async {
        isEnabled = false
        debounce?.cancel()
        guard let engine else { return }
        if sendPending {
            captureLocalChanges()
            await Self.wait(atMost: Self.stopSendTimeout) { _ = try? await engine.sendChanges() }
        }
        guard engine === self.engine else { return }
        await engine.cancelOperations()
        guard engine === self.engine else { return }
        if sendPending { savePending(engine.state.pendingRecordZoneChanges + unsent) }
        unsent = []
        self.engine = nil
        delegateBridge = nil
        activity = 0
        status = .checking
    }

    func sceneDidBecomeActive() {
        guard let engine else {
            // iCloud may have become available while the app was in the background.
            Task { await startEngineIfPossible() }
            return
        }
        captureLocalChanges()
        if let lastForegroundFetch, Date().timeIntervalSince(lastForegroundFetch) < Self.foregroundFetchInterval { return }
        lastForegroundFetch = Date()
        restorePending(on: engine)
        Task {
            do {
                try await engine.fetchChanges()
                if settleDefaultCategories(engine) { try await engine.sendChanges() }
            } catch {
                guard engine === self.engine else { return } // stopped meanwhile
                fail(error)
            }
        }
    }

    func didReceiveRemoteNotification() async {
        guard let engine else { return }
        lastForegroundFetch = Date()
        guard (try? await engine.fetchChanges()) != nil else { return }
        if settleDefaultCategories(engine) { try? await engine.sendChanges() }
    }

    /// The whole zone was deleted (account deletion): forget what this device knew, so clearing
    /// the local data is not sent as deletions. "Clear data" does not call this: there every
    /// cleared item is deleted from iCloud like any other deletion.
    func localDataWasCleared() {
        debounce?.cancel()
        if let engine {
            engine.state.remove(pendingRecordZoneChanges: engine.state.pendingRecordZoneChanges)
            unsent = []
            savePending([])
        }
        metadata = CloudSyncMetadata()
        saveMetadata()
    }

    /// Account deletion: removes this app's whole zone from the user's iCloud, so every
    /// device sees it as deleted (see `.fetchedDatabaseChanges`). Throws when iCloud is
    /// reachable but the delete could not be sent, so nothing is half deleted.
    func deleteAllCloudData() async throws {
        debounce?.cancel()
        if engine == nil {
            isEnabled = true // only offered to a signed-in owner
            await startEngineIfPossible()
        }
        guard let engine else {
            // No iCloud account: nothing is stored there. Otherwise iCloud just can't be reached now.
            if status == .noAccount || status == .restricted { return }
            throw CKError(.accountTemporarilyUnavailable)
        }
        engine.state.remove(pendingRecordZoneChanges: engine.state.pendingRecordZoneChanges)
        engine.state.add(pendingDatabaseChanges: [.deleteZone(CloudSyncRecordMapper.zoneID)])
        try await engine.sendChanges()
        guard !engine.state.pendingDatabaseChanges.contains(.deleteZone(CloudSyncRecordMapper.zoneID)) else {
            throw CKError(.networkFailure)
        }
        defaults.set(false, forKey: Keys.zoneCreated)
        unsent = []
        savePending([])
        metadata = CloudSyncMetadata()
        saveMetadata()
    }

    // MARK: - Engine

    private func startEngineIfPossible() async {
        guard isEnabled, engine == nil else { return }
        guard await refreshAccountStatus() else { return }
        guard isEnabled, engine == nil else { return }

        let bridge = CloudSyncEngineDelegateBridge(controller: self)
        var configuration = CKSyncEngine.Configuration(
            database: CKContainer(identifier: Self.containerIdentifier).privateCloudDatabase,
            stateSerialization: loadState(),
            delegate: bridge
        )
        configuration.automaticallySync = true
        let engine = CKSyncEngine(configuration)
        self.engine = engine
        delegateBridge = bridge

        if !defaults.bool(forKey: Keys.zoneCreated) {
            engine.state.add(pendingDatabaseChanges: [.saveZone(CKRecordZone(zoneID: CloudSyncRecordMapper.zoneID))])
        }
        restorePending(on: engine)
        // First run uploads everything; later runs upload what changed while the app was closed.
        captureLocalChanges()
        lastForegroundFetch = Date()
        do {
            try await engine.fetchChanges()
            settleDefaultCategories(engine)
            try await engine.sendChanges()
            guard engine === self.engine else { return } // stopped meanwhile
            markSynced()
        } catch {
            guard engine === self.engine else { return }
            fail(error)
        }
    }

    /// The device's iCloud account was switched to another one. This profile's sync state
    /// belongs to the old account, so it is dropped and nothing local is uploaded; the
    /// Apple ID session is checked again and sync restarts for a signed-in owner.
    private func iCloudAccountSwitched() async {
        await stop(sendPending: false)
        try? FileManager.default.removeItem(at: stateURL)
        try? FileManager.default.removeItem(at: pendingURL)
        metadata.resetServerState()
        saveMetadata()
        defaults.set(false, forKey: Keys.zoneCreated)
        defaults.removeObject(forKey: Keys.iCloudUser)
        await AppleAccountStore.shared.refreshCredentialState()
        if AppleAccountStore.shared.account != nil { start() }
    }

    /// The device's iCloud account changed (signed in/out in Settings).
    private func accountDidChange() async {
        if engine == nil {
            await startEngineIfPossible()
        } else if await refreshAccountStatus(), status != .syncing {
            status = lastError.map { .failed($0) } ?? .upToDate
        }
    }

    /// Updates `status` for an unusable account; true when iCloud is available.
    @discardableResult
    private func refreshAccountStatus() async -> Bool {
        do {
            switch try await CKContainer(identifier: Self.containerIdentifier).accountStatus() {
            case .available:
                return true
            case .noAccount: status = .noAccount
            case .restricted: status = .restricted
            case .temporarilyUnavailable, .couldNotDetermine: status = .temporarilyUnavailable
            @unknown default: status = .temporarilyUnavailable
            }
        } catch {
            fail(error)
        }
        return false
    }

    /// True when this profile was synced before, so it is not a new user's.
    var hasSyncHistory: Bool { !metadata.entries.isEmpty || lastSyncedAt != nil }

    /// Default categories added on this device wait for iCloud's first answer; until then nothing
    /// is uploaded, so whatever the metadata knows about the server came from the owner's account.
    private var waitsForFirstAnswer: Bool { dataManager.defaultCategoriesState == .provisional }

    /// Call after a fetch succeeded. Returns true when uploads were waiting for it.
    @discardableResult
    private func settleDefaultCategories(_ engine: CKSyncEngine) -> Bool {
        guard engine === self.engine, waitsForFirstAnswer, lastError == nil else { return false }
        var dataset = dataManager.cloudSyncDataset
        dataset.settleDefaultCategories(accountHasData: metadata.knowsServerRecords, metadata: metadata)
        if dataset.userCategories != dataManager.userCategories { dataManager.applyCloudSyncDataset(dataset) }
        dataManager.finishDefaultCategories()
        captureLocalChanges()
        return true
    }

    private func localDataDidChange() {
        guard engine != nil else { return }
        debounce?.cancel()
        debounce = Task { [weak self] in
            try? await Task.sleep(for: Self.localChangeDelay)
            guard !Task.isCancelled else { return }
            self?.captureLocalChanges()
        }
    }

    /// Diffs local data against metadata and queues the differences on the engine.
    private func captureLocalChanges() {
        guard let engine else { return }
        debounce?.cancel()
        var items = dataManager.cloudSyncDataset.items()
        if waitsForFirstAnswer { items = CloudSyncTracker.withoutUnsentDefaults(items, metadata: metadata) }
        let changes = CloudSyncTracker.capture(items, metadata: &metadata, now: Date())
        guard !changes.isEmpty else { return }
        saveMetadata()
        engine.state.add(pendingRecordZoneChanges:
            changes.saves.map { .saveRecord(CloudSyncRecordMapper.recordID($0)) }
            + changes.deletes.map { .deleteRecord(CloudSyncRecordMapper.recordID($0)) })
    }

    private func queueAllForUpload(_ engine: CKSyncEngine, keepingDeletions: Bool = false) {
        metadata.resetServerState(keepingDeletions: keepingDeletions)
        saveMetadata()
        defaults.set(false, forKey: Keys.zoneCreated)
        engine.state.add(pendingDatabaseChanges: [.saveZone(CKRecordZone(zoneID: CloudSyncRecordMapper.zoneID))])
        let names = dataManager.cloudSyncDataset.items().keys
        let deleted = metadata.entries.filter { $0.value.isTombstone }.keys
        engine.state.add(pendingRecordZoneChanges:
            names.map { .saveRecord(CloudSyncRecordMapper.recordID($0)) }
            + deleted.map { .deleteRecord(CloudSyncRecordMapper.recordID($0)) })
        captureLocalChanges()
    }

    private var appleAccountHash: String? {
        CloudSyncRecordMapper.appleAccountHash(AppleAccountStore.shared.account?.userID)
    }

    // MARK: - Engine events (called through the delegate bridge)

    fileprivate func handle(_ event: CKSyncEngine.Event, engine: CKSyncEngine) {
        guard engine === self.engine else { return }
        switch event {
        case .stateUpdate(let update):
            saveState(update.stateSerialization)

        case .accountChange(let change):
            switch change.changeType {
            case .signIn(let currentUser):
                accountMismatch = false
                let user = CloudSyncRecordMapper.appleAccountHash(currentUser.recordName)
                let knownUser = defaults.string(forKey: Keys.iCloudUser)
                defaults.set(user, forKey: Keys.iCloudUser)
                // A new engine for the same iCloud user (see `startAfterSignIn`): what is known
                // about the server still holds, so nothing has to be uploaded again.
                guard knownUser == nil || knownUser != user else { break }
                // iCloud became available on this device: the owner's data is merged into it.
                // Metadata from before the user was stored is most likely this user's.
                queueAllForUpload(engine, keepingDeletions: knownUser == nil)
            case .switchAccounts:
                accountMismatch = false
                Task { await self.iCloudAccountSwitched() }
            case .signOut:
                metadata.resetServerState()
                saveMetadata()
                defaults.removeObject(forKey: Keys.iCloudUser)
                status = .noAccount
            @unknown default:
                break
            }

        case .fetchedDatabaseChanges(let changes):
            if let deletion = changes.deletions.first(where: { $0.zoneID == CloudSyncRecordMapper.zoneID }) {
                if deletion.reason == .deleted {
                    // Only account deletion on another device deletes the zone from code.
                    localDataWasCleared()
                    dataManager.clearAllData()
                    AppleAccountStore.shared.forgetAccount()
                } else {
                    // Purged in iCloud settings or reset: this device still has the data,
                    // and sync is always on, so upload it again.
                    queueAllForUpload(engine)
                }
            }

        case .fetchedRecordZoneChanges(let changes):
            applyFetched(changes)

        case .sentDatabaseChanges(let sent):
            if sent.savedZones.contains(where: { $0.zoneID == CloudSyncRecordMapper.zoneID }) {
                defaults.set(true, forKey: Keys.zoneCreated)
            }
            for failure in sent.failedZoneSaves {
                logger.error("Zone save failed: \(failure.error.localizedDescription, privacy: .public)")
                lastError = Self.message(for: failure.error)
            }

        case .sentRecordZoneChanges(let sent):
            handleSent(sent, engine: engine)

        case .willFetchChanges, .willSendChanges:
            // A new attempt: an earlier error counts only while something is still refused.
            if activity == 0, unsent.isEmpty { lastError = nil }
            activity += 1
            status = .syncing

        case .didFetchChanges, .didSendChanges:
            activity = max(0, activity - 1)
            if activity == 0 {
                if let lastError { status = .failed(lastError) } else { markSynced() }
            }

        case .didFetchRecordZoneChanges(let fetched):
            if let error = fetched.error {
                if error.code == .zoneNotFound || error.code == .userDeletedZone {
                    queueAllForUpload(engine)
                } else {
                    lastError = Self.message(for: error)
                }
            }

        case .willFetchRecordZoneChanges:
            break

        @unknown default:
            break
        }
    }

    fileprivate func nextBatch(_ context: CKSyncEngine.SendChangesContext, engine: CKSyncEngine) async -> CKSyncEngine.RecordZoneChangeBatch? {
        guard engine === self.engine, !waitsForFirstAnswer else { return nil }
        captureLocalChanges()
        let pending = engine.state.pendingRecordZoneChanges.filter { context.options.scope.contains($0) }
        guard !pending.isEmpty else { return nil }

        let items = dataManager.cloudSyncDataset.items()
        let entries = metadata.entries
        // A value deleted after it was queued has nothing to send; its deletion is queued separately.
        let stale = pending.filter {
            if case .saveRecord(let id) = $0 { return items[id.recordName] == nil || entries[id.recordName] == nil }
            return false
        }
        if !stale.isEmpty { engine.state.remove(pendingRecordZoneChanges: stale) }
        let accountHash = appleAccountHash
        let sendable = pending.filter { !stale.contains($0) }
        // Records are built lazily: the engine only asks for as many as fit in one request.
        return await CKSyncEngine.RecordZoneChangeBatch(pendingChanges: sendable) { id in
            guard let item = items[id.recordName], let entry = entries[id.recordName] else { return nil }
            return CloudSyncRecordMapper.record(for: item, entry: entry, appleAccountHash: accountHash)
        }
    }

    // MARK: - Applying server changes

    private func applyFetched(_ changes: CKSyncEngine.Event.FetchedRecordZoneChanges) {
        // Record unsaved local edits first so they are compared, not overwritten.
        captureLocalChanges()
        let zone = CloudSyncRecordMapper.zoneID
        let saves = changes.modifications.compactMap { modification -> CloudSyncRemoteRecord? in
            guard modification.record.recordID.zoneID == zone else { return nil }
            return CloudSyncRecordMapper.remoteRecord(from: modification.record)
        }
        let deletions = changes.deletions.filter { $0.recordID.zoneID == zone }.map(\.recordID.recordName)
        apply(saves: saves, deletions: deletions)
    }

    private func apply(saves: [CloudSyncRemoteRecord], deletions: [String]) {
        guard !saves.isEmpty || !deletions.isEmpty else { return }
        if let local = appleAccountHash,
           saves.contains(where: { $0.appleAccountHash != nil && $0.appleAccountHash != local }) {
            accountMismatch = true
        }
        var dataset = dataManager.cloudSyncDataset
        let result = CloudSyncMerge.apply(saves: saves, deletions: deletions, to: &dataset, metadata: &metadata)
        if result.dataChanged { dataManager.applyCloudSyncDataset(dataset) }
        saveMetadata()
        if let engine {
            let settled = result.settled.flatMap { name -> [CKSyncEngine.PendingRecordZoneChange] in
                let id = CloudSyncRecordMapper.recordID(name)
                return [.saveRecord(id), .deleteRecord(id)]
            }
            if !settled.isEmpty { engine.state.remove(pendingRecordZoneChanges: settled) }
            let ids = result.resend.map { CKSyncEngine.PendingRecordZoneChange.saveRecord(CloudSyncRecordMapper.recordID($0)) }
                + result.redelete.map { .deleteRecord(CloudSyncRecordMapper.recordID($0)) }
            if !ids.isEmpty { engine.state.add(pendingRecordZoneChanges: ids) }
        }
        // Derived local changes (merged categories, a newer recurring cursor) upload now.
        captureLocalChanges()
    }

    private func handleSent(_ sent: CKSyncEngine.Event.SentRecordZoneChanges, engine: CKSyncEngine) {
        let previouslyUnsent = unsent
        for record in sent.savedRecords {
            let name = record.recordID.recordName
            unsent.remove(.saveRecord(record.recordID))
            guard metadata.entries[name] != nil else { continue }
            metadata.entries[name]?.systemFields = CloudSyncRecordMapper.encodeSystemFields(record)
        }
        for id in sent.deletedRecordIDs {
            unsent.remove(.deleteRecord(id))
            if metadata.entries[id.recordName]?.isTombstone == true { metadata.entries[id.recordName] = nil }
        }
        for (id, error) in sent.failedRecordDeletes {
            if error.code == .unknownItem, metadata.entries[id.recordName]?.isTombstone == true {
                metadata.entries[id.recordName] = nil
            } else {
                logger.error("Delete failed: \(error.localizedDescription, privacy: .public)")
                if !Self.isRetriedByEngine(error.code) { unsent.insert(.deleteRecord(id)) }
            }
        }

        var conflicts: [CloudSyncRemoteRecord] = []
        var retry: [CKSyncEngine.PendingRecordZoneChange] = []
        for failure in sent.failedRecordSaves {
            let id = failure.record.recordID
            switch failure.error.code {
            case .serverRecordChanged:
                if let server = failure.error.serverRecord, let remote = CloudSyncRecordMapper.remoteRecord(from: server) {
                    conflicts.append(remote)
                }
            case .zoneNotFound:
                defaults.set(false, forKey: Keys.zoneCreated)
                engine.state.add(pendingDatabaseChanges: [.saveZone(CKRecordZone(zoneID: CloudSyncRecordMapper.zoneID))])
                metadata.entries[id.recordName]?.systemFields = nil
                retry.append(.saveRecord(id))
            case .unknownItem:
                metadata.entries[id.recordName]?.systemFields = nil
                retry.append(.saveRecord(id))
            case let code where Self.isRetriedByEngine(code):
                break
            case .operationCancelled, .batchRequestFailed:
                unsent.insert(.saveRecord(id))
            case .quotaExceeded:
                unsent.insert(.saveRecord(id))
                lastError = "icloud_sync_error_quota".localized
            default:
                unsent.insert(.saveRecord(id))
                logger.error("Save failed: \(failure.error.localizedDescription, privacy: .public)")
                lastError = Self.message(for: failure.error)
            }
        }
        saveMetadata()
        if unsent != previouslyUnsent { savePending(Array(unsent)) }
        if !retry.isEmpty { engine.state.add(pendingRecordZoneChanges: retry) }
        // Last-modified-wins against the server copy; a local winner is resent on its change tag.
        if !conflicts.isEmpty { apply(saves: conflicts, deletions: []) }
    }

    /// The only errors after which CKSyncEngine keeps a change queued (see its header).
    private static func isRetriedByEngine(_ code: CKError.Code) -> Bool {
        switch code {
        case .notAuthenticated, .accountTemporarilyUnavailable, .networkFailure, .networkUnavailable,
             .requestRateLimited, .serviceUnavailable, .zoneBusy: return true
        default: return false
        }
    }

    // MARK: - Status

    private func markSynced() {
        lastError = nil
        let now = Date()
        lastSyncedAt = now
        defaults.set(now, forKey: Keys.lastSyncedAt)
        status = .upToDate
    }

    private func fail(_ error: Error) {
        if let ckError = error as? CKError, ckError.code == .notAuthenticated {
            status = .noAccount
            return
        }
        lastError = Self.message(for: error)
        status = .failed(lastError ?? error.localizedDescription)
    }

    static func message(for error: Error) -> String {
        guard let ckError = error as? CKError else { return error.localizedDescription }
        switch ckError.code {
        case .notAuthenticated: return "icloud_sync_status_no_account".localized
        case .networkUnavailable, .networkFailure: return "icloud_sync_error_network".localized
        case .quotaExceeded: return "icloud_sync_error_quota".localized
        case .serviceUnavailable, .requestRateLimited, .zoneBusy: return "icloud_sync_error_busy".localized
        case .permissionFailure, .badContainer, .missingEntitlement: return "icloud_sync_error_not_configured".localized
        default: return ckError.localizedDescription
        }
    }

    // MARK: - Persistence

    private var metadataURL: URL { directory.appendingPathComponent("metadata.json") }
    private var stateURL: URL { directory.appendingPathComponent("engine-state.json") }
    /// Changes still pending when sync stopped for a profile switch, and `unsent` ones.
    private var pendingURL: URL { directory.appendingPathComponent("pending.json") }

    private struct PendingChanges: Codable {
        var saves: [String]
        var deletes: [String]
    }

    private func savePending(_ changes: [CKSyncEngine.PendingRecordZoneChange]) {
        var pending = PendingChanges(saves: [], deletes: [])
        for change in changes {
            switch change {
            case .saveRecord(let id): pending.saves.append(id.recordName)
            case .deleteRecord(let id): pending.deletes.append(id.recordName)
            @unknown default: break
            }
        }
        guard !pending.saves.isEmpty || !pending.deletes.isEmpty else {
            try? FileManager.default.removeItem(at: pendingURL)
            return
        }
        write(try? JSONEncoder().encode(pending), to: pendingURL)
    }

    private func restorePending(on engine: CKSyncEngine) {
        guard let data = try? Data(contentsOf: pendingURL),
              let pending = try? JSONDecoder().decode(PendingChanges.self, from: data) else { return }
        // An item deleted or restored since then has its newer change queued already; keep that one.
        let saves = pending.saves.filter { metadata.entries[$0]?.isTombstone != true }
        let deletes = pending.deletes.filter { metadata.entries[$0]?.isTombstone != false }
        engine.state.add(pendingRecordZoneChanges:
            saves.map { .saveRecord(CloudSyncRecordMapper.recordID($0)) }
            + deletes.map { .deleteRecord(CloudSyncRecordMapper.recordID($0)) })
        unsent = []
        try? FileManager.default.removeItem(at: pendingURL)
    }

    /// Runs `work` but returns after `limit` even if it is still running.
    private static func wait(atMost limit: Duration, for work: @escaping @MainActor () async -> Void) async {
        await withCheckedContinuation { (continuation: CheckedContinuation<Void, Never>) in
            let once = ResumeOnce(continuation)
            Task { @MainActor in
                await work()
                once.resume()
            }
            Task { @MainActor in
                try? await Task.sleep(for: limit)
                once.resume()
            }
        }
    }

    private func saveMetadata() {
        write(try? JSONEncoder().encode(metadata), to: metadataURL)
    }

    private func saveState(_ state: CKSyncEngine.State.Serialization) {
        write(try? JSONEncoder().encode(state), to: stateURL)
    }

    private func loadState() -> CKSyncEngine.State.Serialization? {
        guard let data = try? Data(contentsOf: stateURL) else { return nil }
        return try? JSONDecoder().decode(CKSyncEngine.State.Serialization.self, from: data)
    }

    private func write(_ data: Data?, to url: URL) {
        guard let data else { return }
        do {
            try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
            try data.write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        } catch {
            logger.error("Could not save sync state: \(error.localizedDescription, privacy: .public)")
        }
    }
}

/// Resumes a continuation once; both callers run on the main actor.
private final class ResumeOnce: @unchecked Sendable {
    private var continuation: CheckedContinuation<Void, Never>?

    init(_ continuation: CheckedContinuation<Void, Never>) { self.continuation = continuation }

    @MainActor func resume() {
        continuation?.resume()
        continuation = nil
    }
}

/// CKSyncEngine holds its delegate weakly and calls it off the main actor; this hops to the controller.
private final class CloudSyncEngineDelegateBridge: CKSyncEngineDelegate, @unchecked Sendable {
    private weak var controller: CloudSyncController?

    @MainActor init(controller: CloudSyncController) { self.controller = controller }

    func handleEvent(_ event: CKSyncEngine.Event, syncEngine: CKSyncEngine) async {
        await MainActor.run { [weak controller] in controller?.handle(event, engine: syncEngine) }
    }

    func nextRecordZoneChangeBatch(_ context: CKSyncEngine.SendChangesContext, syncEngine: CKSyncEngine) async -> CKSyncEngine.RecordZoneChangeBatch? {
        guard let controller else { return nil }
        return await controller.nextBatch(context, engine: syncEngine)
    }
}
