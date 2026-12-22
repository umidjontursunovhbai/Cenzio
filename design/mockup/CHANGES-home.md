# CHANGES-home (Dashboard and screens reachable from it)

- Dashboard metric trio - values shrink together to fit (min 0.72), then switch to compact ("15.5M so'm"); labels shrink up to 0.86; "so'm" is a smaller secondary unit like the hero - IMPROVEMENT (port to Swift: lineLimit(1) + minimumScaleFactor, ViewThatFits for compact)
- Dashboard hero - pay scene redrawn as crisp SVG, ported 1:1 from PayScene (geometry, timing, ping-pong, colors) - SAME AS APP
- Dashboard hero - 16pt gap between amount and scene; amount + unit scale together (min 0.45), fitted to the wider of the tick start/end values so a long amount never reaches the scene - SAME AS APP (Swift already uses minimumScaleFactor .45; gap 8 -> 16 is IMPROVEMENT)
- Dashboard hero tick - the count-down always ends on the exact Store value (timer fallback if frames stall); matches Settings "Left this month" when no bills are due this month - SAME AS APP
- Dashboard spending pace - light mode: daily bars 17%/34% (was 12%/24%), last-month dashed line full secondary color 1.6pt, month line 2.6pt; dark bars 13%/26% - IMPROVEMENT (port to Swift)
- Dashboard spending pace - today's bar keeps a 10pt minimum so its lit window sits inside the building, not on the axis - IMPROVEMENT (port to Swift)
- Dashboard spending pace - first/last axis labels align to the plot edges (no overhang) - IMPROVEMENT
- Dashboard - scroll edge fade under the Add pill and tab bar (content fades instead of colliding with the pill at rest) - IMPROVEMENT (port to Swift: scrollEdgeEffectStyle / soft edge)
- Dashboard - blurred status-bar backdrop fades in on scroll (was a plain gradient) - IMPROVEMENT (port to Swift: scroll edge effect at top)
- Dashboard - bottom padding is now only the Add pill clearance (72pt); core adds the tab bar inset - SAME AS APP
- Dashboard Top spending - "1 time" instead of "1 times" - IMPROVEMENT (port to Swift: plural rule)
- Analytics summary - total and the three metrics shrink to fit, then compact; no more "499,923 s..." - IMPROVEMENT (port to Swift)
- Budget Goals / Category budget - big "left" amount, Spent/Budget split and Monthly limit shrink to fit long amounts - IMPROVEMENT
- Monthly salary sheet - keypad sits on the bottom edge, amount centered above it, backspace glyph instead of undo arrow, larger keys; amount shrinks to fit - IMPROVEMENT
- Add spending goal - deadline is an iOS compact date chip ("Jan 12, 2027"), category shows up/down chevrons like a menu picker - IMPROVEMENT (closer to SwiftUI DatePicker/Picker .menu)
- Achievements - locked cards show progress "12 / 30" instead of repeating the description - IMPROVEMENT (port to Swift)

## Round 2 (review fixes)

