import AuthenticationServices
import LocalAuthentication
import PhotosUI
import SwiftUI

/// Display rules for the signed-in Apple ID, shared by Settings and the Account screen.
enum AppleAccountDisplay {
    /// Full name, then email, then "Apple ID" (Apple only shares name and email on first sign-in).
    static func title(for account: AppleAccount?) -> String {
        nonEmpty(account?.fullName) ?? nonEmpty(account?.email) ?? "account_apple_id".localized
    }

    /// Email under the name, only when it adds information beyond the title.
    static func detail(for account: AppleAccount?) -> String? {
        guard let email = nonEmpty(account?.email), email != title(for: account) else { return nil }
        return email
    }

    private static func nonEmpty(_ value: String?) -> String? {
        guard let value = value?.trimmingCharacters(in: .whitespacesAndNewlines), !value.isEmpty else { return nil }
        return value
    }
}

/// The optional Apple account: sign in, sign out, or delete the account with all data.
struct AccountView: View {
    @ObservedObject private var store = AppleAccountStore.shared
    @State private var confirmingSignOut = false
    @State private var confirmingDelete = false
    @State private var isDeleting = false
    @State private var deleteError: String?
    @State private var confirmingRestore = false
    @State private var isRestoring = false
    @State private var restoreResult: String?
    @ObservedObject private var dataManager = DataManager.shared
    @State private var showingPhotoPicker = false
    @State private var photoItem: PhotosPickerItem?
    @State private var cropImage: CropImage?
    @Environment(\.dismiss) private var dismiss

    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        List {
            profileHeader

            Group {
                if store.account != nil {
                    Section {
                        Button { confirmingRestore = true } label: {
                            HStack(spacing: 8) {
                                Text((isRestoring ? "icloud_restore_running" : "icloud_restore").localized)
                                if isRestoring { ProgressView() }
                            }
                            .frame(maxWidth: .infinity)
                        }
                        .disabled(isRestoring || isDeleting)
                        .accessibilityIdentifier("account.restore")
                    } footer: {
                        Text("icloud_restore_footer".localized)
                    }

                    Section {
                        Button(role: .destructive) { confirmingSignOut = true } label: {
                            Text("account_sign_out".localized).frame(maxWidth: .infinity)
                        }
                        .disabled(isRestoring)
                        .accessibilityIdentifier("account.signOut")
                    } footer: {
                        Text("account_local_data_footer".localized)
                    }

                    Section {
                        Button(role: .destructive) { confirmingDelete = true } label: {
                            HStack(spacing: 8) {
                                Text("account_delete".localized)
                                if isDeleting { ProgressView() }
                            }
                            .frame(maxWidth: .infinity)
                        }
                        .disabled(isDeleting || isRestoring)
                        .accessibilityIdentifier("account.delete")
                    } footer: {
                        Text("account_delete_footer".localized)
                    }
                } else {
                    Section {
                        SignInWithAppleButton(.signIn) { request in
                            request.requestedScopes = [.fullName, .email]
                        } onCompletion: { result in
                            store.handle(result)
                        }
                        // Apple's rule: white button on dark backgrounds, black on light.
                        .signInWithAppleButtonStyle(colorScheme == .dark ? .white : .black)
                        .frame(height: 52)
                        .clipShape(Capsule())
                        .listRowInsets(EdgeInsets())
                        .listRowBackground(Color.clear)
                        .accessibilityIdentifier("account.signIn")
                    } footer: {
                        if let message = store.errorMessage {
                            Text(message).foregroundStyle(.red)
                        } else {
                            Text("account_sign_in_footer".localized)
                        }
                    }
                }
            }
            .listRowBackground(SettingsRowGround())
        }
        .listStyle(.insetGrouped)
        .scrollContentBackground(.hidden)
        .background { cityBackground }
        .navigationTitle("account_title".localized)
        .navigationBarTitleDisplayMode(.inline)
        .tint(colorScheme == .dark ? .white : OnboardingPalette.ink)
        .alert("account_sign_out_confirm_title".localized, isPresented: $confirmingSignOut) {
            Button("cancel".localized, role: .cancel) { }
            Button("account_sign_out".localized, role: .destructive) {
                dismiss()
                store.signOut()
            }
        } message: {
            Text("account_sign_out_confirm_message".localized)
        }
        .alert("icloud_restore_confirm_title".localized, isPresented: $confirmingRestore) {
            Button("cancel".localized, role: .cancel) { }
            Button("icloud_restore_action".localized) { restore() }
        } message: {
            Text("icloud_restore_confirm_message".localized)
        }
        .alert("icloud_restore".localized, isPresented: Binding(get: { restoreResult != nil }, set: { if !$0 { restoreResult = nil } })) {
            Button("ok".localized) { restoreResult = nil }
        } message: { Text(restoreResult ?? "") }
        .alert("account_delete_confirm_title".localized, isPresented: $confirmingDelete) {
            Button("cancel".localized, role: .cancel) { }
            Button("delete".localized, role: .destructive) { authenticateAndDelete() }
        } message: {
            Text("account_delete_confirm_message".localized)
        }
        .alert("account_delete".localized, isPresented: Binding(get: { deleteError != nil }, set: { if !$0 { deleteError = nil } })) {
            Button("ok".localized) { deleteError = nil }
        } message: { Text(deleteError ?? "") }
        .fullScreenCover(item: $cropImage) { item in
            ProfilePhotoCropView(image: item.image) { photo in
                dataManager.updateProfilePhoto(photo)
                cropImage = nil
            } onCancel: {
                cropImage = nil
            }
        }
        .photosPicker(isPresented: $showingPhotoPicker, selection: $photoItem, matching: .images)
        .onChange(of: photoItem) { _, item in
            guard let item else { return }
            Task {
                if let data = try? await item.loadTransferable(type: Data.self),
                   let image = UIImage(data: data) {
                    cropImage = CropImage(image: image)
                }
                photoItem = nil
            }
        }
    }

    /// Large centered avatar, name and email, like the Apple ID page. No row background.
    private var profileHeader: some View {
        let account = store.account
        let detail = AppleAccountDisplay.detail(for: account)
        return Section {
            VStack(spacing: 4) {
                photoMenu(for: account)
                    .padding(.bottom, 8)
                Text(account == nil ? "account_not_signed_in".localized : AppleAccountDisplay.title(for: account))
                    .font(.custom("Big Shoulders Display", size: 30, relativeTo: .title).weight(.heavy))
                    .foregroundStyle(colorScheme == .dark ? OnboardingPalette.fg : OnboardingPalette.ink)
                    .multilineTextAlignment(.center)
                    .accessibilityIdentifier("account.name")
                if let detail {
                    Text(detail)
                        .font(.subheadline)
                        .foregroundStyle(colorScheme == .dark ? OnboardingPalette.silver : .secondary)
                        .multilineTextAlignment(.center)
                        .accessibilityIdentifier("account.email")
                }
            }
            .frame(maxWidth: .infinity)
            .padding(.top, 4)
            .accessibilityElement(children: .contain)
            .listRowBackground(Color.clear)
            .listRowInsets(EdgeInsets())
        }
    }

    /// The avatar opens a small menu: choose a photo from Photos, or remove it.
    private func photoMenu(for account: AppleAccount?) -> some View {
        Menu {
            Button {
                showingPhotoPicker = true
            } label: {
                Label("account_photo_choose".localized, systemImage: "photo")
            }
            if dataManager.user.photo != nil {
                Button(role: .destructive) {
                    dataManager.updateProfilePhoto(nil)
                } label: {
                    Label("account_photo_remove".localized, systemImage: "trash")
                }
            }
        } label: {
            avatar(for: account)
                .overlay(alignment: .bottomTrailing) {
                    Image(systemName: "camera.fill")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(OnboardingPalette.ink)
                        .frame(width: 26, height: 26)
                        .background(Circle().fill(.white))
                        .overlay(Circle().strokeBorder(Color.black.opacity(0.15), lineWidth: 1))
                }
        }
        .accessibilityLabel("account_photo_choose".localized)
        .accessibilityIdentifier("account.photo")
    }

    /// The user's photo when set; otherwise a white circle with the first letter of the name (or email); a person glyph when
    /// there is neither. Signed out: a quiet tile instead of the white circle.
    private func avatar(for account: AppleAccount?) -> some View {
        let source = account?.fullName.flatMap { $0.isEmpty ? nil : $0 } ?? account?.email
        let initial = source?.trimmingCharacters(in: .whitespaces).first
        return ZStack {
            if let photo = ProfilePhoto.image(from: dataManager.user.photo) {
                Image(uiImage: photo)
                    .resizable()
                    .scaledToFill()
                    .clipShape(Circle())
            } else if account == nil {
                Circle().fill(Color.primary.opacity(0.12))
                Image(systemName: "person.fill")
                    .font(.system(size: 34, weight: .medium))
                    .foregroundStyle(.secondary)
            } else {
                Circle().fill(.white)
                    .overlay(Circle().strokeBorder(Color.black.opacity(colorScheme == .dark ? 0 : 0.12), lineWidth: 1))
                if let initial {
                    Text(String(initial).uppercased())
                        .font(OnboardingPalette.display(42))
                        .foregroundStyle(OnboardingPalette.ink)
                } else {
                    Image(systemName: "person.fill")
                        .font(.system(size: 34, weight: .medium))
                        .foregroundStyle(OnboardingPalette.ink)
                }
            }
        }
        .frame(width: 84, height: 84)
        .accessibilityHidden(true)
    }

    /// Same ground as Settings: the dashboard's flat ink at night, the blurred day city by day.
    @ViewBuilder
    private var cityBackground: some View {
        if colorScheme == .dark {
            NightTheme.ink
                .ignoresSafeArea()
                .accessibilityHidden(true)
        } else {
            ZStack(alignment: .bottom) {
                Color(.systemBackground)
                NightCityView(page: .privacy, reduceMotion: true, showsOverlay: false)
                    .aspectRatio(City.W / City.H, contentMode: .fill)
                    .blur(radius: 14)
                    .opacity(0.55)
            }
            .ignoresSafeArea()
            .accessibilityHidden(true)
        }
    }

    private func restore() {
        isRestoring = true
        Task {
            let before = dataManager.expenses.count
            let finished = await CloudSyncController.shared.restoreFromICloud()
            isRestoring = false
            let added = max(0, dataManager.expenses.count - before)
            restoreResult = finished
                ? String(format: "icloud_restore_done".localized, added)
                : "icloud_restore_failed".localized
        }
    }

    private func authenticateAndDelete() {
        isDeleting = true
        Task {
            defer { isDeleting = false }
            // deviceOwnerAuthentication falls back to the passcode when Face ID is unavailable or fails.
            let approved = (try? await LAContext().evaluatePolicy(.deviceOwnerAuthentication,
                                                                  localizedReason: "account_delete_auth_reason".localized)) ?? false
            guard approved else { return }
            // iCloud first: if it fails, nothing is deleted and the owner can retry.
            do {
                try await CloudSyncController.shared.deleteAllCloudData()
            } catch {
                deleteError = "account_delete_failed".localized
                return
            }
            CloudSyncController.shared.localDataWasCleared()
            DataManager.shared.clearAllData()
            Haptics.deleted()
            dismiss()
            store.forgetAccount()
        }
    }
}

/// A picked photo waiting in the crop screen.
private struct CropImage: Identifiable {
    let id = UUID()
    let image: UIImage
}
