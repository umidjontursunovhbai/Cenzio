import SwiftUI
import UIKit

/// Bottom-trailing entry controls: a visible microphone for voice entry and
/// a plus for the manual form, placed within thumb reach above the tab bar.
struct ExpenseEntryBar: View {
    @Environment(\.floatingTabBarClearance) private var tabBarClearance
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @ObservedObject private var flags = FeatureFlags.shared
    var accessibilityPrefix: String
    /// A street figure standing on the Add button (dashboard only).
    var figure: StreetFigure?
    /// Dashboard style: a 44 pt "Add expense" pill beside a 44 pt mic, no figure.
    var compact = false
    /// Compact only: scrolling down leaves just the plus.
    var scroll: AddButtonScroll?
    var isRecording = false
    var isProcessing = false
    var onAdd: () -> Void
    var onVoice: () -> Void
    var onStop: () -> Void
    /// When set, the voice button turns into a cancel (xmark) button while the expense is prepared.
    var onCancel: (() -> Void)? = nil

    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOverEnabled

    private var showsLabel: Bool { voiceOverEnabled || scroll?.isCollapsed != true }
    private var isBusy: Bool { isRecording || isProcessing }

    var body: some View {
        if compact {
            compactBar
        } else {
            regularBar
        }
    }

    private var compactBar: some View {
        HStack(spacing: 8) {
            Button(action: onAdd) {
                HStack(spacing: 6) {
                    Image("hero-plus")
                        .renderingMode(.template)
                        .resizable()
                        .scaledToFit()
                        .frame(width: 16, height: 16)
                    if showsLabel {
                        Text("add_expense".localized)
                            .font(.system(size: 15, weight: .semibold))
                            .lineLimit(1)
                            .transition(.opacity)
                    }
                }
                .foregroundStyle(isBusy ? NightTheme.secondaryLabel : (colorScheme == .dark ? NightTheme.ink : .white))
                // 14 + the 16 pt plus + 14: a 44 pt circle without the text.
                .padding(.horizontal, showsLabel ? 18 : 14)
                .frame(height: 44)
                .clipShape(Capsule())
                // Disabled during voice: the shared empty capsule with a hairline, no shadow.
                .background(Capsule().fill(isBusy ? NightTheme.iconFill : NightTheme.figure(colorScheme)))
                .overlay { if isBusy { Capsule().strokeBorder(NightTheme.hair, lineWidth: 1) } }
                .shadow(color: .black.opacity(isBusy ? 0 : 0.25), radius: 10, x: 0, y: 5)
                .contentShape(Capsule())
            }
            .buttonStyle(PressEffectButtonStyle())
            .disabled(isRecording || isProcessing)
            .accessibilityLabel("add_expense".localized)
            .accessibilityIdentifier("\(accessibilityPrefix).add-expense")

            if flags.voiceEnabled || isRecording || isProcessing {
                voiceButton(size: 44, iconSize: 18, tint: .primary)
            }
        }
        .padding(.trailing, iOSDesignSystem.Spacing.screenMargin)
        .padding(.bottom, 12 + tabBarClearance)
    }

    private func voiceButton(size: CGFloat, iconSize: CGFloat, tint: Color) -> some View {
        Button {
            if isProcessing {
                guard let onCancel else { return }
                UIImpactFeedbackGenerator(style: .light).impactOccurred()
                onCancel()
                return
            }
            UIImpactFeedbackGenerator(style: isRecording ? .light : .heavy).impactOccurred()
            if isRecording { onStop() } else { onVoice() }
        } label: {
            ZStack {
                if isProcessing {
                    ProgressView()
                        .transition(.opacity)
                } else {
                    Image(systemName: isRecording ? "stop.fill" : "mic.fill")
                        .font(.system(size: iconSize, weight: .semibold))
                        .foregroundStyle(isRecording ? Color.white : tint)
                        .contentTransition(reduceMotion ? .opacity : .symbolEffect(.replace))
                        .transition(.opacity)
                }
            }
            .frame(width: size, height: size)
            .background {
                Circle().fill(Color(.systemRed)).opacity(isRecording ? 1 : 0)
            }
            .animation(.snappy(duration: 0.25), value: isRecording)
            .animation(.snappy(duration: 0.25), value: isProcessing)
            .liquidGlassSurface(Circle())
            .elevatedBackdrop(Circle())
            .contentShape(Circle())
        }
        .buttonStyle(PressEffectButtonStyle())
        // The mic is the one stop control; while the expense is prepared it shows a spinner.
        .disabled(isProcessing)
        .accessibilityIdentifier("\(accessibilityPrefix).voice-expense")
        .accessibilityLabel(isRecording ? voiceText("Stop recording", "Остановить запись", "Yozishni to‘xtatish") : isProcessing ? voiceText("Preparing expense", "Подготовка расхода", "Xarajat tayyorlanmoqda") : voiceText("Add expense by voice", "Добавить расход голосом", "Xarajatni ovoz bilan qo‘shish"))
    }

    private var regularBar: some View {
        HStack(spacing: 12) {
            // Keep the button while a recording is in flight so it can still be stopped.
            if flags.voiceEnabled || isRecording || isProcessing {
                voiceButton(size: 56, iconSize: 20, tint: .accentColor)
            }

            Button(action: onAdd) {
                Image("hero-plus")
                    .renderingMode(.template)
                    .resizable()
                    .scaledToFit()
                    .frame(width: 24, height: 24)
                    .foregroundStyle(colorScheme == .dark ? NightTheme.ink : .white)
                    .frame(width: 56, height: 56)
                    .background(Circle().fill(NightTheme.figure(colorScheme)))
                    .shadow(color: .black.opacity(0.25), radius: 10, x: 0, y: 5)
                    .contentShape(Circle())
            }
            .modifier(OptionalKerbFigure(figure: figure))
            .buttonStyle(PressEffectButtonStyle())
            .disabled(isRecording || isProcessing)
            .accessibilityIdentifier("\(accessibilityPrefix).add-expense")
            .accessibilityLabel("add_expense".localized)
        }
        .padding(.trailing, iOSDesignSystem.Spacing.screenMargin)
        .padding(.bottom, 12 + tabBarClearance)
    }
}

extension NightTheme {
    /// Toasts, selection bar, voice card and mic: #121620 at night, white by day, 96%.
    static let elevatedSolid = Color(UIColor { trait in
        trait.userInterfaceStyle == .dark
            ? UIColor(red: 18 / 255, green: 22 / 255, blue: 32 / 255, alpha: 0.96)
            : UIColor(white: 1, alpha: 0.96)
    })
}

extension EnvironmentValues {
    /// Height a floating tab bar covers at the bottom of a tab's content.
    @Entry var floatingTabBarClearance: CGFloat = 0
}

extension View {
    /// Near-solid elevated ground under a floating control, so rows never show through it.
    func elevatedBackdrop<S: Shape>(_ shape: S) -> some View {
        background(shape.fill(NightTheme.elevatedSolid))
    }

    /// Pins the entry bar to the bottom-trailing corner of a screen.
    func expenseEntryBar(_ bar: ExpenseEntryBar, hidden: Bool = false) -> some View {
        overlay(alignment: .bottomTrailing) {
            if !hidden { bar }
        }
    }
}

/// Adds `kerbFigure` only when a figure is given.
private struct OptionalKerbFigure: ViewModifier {
    let figure: StreetFigure?

    func body(content: Content) -> some View {
        if let figure {
            content.kerbFigure(figure, alignment: .center, inset: 0, height: 26)
        } else {
            content
        }
    }
}
