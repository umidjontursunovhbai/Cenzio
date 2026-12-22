import AuthenticationServices
import Foundation
import Security

/// The signed-in Apple ID. Name and email are only delivered by Apple on the first
/// authorization, so they are kept from the stored copy on later sign-ins.
struct AppleAccount: Codable, Equatable {
    let userID: String
    var fullName: String?
    var email: String?
}

/// Owns the optional Sign in with Apple session. Expenses never depend on this state;
/// it only decides whether the welcome screen is shown.
@MainActor
final class AppleAccountStore: ObservableObject {
    static let shared = AppleAccountStore()

    enum State: Equatable {
        case checking
        case signedOut
        case signedIn(AppleAccount)
    }

    @Published private(set) var state: State = .checking
    /// Localized message for the last non-cancellation sign-in failure.
    @Published private(set) var errorMessage: String?
    /// The owner chose "Continue without account" on the welcome screen, or signed out later.
    @Published private(set) var hasSkippedSignIn: Bool

    #if DEBUG
    /// Debug builds skip the onboarding for a signed-in owner. Set the launch environment
    /// variable SMARTSPEND_SHOW_ONBOARDING=1 to see it on every launch again.
    @Published private var debugShowsOnboarding =
        ProcessInfo.processInfo.environment["SMARTSPEND_SHOW_ONBOARDING"] == "1"
    #endif

    /// The welcome screen shows until the owner signs in or continues without an account.
    var showsWelcome: Bool {
        #if DEBUG
        // Debug builds can force the onboarding on launch (see debugShowsOnboarding).
        if debugShowsOnboarding, state != .checking { return true }
        #endif
        // signing in is optional (PRODUCT.md, App Review 5.1.1): skipping once is remembered
        if case .signedOut = state { return !hasSkippedSignIn }
        return false
    }

    var account: AppleAccount? {
        if case .signedIn(let account) = state { return account }
        return nil
    }

    private let keychain = AppleAccountKeychain(service: "ai.humblebee.smartspend.apple-account")
    private var revocationObserver: NSObjectProtocol?
    /// A sign-in or sign-out is swapping the stored profile; credential checks wait for it.
    private var isSwitchingProfile = false
    private static let skippedSignInKey = "account.skippedSignIn"

    private init() {
        hasSkippedSignIn = UserDefaults.standard.bool(forKey: Self.skippedSignInKey)
        if let stored = keychain.load() {
            state = .signedIn(stored)
        } else {
            // Nothing stored means nothing to verify: show the gate at once instead of a blank screen.
            state = .signedOut
        }
        revocationObserver = NotificationCenter.default.addObserver(
            forName: ASAuthorizationAppleIDProvider.credentialRevokedNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            Task { @MainActor in self?.signOut() }
        }
    }

    // MARK: - Sign in

    func handle(_ result: Result<ASAuthorization, Error>) {
        switch result {
        case .success(let authorization):
            guard let credential = authorization.credential as? ASAuthorizationAppleIDCredential else {
                errorMessage = "apple_signin_error_generic".localized
                return
            }
            let incoming = AppleAccount(
                userID: credential.user,
                fullName: Self.formattedName(credential.fullName),
                email: credential.email
            )
            let merged = Self.merge(stored: keychain.load(), incoming: incoming)
            keychain.save(merged)
            errorMessage = nil
            isSwitchingProfile = true
            Task {
                // This Apple ID's own data is in place before the app shows it.
                await ProfileSwitcher.shared.activate(userID: merged.userID)
                #if DEBUG
                debugShowsOnboarding = false
                #endif
                state = .signedIn(merged)
                isSwitchingProfile = false
                CloudSyncController.shared.startAfterSignIn()
            }
        case .failure(let error):
            if Self.isCancellation(error) {
                errorMessage = nil
            } else {
                errorMessage = error.localizedDescription.isEmpty
                    ? "apple_signin_error_generic".localized
                    : error.localizedDescription
            }
        }
    }

    /// "Continue without account" on the welcome screen: opens the app signed out.
    /// The owner can still sign in later from Settings.
    func continueWithoutAccount() {
        errorMessage = nil
        setSkippedSignIn(true)
    }

    /// Signing out parks this account's data on the iPhone and shows the welcome screen.
    /// Signing in again with the same Apple ID brings the data back.
    func signOut() {
        Task { await endSession() }
    }

    /// After account deletion: forget the Apple ID, drop its parked data, show the welcome screen.
    func forgetAccount() {
        let userID = account?.userID ?? keychain.load()?.userID
        Task {
            // Everything was just deleted: do not upload the emptied profile's settings again.
            await CloudSyncController.shared.stop(sendPending: false)
            await endSession()
            if let userID { ProfileSwitcher.shared.removeSavedProfile(userID: userID) }
        }
    }

