# Changes: expenses area (Expenses tab, Recurring tab and their screens)

- Recurring - "1 bills" now "1 bill" (plural helper) - IMPROVEMENT (port to Swift)
- Expenses - header count and Deleted menu count say "1 item" for one - IMPROVEMENT (port to Swift)
- Expenses list - 20px bottom space after the last group, plus a scroll-edge fade behind the Add Expense pill and tab bar, so rows fade out instead of colliding with the pill - IMPROVEMENT (port to Swift)
- Expenses - filter chips row fades at both edges, so a cut chip reads as "scroll for more" - IMPROVEMENT (port to Swift)
- Add Expense - amount is now a big centered Big Shoulders 800 number (68pt, shrinks to fit long values like 1,250,000,000) with the currency label above; it fills the empty upper area; the title, category and date card sits right above the Save bar; amount gets focus first, Return moves to the title - IMPROVEMENT (port to Swift)
- Edit Expense - same big amount at the top (compact), error line under it - IMPROVEMENT (port to Swift)
- Add/Edit/Voice/Recurring forms - disabled Save is an empty fill capsule with a hairline and dim label, not a 35% faded white button (both themes); same for the disabled Add Expense pill during voice - IMPROVEMENT (port to Swift)
- Forms - save bar background matches the grouped page (was a white band in light mode); a short fade above the skyline where the form scrolls under it - IMPROVEMENT (port to Swift)
- Forms - mini skyline in light mode: soft ink buildings with white windows (buildings were invisible) - IMPROVEMENT (port to Swift)
- Forms - section headers use Big Shoulders 600 17pt like the shared section header - SAME AS APP (DESIGN.md type)
- Recurring form - amount field weight 700 (was 400) - IMPROVEMENT (port to Swift)
- Edit Recurring - no "N past charges will be added" note when editing (save never backfills on edit) - IMPROVEMENT (port to Swift)
- Recurring - overdue banner shows a warning triangle (icon was missing and fell back to a tag) - SAME AS APP
- Rows - titles wrap to 2 lines before truncating, so long titles next to big amounts stay readable - IMPROVEMENT (port to Swift)
- Undo toast, selection bar, voice status card - near-solid elevated background; text behind no longer bleeds through - IMPROVEMENT (port to Swift)
- Mic button - solid elevated background (rows showed through it) - IMPROVEMENT (port to Swift)
- Menus - destructive items have a red icon too; "Deleted Expenses" count is a subtitle line - SAME AS APP (iOS menu style)
- Custom range sheet - unicode arrows replaced with drawn heroicons - SAME AS APP
- Deleted Expenses - footer says "Swipe left to restore" (actions are a trailing swipe; app string says "right") - IMPROVEMENT (port to Swift: fix Localizable string)
- Empty states - street building visible in light mode - IMPROVEMENT (port to Swift)
- Deleted list, Recurring empty state - removed own bottom spacers (core pads tab scrollers now) - SAME AS APP