- Dashboard - short month: the page fills the scroller and the Add pill sits above the tab bar, not mid-screen - SAME AS APP
- Dashboard hero - "vs last month" chip moved next to Spent in the meter legend: "Spending +27% vs Nov", red when up, green when down, "over 5x" above +500%; one shared calculation (same days of last month) also used by Insights - IMPROVEMENT (port to Swift)
- Dashboard meter legend - color swatches for Spent / Bills / Free - IMPROVEMENT (port to Swift)
- Dashboard pace card - header on one grid (labels on one line, values on one baseline, delta chip right), 15% headroom, "today" label moves left of the dot near the top - IMPROVEMENT (port to Swift)
- Dashboard "Your week" - kicker removed, page dots added; peak weekday shared with Insights (12-week window) - IMPROVEMENT (port to Swift)
- Dashboard "Where it goes" - shopper lane keeps 14pt clear of "Budgets" - SAME AS APP
- Dashboard bills and "Other categories" - compact amounts like the other rows - IMPROVEMENT (port to Swift)
- Dashboard "Last 6 months" - starts at the first month with data; average line dashed --fg-2 - IMPROVEMENT (port to Swift)
- Dashboard voice - entry mic hidden while the voice card is up; disabled Add pill .35, no shadow; waveform uses scaleY every 100 ms - IMPROVEMENT (port to Swift)
- Dashboard motion - entrances play once; a data change re-renders in place (entrances finished at once, bars and meter tween old to new width 350 ms, hero rolls only the changed digits); meter and pace chart fade in (300 ms) instead of grow/draw - SAME AS APP
- Dashboard motion - figure/pay-scene loop runs at 30 fps, pauses on another tab, under a pushed page and in a hidden document, patches SVG attributes instead of rebuilding; scene and tick replay on every appear; insight carousel pauses off screen - SAME AS APP
- Budget status (all budget screens) - one pace-aware status: Over > Near limit (80%) > Ahead of pace (more of the limit used than of the month, +10%) > On track - IMPROVEMENT (port to Swift)
- Budget colors - status bars use accent / orange / red only; category tiles are neutral (fill + fg glyph); chart past months --fg-3; light status text #248A3D / #C93400 / #D70015 - IMPROVEMENT (port to Swift)
- Budget goals - overview reads "Left in budgets" + amount (says which base "left" uses); caps kicker removed - IMPROVEMENT (port to Swift)
- Budget goals - category rows: name owns line 1, "1.8M of 2.5M" left and "667K left" / "118K over" right, sorted over > near > ahead > on track - IMPROVEMENT (port to Swift)
- Budget goals - goal titles wrap to two lines instead of "Eat o..."; amounts and % on line 2; "+" only when the list has goals; "10 of 10 set"; nav icons 44x44 - IMPROVEMENT (port to Swift)
- Budget goals - goals saved with both `target` and `targetAmount` - SAME AS APP
- Section headings on budget screens - Big Shoulders 600, 21pt like the dashboard; sentence case titles (Upcoming bills, View all, Budget goals, Monthly income, Spending goals) - IMPROVEMENT (port to Swift)
- Category budget - card title is the month name; Edit moved into the Limit cell; chips "Avg (3 mo)" / "Last month"; chart limit label is a small pill above the line; "6-mo avg" label - IMPROVEMENT (port to Swift)
- Budget info - title "How it works" (no back-label collision); meter first band is accent; "Ahead of pace" state added; alerts copy matches what the app does - IMPROVEMENT (port to Swift)
- Monthly income sheet - Big Shoulders 800 amount with "so'm" unit; blank "." key for UZS; light keys on --card - IMPROVEMENT (port to Swift)
- Add spending goal - intro card replaced by a footer line; "so'm" suffix; capsule button, disabled on --fill / --fg-3 - IMPROVEMENT (port to Swift)
- Info popup - icon tile removed; section titles sentence case; capsule button; hairline border - IMPROVEMENT (port to Swift)
- Light theme (home screens) - local --fg-2 at .72 alpha for 11-13pt secondary text - IMPROVEMENT (port to Swift)
- Buttons (.hm-press) - press state shows on touch-down (0 ms), spring on release - SAME AS APP
- Add spending goal - confirm moved to the nav bar ("Add", bold, disabled until name and amount are set); in-content button removed; "so'm" unit never shrinks - SAME AS APP
- Monthly income sheet - keypad sits on the bottom edge above the home indicator (no dead space, no jump when cleared); light keys --card with a 1px shadow, pressed --card-2 - SAME AS APP
- Budget info - "Suggest from history" copy says the last 3 months, matching the calculation - SAME AS APP

