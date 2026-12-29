import SwiftUI

/// Custom rating popup. 4-5 stars go to the App Store review page,
/// 1-3 stars open an email so the user can tell us what to improve.
struct RateAppView: View {
    /// Numeric App Store ID of Cenzio (App Store Connect > App Information > Apple ID).
    static let appStoreID = "6827398944"
    static let feedbackEmail = "umidjon.muydinov@icloud.com"

    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var stars = 0

    var body: some View {
        VStack(spacing: 20) {
            VStack(spacing: 8) {
                Text("rate_popup_title".localized)
                    .font(NightTheme.display(28, weight: .heavy, relativeTo: .title2))
                    .foregroundStyle(NightTheme.accent)
                Text("rate_popup_message".localized)
                    .font(.subheadline)
                    .foregroundStyle(NightTheme.secondaryLabel)
                    .multilineTextAlignment(.center)
            }
            HStack(spacing: 12) {
                ForEach(1...5, id: \.self) { i in
                    Button {
                        stars = i
                    } label: {
                        Image(systemName: i <= stars ? "star.fill" : "star")
                            .font(.system(size: 30, weight: .medium))
                            .contentTransition(reduceMotion ? .opacity : .symbolEffect(.replace))
                            .foregroundStyle(i <= stars ? NightTheme.accent : NightTheme.secondaryLabel.opacity(0.6))
                            .frame(width: 48, height: 48)
                            .background(NightTheme.iconFill, in: Circle())
                    }
                    .buttonStyle(PressEffectButtonStyle())
                    .sensoryFeedback(.selection, trigger: stars)
                    .accessibilityLabel("\(i)")
                }
            }
            .animation(.snappy(duration: 0.2), value: stars)
            Button(action: submit) {
                Text("rate_popup_submit".localized)
                    .font(.headline)
                    .foregroundStyle(colorScheme == .dark ? NightTheme.ink : .white)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 14)
                    .background(NightTheme.accent, in: Capsule())
            }
            .buttonStyle(PressEffectButtonStyle())
            .opacity(stars == 0 ? 0.35 : 1)
            .disabled(stars == 0)
            Button("rate_popup_not_now".localized) { dismiss() }
                .font(.subheadline.weight(.medium))
                .foregroundStyle(NightTheme.secondaryLabel)
        }
        .padding(.horizontal, 24)
        .padding(.top, 28)
        .padding(.bottom, 16)
        .presentationDetents([.height(360)])
        .presentationDragIndicator(.visible)
        .presentationBackground { NightGround() }
    }

    private func submit() {
        let target: String
        if stars >= 4 {
            target = "https://apps.apple.com/app/id\(Self.appStoreID)?action=write-review"
        } else {
            let subject = "Cenzio feedback (\(stars) stars)"
                .addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
            target = "mailto:\(Self.feedbackEmail)?subject=\(subject)"
        }
        if let url = URL(string: target) { openURL(url) }
        dismiss()
    }
}