## Round 2 (REVIEW-expenses.md, REVIEW-motion.md)
- Add / Edit / Voice result / Add recurring - one amount layout: first row of the Details group, currency label leading, 34pt display value trailing, autofocus kept; 68pt centered hero removed (PRODUCT.md rejects a huge typed amount) - IMPROVEMENT (port to Swift)
- Add recurring - amount moved above title so all four forms match - IMPROVEMENT (port to Swift)
- Long-press on expense, deleted and recurring rows - iOS context menu: lifted row preview, dimmed blurred page, menu below or above the preview, never over it - SAME AS APP (.contextMenu)
- Recurring select mode - circle on the leading side like Expenses; circles slide in only when select mode starts - SAME AS APP
- Street figures - drawn only where Swift draws them: shopper on the Expenses title (hidden in select mode), snacker pacing beside Today, cyclist on Add/Edit/Voice section headers, walker on Add recurring "Expense Details", walker and pacing cyclist in empty states at Swift positions - SAME AS APP
- Empty states - lamp glow is a radial gradient like EmptyStreetView - SAME AS APP
- Rows - titles one line with ellipsis, row height 60, amounts never shrink (15pt when very long), recurring status never truncated - SAME AS APP (lineLimit 1)
- Form save bar - never rises at the end of the scroll (cover under the bar no longer adds scroll overflow) - SAME AS APP
- Search fields - native clear button hidden, only the custom one shows - SAME AS APP
- Filter chips - trailing inset kept when scrolled; active or category chip scrolled into view; category chip collapses when cleared - IMPROVEMENT (port to Swift: ScrollViewReader.scrollTo)
- Add Expense smart suggestions - chips only at confidence 0.6+, auto category only at 0.8+ and never over a user pick, whole-word matching with stopwords, price only from exact title matches - IMPROVEMENT (port to Swift)
- Title field - grows to 3 lines then scrolls - SAME AS APP (lineLimit 1...3)
- Skyline - compact variant while typing instead of cropping roofs - IMPROVEMENT (port to Swift)
- Light mode - due/overdue tinted text darkened for contrast; icon keeps the pure tint - IMPROVEMENT (port to Swift)
- Undo toast - Undo button has a 44pt hit target - SAME AS APP
- Voice - header subtitle and search fade while the capsule shows; capsule has waveform, label and cancel only; mic is the one stop control and shows a spinner while processing; waveform bars scale per level every 100ms - IMPROVEMENT (port to Swift)
- Swipe actions - icon over label on every action, no pressed fill while dragging, action layer hidden at rest (no hairline bleed), open row closes when the list scrolls - SAME AS APP
- Empty states - one pattern: display title, sentence case, sub body; "No recurring expenses", "No results for ..." - IMPROVEMENT (port to Swift: Localizable strings)
- Custom range calendar - one continuous band with caps on start/end and rounding at week ends - SAME AS APP
- Add recurring Upcoming - three dates, no ellipsis row; footer "Then every month." before the backfill note - IMPROVEMENT (port to Swift)
- Separators - inset to the text edge (60pt after icons) on all cards; "All Categories" has an icon so the list aligns - SAME AS APP
- Save - keeps its enabled look while saving; repeat taps ignored - SAME AS APP
- New expense row - insert animation plays once after the cover closes, height from 0 (no 43px jump), fade 200ms - IMPROVEMENT (port to Swift: insert after dismiss)
- Press states - show at once on touch-down, ease back on release - SAME AS APP
- Reduced motion - 1ms durations like tokens.css; context menu included - SAME AS APP
- Deleted Expenses (also pushed from Settings) - Restore swipe uses accent, Delete uses red tokens; "28 days left" instead of "28d left" - IMPROVEMENT (port to Swift: Localizable string)

## Round 3 (TOKENS.md, REVIEW-consistency.md)
- All expenses screens - type, radii, spacing, row heights, icon chips and button sizes now use tokens.css (--d-*/--t-*, --r-*, --page-x/--text-x, --gap-*, --row-1/2, --icon-chip, --btn-h*, --chip-h, --nav-btn); no SF literals left - SAME AS APP
- Day and group headings - --d-heading for content headings, --d-label in --fg-2 for form labels, 20pt left edge, 32pt above a section, 8pt below - SAME AS APP
- Cards - 22pt groups with the dark glass hairline like Dashboard and Settings; nested date cards, frequency tiles, date pills on --r-inner - SAME AS APP
- Form rows - 48pt one-line rows, 17pt text; amount row uses --d-amount (30pt) - SAME AS APP
- Voice result cards - "Expense 1" label is sentence case, no uppercase kicker - IMPROVEMENT (port to Swift)
- Mono accent - category glyphs in the form category row and suggestion chips are --fg, not the category color; row glyphs --fg - IMPROVEMENT (port to Swift)
- Status colors - due/overdue, deleted "days left", form errors use --status-orange/--status-red (AA in light) - SAME AS APP
- Swipe - Restore uses --swipe-alt with --fg text, Delete --red; labels 13pt semibold under a 22pt icon - SAME AS APP
- Icons - snapped to 13 / 18 / 22 (chevrons and chip glyphs 13, row and inline 18, nav and swipe 22) - SAME AS APP
- Recurring empty state - button is the compact 44pt capsule, like the other empty states - IMPROVEMENT (port to Swift)
- Reduce Motion - uses the shell's App.reduceMotion() and .phone.reduce-motion; own media query removed; context menu preview and selection circles fade instead of moving - SAME AS APP
- Today day-header figure - snacker paces 72pt instead of 12 (walk 1.8s at 40pt/s, rests 1.6s right / 1.0s left); rest spot 20 + 72pt after the title so the walk keeps 20pt clear; day total unchanged - IMPROVEMENT (port to Swift: ExpenseListView capFigure paceDistance 72, gap 20 + 72)

