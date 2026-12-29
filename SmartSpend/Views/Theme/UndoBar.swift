import SwiftUI

/// "2 moved to Deleted · Undo": a capsule that stays for a few seconds after something was deleted.
/// The screen owns the timer and where the bar sits.
struct UndoBar: View {
    static let duration: Duration = .seconds(5)

    let message: String
    let identifier: String
    let undo: () -> Void

    var body: some View {
        HStack(spacing: iOSDesignSystem.Spacing.medium) {
            HeroIcon("trash", size: 18)
                .foregroundStyle(NightTheme.secondaryLabel)
            Text(message)
                .font(.subheadline.weight(.medium))
                .lineLimit(1)
            Spacer(minLength: 0)
            Button("exp_undo".localized, action: undo)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(.primary)
                .frame(minHeight: iOSDesignSystem.Size.minimumTapTarget)
                .accessibilityIdentifier(identifier)
        }
        .padding(.horizontal, iOSDesignSystem.Spacing.large)
        .liquidGlassSurface(Capsule())
        .elevatedBackdrop(Capsule())
    }
}