## Round 3 (shared system, consistency)
- all home screens - CSS rebuilt on tokens.css: --r-group/inner/chip/pill/popup, --d-*/--t-* type, --page-x/--text-x/--gap-section/--gap-heading, --row-1/2, --icon-chip; local --hm-glass/line/track/icon-fill/display, --hm-*-text and the light --fg-2 override removed - SAME AS APP
- all home screens - one icon chip: 32 px, radius 9, 18 px fg glyph on --icon-fill (was 36-50 px, r10-14, category tint in places); separators start at --sep-inset-icon (60) - IMPROVEMENT (port to Swift)
- all home screens - cards and groups: radius 22, hairline in dark, none in light, no shadow (Analytics, Achievements, Insights were 20/16/12/10 with shadows) - IMPROVEMENT (port to Swift)
- all home screens - status colors from --status-green/orange/red; pills are the shared .pill ok/warn/bad/plain - SAME AS APP
- all home screens - numbers from Store.fmt / Store.fmtCompact / Store.pct; whole percents; chart axes unitless, every other compact value carries so'm - IMPROVEMENT (port to Swift)
- Dashboard - rows (bills, where it goes + caption, other categories, spotlight) show full amounts; compact stays in the meter legend, pace card, history chart and week caption - IMPROVEMENT (port to Swift)
- Dashboard - pace card numbers in --d-stat with the small unit, labels no longer wrap - IMPROVEMENT (port to Swift)
- Dashboard - free text (month, hero, trio, section headings) at --text-x (20), groups at --page-x (16), 32 above a heading, 8 below - SAME AS APP
- Budget goals - category rows: name + "300,000 so'm left" on top, "3,200,000 of 3,500,000 so'm" + percent under the bar (full amounts fit without truncation) - IMPROVEMENT (port to Swift)
- Budget goals, Category budget - bars and goal progress use the accent, red only when over (no orange or green bars) - IMPROVEMENT (port to Swift)
- Budget goals, Category budget, Analytics, Achievements, Salary - primary amounts in the display font (--d-amount / --d-hero) with the small unit span - IMPROVEMENT (port to Swift)
- Budget goals, Analytics - empty states are the shared .empty-state inside a card (title 17/600, text 13, one compact button) - IMPROVEMENT (port to Swift)
- Budget goals, Analytics - nav icons are the shared 44 px round buttons (UI.navButton; filled for Analytics Add) - SAME AS APP
- Category budget - closed limit editor no longer leaves a 14 px gap at the bottom of the hero card; "1 expense" singular - IMPROVEMENT (port to Swift)
- How it works - meter zones accent / faded accent / red; state dots use the status colors; example bar accent - IMPROVEMENT (port to Swift)
- Insights - section labels sentence case in --d-label (no uppercase kicker); row glyphs fg in the shared chip - IMPROVEMENT (port to Swift)
- Analytics - category bars accent (no category color); compare chip neutral chip + status text; titles sentence case ("Spending trends", "Category breakdown", "Monthly history", "Daily average", "Spendable today"); nav title "Analytics" - IMPROVEMENT (port to Swift)
- Achievements - mono: no per-group rainbow, no amber streak or badge, no colored tile borders; earned tiles show an fg check, progress bars accent - IMPROVEMENT (port to Swift)
- Spending goals card - category glyph in the neutral chip (no category color), sentence case - IMPROVEMENT (port to Swift)
- all home screens - Reduce Motion follows App.reduceMotion() and .phone.reduce-motion; the local prefers-reduced-motion block is gone - SAME AS APP
- Dashboard pay scene - buyer and seller figures are fg in dark and ink in light, set only from the .phone theme; the walk-in fade now covers only the first quarter of the walk, so the buyer is full strength for the rest (before, it stayed half-faded and nearly invisible on the dark ground); the stall is unchanged - IMPROVEMENT (port to Swift)

## Round 4 (owner decisions, plan-mockup-port.md)
- Add Expense pill while voice runs - shared disabled capsule (fill, hairline, dim label), same as Expenses, instead of 35% fade (decision 8) - IMPROVEMENT (port to Swift)

## Sync with app 2.0.4 (2026-12-22)
Every home screen was compared with the SwiftUI code (and the Dashboard with an iPhone screenshot). The app is the source; the lines below replace older entries that say otherwise.
- Dashboard - month over month is a plain line under the meter, not a chip; one 20 pt margin for text and groups; the trio, meter legend, pace, week, spotlight and 6-month street use the app's sizes, strings, order and timing; the 6-month street lights up again on each visit
- Dashboard - amounts step down like DisplayAmount (1 / .86 / .72, then short form), the unit keeps its size and stays secondary; data rows are 15 pt
- Dashboard - no dark fade over the content behind the Add pill and the tab bar (none on the phone); the mic is gray glass
- Dashboard - voice: the mic button is the only recording control (stop, spinner); a short pill for "nothing heard", a card only for errors
- Text - single lines take their natural height (17/20.3, 15/18, 13/15.7, 12/14.3), letter spacing 0: both measured on the phone
- Budget goals - info and More share one capsule, More opens a menu (Suggest from history, Reset category budgets); overview, rows, goals and empty states follow the app; bars no longer grow in
- Category budget - Limit is its own card again with Edit / Set limit and an inline editor (was the Limit cell of the hero)
- Add spending goal - opens at half height, "Add goal" is a button in the page, only Cancel in the bar; category is a menu; "Goal completed" alert added
- Monthly income - the keypad block is centered in the sheet, keys 58 pt, delete is the x icon
- How it works - app sizes, icons and hairlines; the text says "last 2 months" like the app
- Goals count from the day they were made through the deadline day
- Analytics, Insights, Achievements, Spending Goals card, info popup - follow their Swift files again (system and category colors, old cards, Title Case); nothing in the app opens them now
- Earlier ideas the app did not take, removed here: neutral one-color Analytics, Achievements and Insights; Edit inside the Limit cell; "Add" in the goal sheet's nav bar; bottom-aligned income keypad; "last 3 months" in the info text; grow-in bar animations; status chips from the shared .pill