## Round 4 (owner decisions, plan-mockup-port.md)
- Add, Edit, Voice result, Add recurring - title row first, amount row second (same amount row look); Add focuses the title; Return on title moves to amount, Return on amount closes the keyboard (decision 5) - SAME AS APP
- Expenses large title figure - shopper paces 40 pt forever like the Today figure (walk 1.2 s at 40 pt/s, rests 1.6 s right / 1.0 s left, faces its walk); rest spot 20 + 40 pt after the title; first leg is the walk-in; static under Reduce Motion, hidden while selecting - IMPROVEMENT (port to Swift: ExpenseListView title capFigure paces 40, gap 20 + 40)
- Pacing figures (Expenses title shopper, Today snacker, section-header cyclist) - walk at 20 pt/s (title 40 pt leg 2.0 s, Today 72 pt leg 3.6 s, cyclist 136 pt 6.8 s), legs at least 1.2 s so short pacers are not faster than before; leg swing scales with the actual speed so steps match the travel; rests 1.6 s right / 1.0 s left unchanged; walk-in of non-pacing figures unchanged - IMPROVEMENT (port to Swift: pacing speed 20 pt/s, stride phase scaled to speed)
- Day headers - no figure: title + total only (Today snacker removed, no lane or margin); Expenses title figure keeps pacing - IMPROVEMENT (port to Swift: remove day-header figure in ExpenseListView)

## Round 5 (keyboard)
- Add expense - keyboard choreography: the cover presents first, the title gets focus 110 ms in (cover ~70% up), the keyboard rises 250 ms on the keyboard curve; the save bar is a bottom safe-area inset and rides on top of the keyboard in the same frame, then lowers with it on Done/blur; under the cover's last few points it trails the keyboard by the cover's remaining distance, never above it - IMPROVEMENT. Swift: save bar in `.safeAreaInset(edge: .bottom)` on the form, and set `@FocusState` focus only after the sheet finishes presenting (~0.35 s, e.g. `.task { try? await Task.sleep(for: .seconds(0.35)); focused = .title }`), not on appear.
- Save bar skyline - while the keyboard is up the bar switches to the 64 pt compact strip (transform only now: the bar background and the voice-result total row slide down 36 pt, the full skyline fades to the compact one; no height animation) and the taxi drives in across the strip from the right (700 ms ease-out, starts with the rise); the parked full-band taxi hides at once so there is one taxi. Keyboard down: full skyline and parked taxi return. Reduce Motion: no drive, cross-fade only - IMPROVEMENT (port to Swift: compact skyline in the safe-area inset bar, taxi offset animation on keyboard show)
- Edit, Voice result, Add recurring - same riding save bar (shared form shell) - IMPROVEMENT

