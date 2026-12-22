# Shell tokens and helpers (for area workers)

All tokens live in `tokens.css` (`:root` for sizes, `.phone[data-theme]` for colors). Use them instead of literals. Old names keep working as aliases.

## Type (font shorthands: `font: var(--d-title)`)
- `--d-hero` big money figure on Home. `--d-month` month header. `--d-title` large nav title. `--d-amount` card amounts (alias `--t-amount-xl` for the 52 px hero is `--d-hero`).
- `--d-stat` small stat figures. `--d-heading` (alias `--t-heading`, 21/600 Big Shoulders) section headings above groups. `--d-label` (alias `--t-group`) list section headers, color `--fg-2`.
- Body: `--t-body` 17/400, `--t-body-md` 17/500, `--t-body-sb` 17/600. Secondary: `--t-sub` 15, `--t-sub-sb`. Footnote / caption: `--t-foot` 13 (alias `--t-caption`), `--t-foot-sb`, `--t-micro` 11.
- No letter-spacing: the phone text widths match the untracked fonts, SF and Big Shoulders.
- `--t-body` / `--t-sub` / `--t-foot` are 20.33 / 18 / 15.67 px high, one line on the phone. Text that wraps sets its own line height: 22 / 20 / 18 px.

## Spacing and sizes
- `--page-x` 16 (alias `--page-margin`): card/group inset from the screen edge. `--text-x` 20: free text and headers outside cards. Exception: Dashboard groups are inset 20.
- `--card-pad` 16, `--card-pad-hero` 20. `--gap-section` 32 between sections, `--gap-group` 24 between groups, `--gap-heading` 8 heading to its content.
- Rows: `--row-1` 48 (alias `--row-h`), `--row-2` 60 two-line (alias `--row-h-2`), `--row-pad-x` 16, `--row-gap` 12, `--icon-chip` 32, `--sep-inset-icon` 60 (separator start when the row has an icon chip).
- Radii: `--r-group` 22 cards and groups, `--r-inner` 12 (alias `--r-nested`) things inside a card, `--r-chip` 9 icon chips, `--r-pill` 999, `--r-popup` 28, `--sheet-radius` 34.
- Icons: `--ic-row` 18, `--ic-nav` 22, `--ic-chevron` 13. Buttons: `--btn-h` 52, `--btn-h-compact` 44, `--chip-h` 34, `--nav-btn` 44.
- Scroll room under the floating tab bar: `--tabbar-inset` (80 px: 46 above the 34 safe area, CompactTabBar.clearance). Tab-stack scrollers already get it; use `.tabbar-inset` only on your own extra scroll areas. Do not add a second spacer.

## Colors
- Text `--fg`, `--fg-2` (secondary, AA in light), `--fg-3` (tertiaryLabel, .3 alpha in both themes, not for body text).
- Glass: `--tab-glass` the tab bar, `--bar-glass` toolbar and back buttons, `--glass-rim` their edge (a box-shadow, bright along the top and bottom in dark).
- Status text and pills: `--status-green`, `--status-orange`, `--status-red` (light #248A3D / #C93400 / #D70015, dark system green/orange/red). Use these for "+27%", over-budget amounts, etc.
- System colours are the iOS 26 palette: red #FF383C / #FF4245, orange #FF8D28 / #FF9230, green #34C759 / #30D158 (light / dark). `--fg` is `.primary` (#000 / #FFF); #EEF1F6 is only the accent and the figures.
- `--systemRed` ... `--systemGray`: the 13 category colours, by the name the app stores in `UserCategory.colorName`. A category's `color` in data.js holds that name; use `var(--systemOrange)`.
- `--seg-thumb` segmented thumb, `--swipe-alt` the non-destructive swipe action, `--sheet-bg`, `--sheet-dim`.

## Numbers (data.js)
- `Store.fmt(n)` full amount: "7,534,000 so'm". Use for any amount a person reads as a value.
- `Store.fmtCompact(n, {unit:false})` charts, legends, chips, as CurrencyFormatter.formatChartCompact writes them: "146K so'm", "5.2M so'm", "€5.2M"; never ".0"; `unit:false` only on chart axes.
- `Store.pct(n)` change badges: takes a percent number, returns "+27%", "-3%", "0%". No decimals. `{sign:false}` drops the plus.

## Shared classes
`.heading`, `.section-header`, `.amount-xl`, `.amount`, `.stat`, `.unit`, `.caption`, `.inset-list` + `.row` (`.two` for two lines), `.row-icon`, `.row-detail` (shrinks with ellipsis), `.card` / `.card.hero` / `.inner`, `.btn-primary`, `.btn-secondary`, `.btn-compact` (`.quiet`), `.btn-icon` (`.filled`), `.chip`, `.pill` (`.ok` `.warn` `.bad` `.plain`), `.seg`, `.toggle`, `.empty-state`, `.status-scrim` (automatic on pages whose nav bar is hidden).
`UI.navButton({ icon, round: true, filled: true, title })` gives the 44 px round glass nav button. Text buttons in the nav bar are 44 px capsules, 16 px from the edge; the back button is a round chevron without a title.

## Motion
- `--snappy`: SwiftUI `.snappy(duration: 0.3)` as a `linear()` curve; give it 1.5 x the SwiftUI duration (0.3 s -> 450 ms), the time the spring needs to settle.
- Press states: `.pressable` and the shared buttons show the pressed look on touch-down (0 ms) and ease back on release. Do the same for your own pressables: `:active { transition-duration: 0ms }`.
- `UI.releaseCurve(rest, v, lo, hi)` -> `{ dur, ease }`. Call it when a drag ends: `rest` = px left to travel, `v` = release speed toward the target in px/ms, `lo`/`hi` = duration clamp in ms. The curve starts at the finger's speed, so there is no jump. Example: `var c = UI.releaseCurve(W - x, v, 220, 450); el.style.transition = 'transform ' + c.dur + 'ms ' + c.ease;`
- Sheets take `detents: ['medium', 'large']`, `['large']`, `['fraction:0.65', 'large']` or `['height:360']`.
- Reduce Motion: one source. `App.reduceMotion()` is true when the OS setting is on or the URL has `?reduce=1`; `.phone.reduce-motion` is set at the same time and a `cenzio-motion` window event fires on change. CSS under it: keyframe animations end at once, transitions are capped at `--dur-reduce` (200 ms) so they read as crossfades, never hard cuts. Put `.motion-only` on purely decorative moving parts to hide them. Gestures (pager, swipe rows, sheets) still follow the finger; only the automatic slides become fades.
