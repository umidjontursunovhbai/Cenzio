# Shell tokens and helpers (for area workers)

All tokens live in `tokens.css` (`:root` for sizes, `.phone[data-theme]` for colors). Use them instead of literals. Old names keep working as aliases.

## Type (font shorthands: `font: var(--d-title)`)
- `--d-hero` big money figure on Home. `--d-month` month header. `--d-title` large nav title. `--d-amount` card amounts (alias `--t-amount-xl` for the 52 px hero is `--d-hero`).
- `--d-stat` small stat figures. `--d-heading` (alias `--t-heading`, 21/600 Big Shoulders) section headings above groups. `--d-label` (alias `--t-group`) list section headers, color `--fg-2`.
- Body: `--t-body` 17/400, `--t-body-md` 17/500, `--t-body-sb` 17/600. Secondary: `--t-sub` 15, `--t-sub-sb`. Footnote / caption: `--t-foot` 13 (alias `--t-caption`), `--t-foot-sb`, `--t-micro` 11.

## Spacing and sizes
- `--page-x` 16 (alias `--page-margin`): card/group inset from the screen edge. `--text-x` 20: free text and headers outside cards.
- `--card-pad` 16, `--card-pad-hero` 20. `--gap-section` 32 between sections, `--gap-group` 24 between groups, `--gap-heading` 8 heading to its content.
- Rows: `--row-1` 48 (alias `--row-h`), `--row-2` 60 two-line (alias `--row-h-2`), `--row-pad-x` 16, `--row-gap` 12, `--icon-chip` 32, `--sep-inset-icon` 60 (separator start when the row has an icon chip).
- Radii: `--r-group` 22 cards and groups, `--r-inner` 12 (alias `--r-nested`) things inside a card, `--r-chip` 9 icon chips, `--r-pill` 999, `--r-popup` 28, `--sheet-radius` 34.
- Icons: `--ic-row` 18, `--ic-nav` 22, `--ic-chevron` 13. Buttons: `--btn-h` 52, `--btn-h-compact` 44, `--chip-h` 34, `--nav-btn` 44.
- Scroll room under the floating tab bar: `--tabbar-inset` (96 px). Tab-stack scrollers already get it; use `.tabbar-inset` only on your own extra scroll areas. Do not add a second spacer.

## Colors
- Text `--fg`, `--fg-2` (secondary, AA in light), `--fg-3` (tertiary, not for body text).
- Status text and pills: `--status-green`, `--status-orange`, `--status-red` (light #248A3D / #C93400 / #D70015, dark system green/orange/red). Use these for "+27%", over-budget amounts, etc.
- `--seg-thumb` segmented thumb, `--swipe-alt` the non-destructive swipe action, `--sheet-bg`, `--sheet-dim`.

## Numbers (data.js)
- `Store.fmt(n)` full amount: "7,534,000 so'm". Use for any amount a person reads as a value.
- `Store.fmtCompact(n, {unit:false})` charts, legends, chips: "5M so'm", "5.2M so'm", "875K so'm"; never ".0"; `unit:false` only on chart axes.
- `Store.pct(n)` change badges: takes a percent number, returns "+27%", "-3%", "0%". No decimals. `{sign:false}` drops the plus.

## Shared classes
`.heading`, `.section-header`, `.amount-xl`, `.amount`, `.stat`, `.unit`, `.caption`, `.inset-list` + `.row` (`.two` for two lines), `.row-icon`, `.row-detail` (shrinks with ellipsis), `.card` / `.card.hero` / `.inner`, `.btn-primary`, `.btn-secondary`, `.btn-compact` (`.quiet`), `.btn-icon` (`.filled`), `.chip`, `.pill` (`.ok` `.warn` `.bad` `.plain`), `.seg`, `.toggle`, `.empty-state`, `.status-scrim` (automatic on pages whose nav bar is hidden).
`UI.navButton({ icon, round: true, filled: true, title })` gives the 44 px round glass nav button.

## Motion
- Press states: `.pressable` and the shared buttons show the pressed look on touch-down (0 ms) and ease back on release. Do the same for your own pressables: `:active { transition-duration: 0ms }`.
- `UI.releaseCurve(rest, v, lo, hi)` -> `{ dur, ease }`. Call it when a drag ends: `rest` = px left to travel, `v` = release speed toward the target in px/ms, `lo`/`hi` = duration clamp in ms. The curve starts at the finger's speed, so there is no jump. Example: `var c = UI.releaseCurve(W - x, v, 220, 450); el.style.transition = 'transform ' + c.dur + 'ms ' + c.ease;`
- Sheets take `detents: ['medium', 'large']`, `['large']` or `['fraction:0.65', 'large']`.
- Reduce Motion: one source. `App.reduceMotion()` is true when the OS setting is on or the URL has `?reduce=1`; `.phone.reduce-motion` is set at the same time and a `cenzio-motion` window event fires on change. CSS under it: keyframe animations end at once, transitions are capped at `--dur-reduce` (200 ms) so they read as crossfades, never hard cuts. Put `.motion-only` on purely decorative moving parts to hide them. Gestures (pager, swipe rows, sheets) still follow the finger; only the automatic slides become fades.