## Round 6 (save bar + keyboard)
- Add, Edit, Voice result, Add recurring - keyboard up: the save bar becomes a 52 pt accessory strip in the keyboard's own frosted material, joined to the keyboard as one unit (the strip owns the rounded top, the keyboard goes flat and edgeless, no gap). A low skyline (max 20 pt, dim windows, lit = this month's expense days) stands on the unit's top edge, cut from the same material; the taxi drives in along that line with the rise (700 ms, as before). Leading: amount preview ("45,000 so'm", --fg-2 "0 so'm" when empty; Voice result shows the total). Trailing: compact Save pill, taxi yellow with a dark label, quiet fill + tertiary label when disabled, 44 pt hit area. Keyboard down: full skyline + full-width Save as before. Switch is transform/opacity only on the keyboard curve (250 ms): the full skyline scales down into the street while the strip fades in; Reduce Motion cross-fades - IMPROVEMENT. Swift: keep the bar in `.safeAreaInset(edge: .bottom)`; when the keyboard is visible (`@FocusState` non-nil) swap it for a compact HStack (amount Text, Spacer, Save capsule `.buttonStyle(.borderedProminent).tint(taxi)`) with `.background(.bar)` or the keyboard-matching material, `UnevenRoundedRectangle(topLeading: 26, topTrailing: 26)` clip and no top divider, so it sits flush on the keyboard; mini skyline as a Shape overlay offset above the top edge, taxi `offset(x:)` animated on keyboard show.
- Full-width Save disabled - quiet filled capsule (--fill, --fg-3), hairline outline removed - IMPROVEMENT (port to Swift: no stroke on disabled Save)
- Keyboard under Reduce Motion - the finished fade no longer stays on the keyboard, so its glass (and the joined strip) keeps frosting - FIX (mockup only)
- Save strip follow-up - while the strip shows, the number pad drops its Done toolbar and the four key rows grow 52 to 63 pt to fill the same 325 pt keyboard (Save is the action; tap outside or drag the sheet to close the keyboard); light mode strip gets a 0.5 pt --separator top hairline - IMPROVEMENT (port to Swift: no keyboard toolbar Done on these forms)

## Round 7 (save area: three directions)
- Add, Edit, Voice result, Add recurring - the Round 6 skyline block and keyboard strip are replaced by one form shell with three switchable save areas. Side panel "Save area (Add Expense)" A / B / C, kept in localStorage (`cenzio-mockup-save`), default A; `?save=a|b|c` forces one. Switching rebuilds an open form in place. Shared rules: the bar keeps its box while the keyboard moves, every open/close change is transform or opacity on the keyboard curve (250 ms, .38,.7,.125,1), the scene height is measured from the free space under the form (never during the keyboard motion), so no dead band at 393x852 or 375x667. Reduce Motion: no loops, states cross-fade. - IMPROVEMENT (owner picks one to port)
- A "Living street" - keyboard down: a night scene fills the free space (sky gradient, stars, moon; day sky and sun in light mode), far skyline dimmer and near skyline darker, a streetlamp with a glow pool on the road, a taxi idling. Save is a full-width pill on the road: taxi yellow with dark label when enabled, dim road-colored fill with a soft label when disabled; the taxi's headlight turns on when Save is enabled. Lit windows in the middle block = days with spending this month; one window swaps every 2.6 s, the taxi bobs, the lamp breathes. Keyboard up: the sky folds, the far layer fades, the near layer shrinks to a slim street on the keyboard edge, the taxi pulls forward to sit above a compact Save pill, the live amount shows on the left. Success (840 ms): one window lights, a receipt pops on the taxi roof, the taxi drives off, then the sheet closes.
  Swift: `.safeAreaInset(edge: .bottom)` bar; scene as a `Canvas` in `TimelineView(.animation(minimumInterval: 1/30, paused: reduceMotion))` reusing `NightCityView` towers and `StreetCast` taxi; one `progress` value (0 closed, 1 open) animated with the keyboard notification's duration and curve (`UIResponder.keyboardWillShowNotification`) drives sky height, far opacity, near scale and taxi x; Save is a `Capsule` whose width animates with the same value.
