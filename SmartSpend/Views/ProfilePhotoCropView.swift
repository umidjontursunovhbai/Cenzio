import SwiftUI

/// Picked photo inside a circle: pinch to zoom, drag to move, then Choose saves the
/// part inside the circle as the profile photo. The photo always covers the circle.
struct ProfilePhotoCropView: View {
    let image: UIImage
    let onChoose: (Data) -> Void
    let onCancel: () -> Void

    @State private var scale: CGFloat = 1
    @State private var lastScale: CGFloat = 1
    @State private var offset: CGSize = .zero
    @State private var lastOffset: CGSize = .zero
    /// Drag translation not yet folded into `lastOffset`, and the part of the current
    /// drag's translation that already is (a pinch ended mid-drag). Same for the pinch.
    @State private var drag: CGSize = .zero
    @State private var dragUsed: CGSize = .zero
    @State private var mag: CGFloat = 1
    @State private var magUsed: CGFloat = 1
    /// Pinch point, from the view center.
    @State private var pinchAnchor: CGSize = .zero

    var body: some View {
        GeometryReader { geo in
            let d = min(geo.size.width - 40, 340)
            let base = d / min(image.size.width, image.size.height)
            let k = base * scale
            let center = CGPoint(x: geo.size.width / 2, y: geo.size.height / 2)
            ZStack {
                Color.black.ignoresSafeArea()
                Image(uiImage: image)
                    .resizable()
                    .frame(width: image.size.width * k, height: image.size.height * k)
                    .offset(offset)
                    .position(center)
                // dim everything outside the circle; drawn in the same space as the ring and
                // the photo, reaching past the safe area so it still covers the whole screen
                Path { p in
                    p.addRect(CGRect(x: -1000, y: -1000, width: geo.size.width + 2000, height: geo.size.height + 2000))
                    p.addEllipse(in: CGRect(x: center.x - d / 2, y: center.y - d / 2, width: d, height: d))
                }
                .fill(Color.black.opacity(0.6), style: FillStyle(eoFill: true))
                .allowsHitTesting(false)
                Circle()
                    .strokeBorder(Color.white.opacity(0.7), lineWidth: 1)
                    .frame(width: d, height: d)
                    .allowsHitTesting(false)
            }
            .contentShape(Rectangle())
            .gesture(
                SimultaneousGesture(
                    MagnifyGesture()
                        .onChanged { v in
                            pinchAnchor = CGSize(width: v.startLocation.x - center.x, height: v.startLocation.y - center.y)
                            mag = v.magnification / magUsed
                            scale = min(5, max(1, lastScale * mag))
                            refit(base: base, d: d)
                        }
                        .onEnded { _ in
                            commit()
                            magUsed = 1
                        },
                    DragGesture()
                        .onChanged { v in
                            drag = CGSize(width: v.translation.width - dragUsed.width,
                                          height: v.translation.height - dragUsed.height)
                            refit(base: base, d: d)
                        }
                        .onEnded { _ in
                            commit()
                            dragUsed = .zero
                        }
                )
            )
            .overlay(alignment: .bottom) {
                HStack {
                    Button("cancel".localized, action: onCancel)
                    Spacer()
                    Button("account_photo_use".localized) {
                        // the circle in image points: center minus offset, side d / k
                        let side = d / k
                        let cx = image.size.width / 2 - offset.width / k
                        let cy = image.size.height / 2 - offset.height / k
                        let crop = CGRect(x: cx - side / 2, y: cy - side / 2, width: side, height: side)
                        if let data = ProfilePhoto.make(from: image, crop: crop) { onChoose(data) }
                    }
                    .fontWeight(.semibold)
                    .accessibilityIdentifier("crop.choose")
                }
                .font(.body)
                .foregroundStyle(.white)
                .padding(.horizontal, 28)
                .padding(.bottom, 24)
            }
        }
    }

    /// Zoom keeps the photo point under the pinch in place; the drag moves on top of it.
    private func refit(base: CGFloat, d: CGFloat) {
        let r = scale / lastScale
        let next = CGSize(width: pinchAnchor.width * (1 - r) + lastOffset.width * r + drag.width,
                          height: pinchAnchor.height * (1 - r) + lastOffset.height * r + drag.height)
        offset = clamp(next, k: base * scale, d: d)
    }

    /// Folds the current zoom and drag into the resting state.
    private func commit() {
        lastScale = scale
        lastOffset = offset
        dragUsed = CGSize(width: dragUsed.width + drag.width, height: dragUsed.height + drag.height)
        drag = .zero
        magUsed *= mag
        mag = 1
    }

    /// Keeps the photo covering the circle.
    private func clamp(_ o: CGSize, k: CGFloat, d: CGFloat) -> CGSize {
        let mx = max(0, (image.size.width * k - d) / 2)
        let my = max(0, (image.size.height * k - d) / 2)
        return CGSize(width: min(mx, max(-mx, o.width)), height: min(my, max(-my, o.height)))
    }
}
