//
//  SmartSpendApp.swift
//  SmartSpend
//
//  Created by Umidjon Tursunov on 23/08/2025.
//

import Siren
import SwiftUI
import UIKit
import UserNotifications

@main
struct SmartSpendApp: App {
    @UIApplicationDelegateAdaptor(SmartSpendAppDelegate.self) private var appDelegate

    init() {
        NightTheme.applyNavigationTitleFont()
    }

    var body: some Scene {
        WindowGroup {
            AppRootView()
                .onAppear {
                    debugLog("✅ App window appeared")
                }
                // No scroll bars anywhere; this environment value reaches every screen and sheet.
                .scrollIndicators(.hidden)
        }
    }
}

/// Registers for the silent CloudKit pushes that tell iCloud sync another device changed data.
final class SmartSpendAppDelegate: NSObject, UIApplicationDelegate {
    /// Shows an "update available" alert when the App Store has a newer version than this one.
    /// Siren reads the public App Store lookup for this bundle ID; no release step is needed.
    private func startUpdatePrompt() {
        guard ProcessInfo.processInfo.environment["SMARTSPEND_UI_TEST_SKIP_SIGNIN"] != "1" else { return }
        let siren = Siren.shared
        siren.apiManager = APIManager(countryCode: Locale.current.region?.identifier)
        siren.rulesManager = RulesManager(
            globalRules: Rules(promptFrequency: .daily, forAlertType: .option),
            showAlertAfterCurrentVersionHasBeenReleasedForDays: 0
        )
        siren.wail()
    }

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        // No rubber-band overscroll: lists stop at their ends instead of springing past and back.
        UIScrollView.appearance().bounces = false
        // Also covers UIKit-backed scrolling (Form, List) that SwiftUI's modifier may not reach.
        UIScrollView.appearance().showsVerticalScrollIndicator = false
        UIScrollView.appearance().showsHorizontalScrollIndicator = false
        // Before launch ends, so a tap that starts the app is not lost.
        UNUserNotificationCenter.current().delegate = NotificationRouter.shared
        SpendingAlerts.shared.start()
        // Shows the stored Apple ID's own data; sync runs only while signed in.
        let userID = AppleAccountStore.shared.account?.userID
        ProfileSwitcher.shared.prepareAtLaunch(userID: userID)
        if userID != nil { CloudSyncController.shared.start() }
        application.registerForRemoteNotifications()
        startUpdatePrompt()
        return true
    }

    func application(_ application: UIApplication, didReceiveRemoteNotification userInfo: [AnyHashable: Any],
                     fetchCompletionHandler completionHandler: @escaping (UIBackgroundFetchResult) -> Void) {
        guard userInfo["ck"] != nil else { // CloudKit pushes carry a "ck" payload
            completionHandler(.noData)
            return
        }
        Task {
            await CloudSyncController.shared.didReceiveRemoteNotification()
            completionHandler(.newData)
        }
    }
}

/// Shows the welcome screen until the owner signs in with Apple or continues without an
/// account. Each Apple ID sees only its own data (see `ProfileStore`).
private struct AppRootView: View {
    @StateObject private var account = AppleAccountStore.shared
    @AppStorage(AppearanceMode.storageKey) private var appearance = AppearanceMode.system
    /// Language picked in Settings ("" = same as iPhone). Keying the tree on it redraws every
    /// screen in the new language right away.
    @AppStorage(AppLanguage.storageKey, store: AppLanguage.defaults) private var languageCode = ""
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private static let skipsSignIn =
        ProcessInfo.processInfo.environment["SMARTSPEND_UI_TEST_SKIP_SIGNIN"] == "1"

    var body: some View {
        Group {
            if Self.skipsSignIn {
                ContentView()
            } else {
                if account.state == .checking {
                    Color(.systemBackground).ignoresSafeArea()
                } else if account.showsWelcome {
                    SignInGateView(store: account)
                        .transition(.opacity)
                } else {
                    ContentView()
                        .transition(.opacity)
                }
            }
        }
        .animation(reduceMotion ? nil : .easeInOut(duration: 0.35), value: account.showsWelcome)
        .id(languageCode)
        .environment(\.locale, AppLanguage.override?.locale ?? .autoupdatingCurrent)
        .onAppear { appearance.apply() }
        .onChange(of: appearance) { _, mode in mode.apply() }
        .task {
            FeatureFlags.shared.refresh()
            guard !Self.skipsSignIn else { return }
            await account.refreshCredentialState()
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active { FeatureFlags.shared.refresh() }
            guard phase == .active, !Self.skipsSignIn else { return }
            CloudSyncController.shared.sceneDidBecomeActive()
            Task { await account.refreshCredentialState() }
        }
    }
}
