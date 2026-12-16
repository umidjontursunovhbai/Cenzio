import SwiftUI

extension View {
    /// Asks before something is deleted: the question and Delete in one group at the bottom of the
    /// screen, Cancel below it. Drawn here because iOS 26 turns `confirmationDialog` into a small
    /// bubble without Cancel and puts a glass plate behind a short sheet.
    /// `action` runs once the question is gone, before `isPresented` turns false.
    func deleteSheet(_ title: String, message: String? = nil, button: String = "delete".localized,
                     isPresented: Binding<Bool>, action: @escaping () -> Void) -> some View {
        modifier(DeleteSheetModifier(title: title, message: message, button: button,
                                     isPresented: isPresented, action: action))
    }
}

private struct DeleteSheetModifier: ViewModifier {
    let title: String
    let message: String?
    let button: String
    @Binding var isPresented: Bool
    let action: () -> Void

    @State private var covered = false
    @State private var confirmed = false

    func body(content: Content) -> some View {
        content
            .onChange(of: isPresented) { _, asks in if asks { cover(true) } }
            .fullScreenCover(isPresented: $covered) {
                if confirmed { action() }
                confirmed = false
                isPresented = false
            } content: {
                DeleteSheet(title: title, message: message, button: button) { delete in
                    confirmed = delete
                    cover(false)
                }
            }
    }

    /// The cover itself appears at once; the sheet inside it does the moving.
    private func cover(_ on: Bool) {
        var transaction = Transaction()
        transaction.disablesAnimations = true
        withTransaction(transaction) { covered = on }
    }
}

struct DeleteSheet: View {
    let title: String
    let message: String?
    let button: String
    /// Called after the sheet has moved away; true for Delete.
    let close: (Bool) -> Void

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var isUp = false
    @State private var isLeaving = false

    private static let shape = RoundedRectangle(cornerRadius: 14, style: .continuous)

    var body: some View {
        ZStack(alignment: .bottom) {
            Color.black.opacity(isUp ? 0.3 : 0)
                .contentShape(Rectangle())
                .onTapGesture { leave(false) }
                .accessibilityHidden(true)

            if isUp {
                groups
                    .transition(reduceMotion ? .opacity : .move(edge: .bottom))
            }
        }
        .ignoresSafeArea()
        .presentationBackground(.clear)
        .accessibilityAddTraits(.isModal)
        .accessibilityAction(.escape) { leave(false) }
        .onAppear {
            withAnimation(.timingCurve(0.32, 0.72, 0, 1, duration: 0.38)) { isUp = true }
        }
    }

    private var groups: some View {
        VStack(spacing: 8) {
            VStack(spacing: 0) {
                VStack(spacing: 2) {
                    Text(title).fontWeight(.semibold)
                    if let message { Text(message) }
                }
                .font(.footnote)
                .foregroundStyle(NightTheme.secondaryLabel)
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)
                .padding(EdgeInsets(top: 14, leading: 16, bottom: 13, trailing: 16))
                .frame(maxWidth: .infinity)
                .accessibilityElement(children: .combine)
                .accessibilityAddTraits(.isHeader)

                Rectangle().fill(NightTheme.askLine).frame(height: 0.5)

                row(button, color: Color(.systemRed), weight: .regular) { leave(true) }
                    .accessibilityIdentifier("deleteSheet.delete")
            }
            .background(NightTheme.askFill)
            .background(.ultraThinMaterial)
            .clipShape(Self.shape)

            row("cancel".localized, color: NightTheme.accent, weight: .semibold) { leave(false) }
                .background(NightTheme.askCancel)
                .clipShape(Self.shape)
                .accessibilityIdentifier("deleteSheet.cancel")
        }
        .padding(.horizontal, 8)
        .padding(.bottom, 30)
    }

    private func leave(_ delete: Bool) {
        guard !isLeaving else { return }
        isLeaving = true
        withAnimation(.timingCurve(0.4, 0, 0.6, 1, duration: 0.26)) { isUp = false } completion: { close(delete) }
    }

    private func row(_ title: String, color: Color, weight: Font.Weight, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.title3.weight(weight))
                .foregroundStyle(color)
                .frame(maxWidth: .infinity, minHeight: 57)
                .contentShape(Rectangle())
        }
        .buttonStyle(PressedRowStyle())
    }

    private struct PressedRowStyle: ButtonStyle {
        func makeBody(configuration: Configuration) -> some View {
            configuration.label.background(configuration.isPressed ? NightTheme.iconFill : .clear)
        }
    }
}