- B "Glass capsule" - no skyline at rest. A floating glass Save capsule 8 pt above the home indicator shows the live amount ("Save · 45,000 so'm"); a thin skyline drifts inside the glass as a reflection and two soft glows move slowly behind it. Disabled: clear glass with a soft label. Enabled: the glass takes the accent tint (white in dark, ink in light). Keyboard up: the same capsule rides 8 pt above the keyboard, which keeps its rounded top; the number pad drops its Done toolbar. Success (720 ms): taxi yellow fills the capsule left to right, the label becomes a check, the sheet closes. Under Reduce Motion the fill fades in.
  Swift: iOS 26 `Button(...).buttonStyle(.glassProminent)` or `.glassEffect(.regular.tint(...).interactive(), in: .capsule)` in `.safeAreaInset(edge: .bottom)`, fallback `.ultraThinMaterial` capsule on iOS 18; reflection is a masked `Canvas` skyline with a slow `phaseAnimator` offset; success fill is a yellow `Capsule` with `scaleEffect(x:anchor: .leading)`.
- C "Month block" - one building whose windows are the days of this month in a Monday-first 7-column grid; lit window = a day with spending, the expense's date is framed (follows the Date field). Caption above: month name and "N windows lit". Save is the system primary pill (white in dark, ink in light); the shopper paces on its top edge. Idle: lit windows warm slowly, one at a time. Keyboard up: the windows fly into a single row on the keyboard edge (one small cell per day, a tick over the chosen day), amount on the left, compact Save on the right. When the form is long the building stays as that single row. Success (740 ms): the chosen day's window lights with a soft bloom, the count updates, the shopper stops, the sheet closes.
  Swift: `LazyVGrid` with 7 flexible columns for the grid and an `HStack` for the row, one `@Namespace` and `matchedGeometryEffect(id: day)` per window, switched by `@FocusState` inside `withAnimation` using the keyboard curve; lit days from `DataManager` expenses grouped by `calendar.startOfDay`; shopper from `StreetCast`.
- Keyboard hook (mockup only) - a riding bar may set `data-kb-ride-h` (the height that stays above the keyboard) instead of its measured height; `.kb-acc-float` on the form keeps the keyboard's rounded top and hides the Done toolbar for a floating bar.
- Known limits - B keeps open space above the capsule by design; in Voice result B repeats the total inside the capsule; tapping Save with the keyboard up lets the keyboard start closing while the success moment plays.
- undo toast (ExpenseListView.undoToast) - was a 56 pt bar rebuilt on every store change, so it replayed its rise on each delete or repaint and vanished with no animation. Now one persistent 44 pt glass capsule (20 pt side padding, trash 18 pt, "%d moved to Deleted", Undo semibold): rises from the bottom with fade on enter, drops out on the 5 s timeout or Undo; a new delete while it shows only updates the text and restarts the 5 s timer; Undo restores the last batch only (the restored rows play the insert); hidden while selecting - SAME AS APP