    /// Stops sync and swaps to the guest profile before the session ends, so the welcome
    /// screen and a later "Continue without account" never show this account's data.
    private func endSession() async {
        isSwitchingProfile = true
        await ProfileSwitcher.shared.activate(userID: nil)
        keychain.delete()
        errorMessage = nil
        setSkippedSignIn(false)
        state = .signedOut
        isSwitchingProfile = false
    }

    private func setSkippedSignIn(_ skipped: Bool) {
        hasSkippedSignIn = skipped
        UserDefaults.standard.set(skipped, forKey: Self.skippedSignInKey)
    }

    /// Re-validates the stored Apple ID with Apple. Call on launch and when the app becomes active.
    func refreshCredentialState() async {
        guard !isSwitchingProfile else { return }
        guard let stored = keychain.load() else {
            state = .signedOut
            return
        }
        let outcome: CredentialCheck
        do {
            let credentialState = try await Self.credentialState(for: stored.userID)
            outcome = .state(credentialState)
        } catch {
            outcome = .failed
        }
        // The keychain may have been cleared, or a sign-in started, while the check was in flight.
        guard !isSwitchingProfile else { return }
        let current = keychain.load()
        let resolved = Self.resolve(outcome, stored: current)
        if case .signedOut = resolved, current != nil {
            // revoked while the app was closed: same as signOut()
            await endSession()
            return
        }
        state = resolved
    }

    // MARK: - Pure rules (unit-tested)

    enum CredentialCheck: Equatable {
        case state(ASAuthorizationAppleIDProvider.CredentialState)
        case failed
    }

    /// Maps a credential check to the session state.
    /// `.revoked` / `.notFound` sign out; `.authorized` keeps the session; a failed or
    /// transient check keeps a stored account signed in.
    nonisolated static func resolve(_ check: CredentialCheck, stored: AppleAccount?) -> State {
        guard let stored else { return .signedOut }
        switch check {
        case .state(.revoked), .state(.notFound):
            return .signedOut
        case .state(.authorized), .failed:
            return .signedIn(stored)
        case .state:
            // `.transferred` or future cases: keep the user signed in.
            return .signedIn(stored)
        }
    }

    /// Apple only returns name and email on the first authorization; keep the stored
    /// values when a later sign-in for the same user returns nil.
    nonisolated static func merge(stored: AppleAccount?, incoming: AppleAccount) -> AppleAccount {
        guard let stored, stored.userID == incoming.userID else { return incoming }
        return AppleAccount(
            userID: incoming.userID,
            fullName: nonEmpty(incoming.fullName) ?? stored.fullName,
            email: nonEmpty(incoming.email) ?? stored.email
        )
    }

    nonisolated static func isCancellation(_ error: Error) -> Bool {
        if let authError = error as? ASAuthorizationError, authError.code == .canceled { return true }
        let nsError = error as NSError
        return nsError.domain == ASAuthorizationError.errorDomain
            && nsError.code == ASAuthorizationError.Code.canceled.rawValue
    }

    // MARK: - Helpers

    private nonisolated static func nonEmpty(_ value: String?) -> String? {
        guard let trimmed = value?.trimmingCharacters(in: .whitespacesAndNewlines), !trimmed.isEmpty else {
            return nil
        }
        return trimmed
    }

    private static func formattedName(_ components: PersonNameComponents?) -> String? {
        guard let components else { return nil }
        let name = PersonNameComponentsFormatter.localizedString(from: components, style: .default)
        return nonEmpty(name)
    }

    private static func credentialState(for userID: String) async throws
        -> ASAuthorizationAppleIDProvider.CredentialState {
        try await withCheckedThrowingContinuation { continuation in
            ASAuthorizationAppleIDProvider().getCredentialState(forUserID: userID) { state, error in
                if let error {
                    continuation.resume(throwing: error)
                } else {
                    continuation.resume(returning: state)
                }
            }
        }
    }
}

/// Minimal Keychain wrapper storing one JSON-encoded `AppleAccount`.
private struct AppleAccountKeychain {
    let service: String
    private let accountKey = "apple-account"

    private var baseQuery: [String: Any] {
        [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: accountKey,
        ]
    }

    func load() -> AppleAccount? {
        var query = baseQuery
        query[kSecReturnData as String] = true
        query[kSecMatchLimit as String] = kSecMatchLimitOne
        var result: AnyObject?
        guard SecItemCopyMatching(query as CFDictionary, &result) == errSecSuccess,
              let data = result as? Data else { return nil }
        return try? JSONDecoder().decode(AppleAccount.self, from: data)
    }

    func save(_ account: AppleAccount) {
        guard let data = try? JSONEncoder().encode(account) else { return }
        let attributes: [String: Any] = [
            kSecValueData as String: data,
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
        ]
        let status = SecItemUpdate(baseQuery as CFDictionary, attributes as CFDictionary)
        if status == errSecItemNotFound {
            var add = baseQuery
            add.merge(attributes) { _, new in new }
            SecItemAdd(add as CFDictionary, nil)
        }
    }

    func delete() {
        SecItemDelete(baseQuery as CFDictionary)
    }
}
