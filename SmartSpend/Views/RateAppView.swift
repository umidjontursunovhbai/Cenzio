import SwiftUI

/// Custom rating popup. 4-5 stars go to the App Store review page,
/// 1-3 stars open an email so the user can tell us what to improve.
struct RateAppView: View {
    /// Numeric App Store ID of Cenzio (App Store Connect > App Information > Apple ID).
    static let appStoreID = "6827398944"
    static let feedbackEmail = "umidjon.muydinov@icloud.com"

    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL
    @State private var stars = 0

    var body: some View {
        VStack(spacing: 18) {
            Image(systemName: "star.bubble.fill")
                .font(.system(size: 44))
                .foregroundStyle(.yellow)
            Text("rate_popup_title".localized)
                .font(.title3.weight(.semibold))
            Text("rate_popup_message".localized)
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
            HStack(spacing: 10) {
                ForEach(1...5, id: \.self) { i in
                    Button {
                        stars = i
                    } label: {
                        Image(systemName: i <= stars ? "star.fill" : "star")
                            .font(.system(size: 34))
                            .foregroundStyle(.yellow)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("\(i)")
                }
            }
            Button(action: submit) {
                Text("rate_popup_submit".localized)
                    .font(.headline)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 12)
            }
            .buttonStyle(.borderedProminent)
            .disabled(stars == 0)
            Button("rate_popup_not_now".localized) { dismiss() }
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
        .padding(24)
        .presentationDetents([.height(380)])
        .presentationDragIndicator(.visible)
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