## Round 8 (save area A "Living street": motion, city redraw, keyboard state, fixed form)
- A, keyboard down - city redrawn: far city in two hazy rows (back lightest, faint aligned window grids), Tashkent TV tower (splayed legs, pod with lit deck, spire, slow red beacon), a low dome; haze band between far and street; near street with varied roofs (stepped tiers, water tanks, antennas, roof boxes), a lattice-facade modernist slab, a domed hall with arched windows, per-building aligned window grids with lit rooms in three warm tones (count = days with spending, one swaps every 2.6 s), moon rim light on roofs and right edges, trees along the pavement, three lamps with glow; taxi lane with kerb line, lane dashes, lamp pools and wet streaks of lamps and windows. Light theme is its own dusk: lilac sky warming to apricot, sun just set behind the far city, plum street, mauve road. Shooting star every 4-7 s (down-left, short tail, fades), stars still twinkle. Taxi drives right to left in a loop (60 pt/s, 1.5 s pause), headlight beam ahead (dim when Save is disabled, full when enabled), wheels turn, light suspension bob. Save: press .97; enabled = sheen sweep every 4.6 s plus warm light on the road under it pulsing with the lamps; disabled = label breathes slowly. Success: one window lights, receipt on the roof, taxi drives off left. Reduce Motion: static scene, no loops. - IMPROVEMENT (mockup only)
- A, keyboard up - no scene and no animation: the scene slides down and fades on the keyboard curve, then stops painting and every loop holds; a 52 pt save row in the keyboard's material sits flush on the keyboard (amount left, compact Save right). Ride height 104 -> 52. Keyboard down brings the scene back and the taxi loop carries on. Fixes the old breaks: the folded strip rose above its ride height and covered the fields (375x667), lamp glows and sky band stayed on the strip. Success with the keyboard up: the check in Save (560 ms). - FIX (port to Swift: keyboard up shows only the accessory save row)
- Add / Edit / Voice result / Add recurring (formShell) - fixed, non-scrolling form while fields + save area fit: no scroll, no rubber band; a downward drag moves the cover and dismisses it when far or fast enough (else springs back), upward drag does nothing; content taller than the screen (e.g. 375x667 keyboard up, Add recurring at 375x667) falls back to scrolling the fields with the save bar sticky. - FIX (port to Swift: no ScrollView bounce when content fits, `.scrollBounceBehavior(.basedOnSize)`)
- Variants B and C removed; A is the save area.

## 2026-12-22 (match with app 2.0.4, the Swift is the source)
- all screens - amounts use the app's short form from 100,000 so'm ("214K so'm"); only the strip over the keyboard and the voice total show the full number - SAME AS APP
- Expenses and Recurring - the header (46 pt title, summary line, 44 pt round buttons), search and chips stay in place, only the list scrolls; 26 pt list corners, 70 pt rows, thin grey day titles, 44.5 pt empty band above the list - SAME AS APP (measured on 2.0.4 screenshots)
- Expenses - a new query starts at the top, the chosen chip scrolls to the middle; new empty and no-results texts; selection, Undo toast, row menu (Add Again Today) and Load more follow the code - SAME AS APP
- voice - no consent card and no capsule while recording: the state shows on the mic only, Add is off. A card appears for microphone access and "Try once more"; other notices are a pill that hides after 3 s. No speech-permission error before recording - SAME AS APP
- save area - the city is a line-by-line port of StreetDrawing.swift on canvas (same seed, so the same street as the phone this month); the street stays at the bottom and fades when the keyboard opens; a 52 pt strip rides on the keyboard; new sheen, check mark and taxi drive-off - SAME AS APP
- Add / Edit / Voice result / Recurring forms - row heights, 30/700 amount, date and category rows, footers and delete question follow the code; new expenses are stored at once, before the page closes; Edit saves with no success moment - SAME AS APP
- "Create New Category" - opens the Categories sheet and picks the category made there - SAME AS APP
- Filter and Custom Date Range - page colour behind them, no icon on All Categories, each day in a range has its own rounded box, always six week rows - SAME AS APP
- Deleted Expenses - system search field and system empty states - SAME AS APP
- Recurring - "Every 2 weeks", select marks on the trailing side, attention row colours, accent switches, past-charges note also for an edited bill that never ran - SAME AS APP
- mockup only - `?voice=mic|silent|none|currency|person|retry` picks how the first voice input ends; `ExpenseScreens.voice('retry')` does it from the console

Owner decisions and mockup ideas above that the app never adopted; the mockup now follows the app:
- 110 ms title focus (app: 350 ms) and no Done bar on any form (app: Done on Edit, Voice result and Recurring, none on Add)
- new row inserted with a warm flash after the page closes
- one continuous band across a date range; an icon on All Categories; leading select marks in Recurring; status text in a recurring row never cut
- voice capsule with a live wave while recording
- drag down on a form to dismiss, form fixed in place; window swaps, parked receipt, exhaust puff and pulsing glow around Save
- no past-charges note when editing a bill
