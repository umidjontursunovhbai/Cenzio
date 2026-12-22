# Settings polish pass

- Settings - account avatar is a filled circle in both themes (ink with white initial in light, white with ink initial in dark); signed out shows a gray person circle - SAME AS APP (dark) / IMPROVEMENT (port to Swift: light-mode avatar fill)
- Settings - account row: signed out shows "Sign in to sync with iCloud" under "Apple ID" - IMPROVEMENT (port to Swift)
- Settings - money card: more top/bottom padding, bar spaced from the amount, amount and Spent/Income caption shrink to fit instead of clipping (like minimumScaleFactor) - SAME AS APP
- Settings - row values (e.g. Monthly Salary 1,250,000,000 so'm) shrink before the title truncates - SAME AS APP
- Pull-down menus - opaque surface in dark (rows no longer show through) - SAME AS APP
- Face ID overlay - opaque in dark - SAME AS APP
- Photo crop - full-screen black (no white nav band), light status bar, "Move and Scale" title - SAME AS APP
- Monthly Salary sheet - opens large with the keypad at the bottom (mockup has no 0.65 detent; medium cut the keypad) - SAME AS APP (app uses .fraction(0.65)) (round 2: screen removed here, now uses the home/expenses copy)
- Categories - separators between rows; red Delete no longer shows through rows in dark - SAME AS APP
- Category editor - title "Edit Category" / "New Category" in the nav bar, duplicate heading removed - SAME AS APP
- Budget Goals - category names no longer truncate ("Entertainment"): amount 15 pt and shrinks if needed; long totals stay on one line - SAME AS APP (round 2: screen removed here, now uses the home/expenses copy)
- Budget Goals / Budget - overview matches the dashboard version: dot in the status pill, hairline and divided Spent | Budget columns - SAME AS APP (round 2: screen removed here, now uses the home/expenses copy)
- Budget Goals - goal rows: title on one line with %, amounts on their own line, green when reached - IMPROVEMENT (port to Swift) (round 2: screen removed here, now uses the home/expenses copy)
- Budget Goals - goals saved with both target and targetAmount; deleting a goal keeps other goals' fields - SAME AS APP (round 2: screen removed here, now uses the home/expenses copy)
- How budget goals work - nav title "How it works" so it clears the back label - IMPROVEMENT (port to Swift) (round 2: screen removed here, now uses the home/expenses copy)
- Budget (category) - "This month" expenses are proper two-line rows with padding - SAME AS APP (round 2: screen removed here, now uses the home/expenses copy)
- Export - Budgets icon is a target, not a map pin - SAME AS APP
- Share sheet - drawn app icons instead of letters; Copy and Print use copy/printer icons - SAME AS APP
- Recently deleted - footer says "Swipe left to restore or delete" (matches the gesture); actions hidden until swiped - SAME AS APP (round 2: screen removed here, now uses the home/expenses copy)
- Privacy - data map labels no longer overlap; effective-date line readable (AA) - SAME AS APP

## Round 2 (critic review)

- Settings - duplicate screens removed: Salary, Budget Goals, Budget info, Category budget, New goal and Recently deleted rows now open monthly-salary, budget-settings and deleted-expenses (one copy each) - SAME AS APP
- Settings - account row shows only the name when signed in (DESIGN.md); hint line stays when signed out - SAME AS APP
- Settings - street figures on section headers: cyclist with a lamp on Money, snacker on Your data, pacing back and forth; still with reduced motion, hidden from VoiceOver - SAME AS APP
- Settings - light mode: blurred day city behind the list, groups as white glass; dark stays flat ink - SAME AS APP
- Settings - money card over income: "Over your income", amount without minus, red label, amount and bar - IMPROVEMENT (port to Swift)
- Settings and sub-pages - section headers unified (Big Shoulders 600 17 pt, sentence case, aligned with row text); old uppercase footnote headers replaced - SAME AS APP
- Settings and sub-pages - light mode long text (captions, footers, notes, privacy text, rate text) raised to AA with a local color; 12 pt helper text raised to 13 pt - IMPROVEMENT (port to Swift)
- Pull-down menus - stay inside the screen (anchor scrolls into view, position clamped, scrolls if tall); no check gutter when nothing can be checked - SAME AS APP
- Account - photo menu centered under the avatar - SAME AS APP
- Face ID - system HUD look: dark/light blurred glass, "Face ID" label - SAME AS APP
- Nav text buttons (Cancel, Add, Save, Export, Done) - 16 pt from the screen edge, larger hit area; share sheet close button has a 44 pt hit area - SAME AS APP
- Rate Cenzio - sheet with grabber, like RateAppView (app: .height(360); mockup uses the medium detent), "Not now" secondary 15 pt medium, 44 pt hit area - SAME AS APP
- Currency - "Selected" section first, so the checked currency is always visible - IMPROVEMENT (port to Swift)
- Category editor - 30 icons (5 full rows), colors in 7 columns, selected color has a ring, preview tile next to the name - IMPROVEMENT (port to Swift)
- Categories - light mode icon colors darkened for contrast (yellow, mint) - IMPROVEMENT (port to Swift)
- Export - title "Export"; Start/End dates as compact date capsules ("13 Nov 2026") - SAME AS APP
- Import - title "Import" in the nav bar (no duplicate heading); "Change" is a 44 pt button; preview rows as title/category/date/amount rows - SAME AS APP
- CSV Format Guide - large title (no duplicate heading); "SmartSpend format" / "SmartSpend will detect" now say Cenzio; stray "Required" legend removed - IMPROVEMENT (port to Swift: copy)
- Clear data - removed the "Mockup only: restore sample data" link from inside the phone - SAME AS APP
- Account delete - also clears categories, goals and income in the mockup - SAME AS APP
- Privacy - Sign in with Apple text says sign-in is optional and only turns on sync - IMPROVEMENT (port to Swift: copy)
- AI tools - "Apply N changes" is a primary capsule button - SAME AS APP
- Primary buttons (Import, Apply) - 52 pt capsules - SAME AS APP

## Round 3 (shared tokens)

- All Settings screens - sizes, type, radii, spacing and colors now come from tokens.css (--r-*, --t-*/--d-*, --page-x, --text-x, --gap-*, --row-1, --icon-chip, --status-*); local --ss-fg2 / --ss-red removed - SAME AS APP
- All Settings lists - groups 22 pt radius with the dark hairline edge, rows 48 pt, one 32 pt icon tile (18 pt glyph) on every row with an icon, separators start at 60 pt - IMPROVEMENT (port to Swift: icon tiles in Settings)
- Section headers - group labels Big Shoulders 600 17 pt in secondary color at 20 pt from the edge; Privacy content headings 21 pt - SAME AS APP
- Settings - money card amount Big Shoulders 30 pt with a smaller "so'm" unit; bar uses the accent; over income uses the status red - IMPROVEMENT (port to Swift: unit style)
- Settings - row values no longer shrink; long values end with "..." (only display amounts shrink) - SAME AS APP
- Categories - category tiles are filled with the category color and a white glyph; editor selection is the accent, not the category color - SAME AS APP
- Categories and Import - "+" and "i" are 44 pt round glass nav buttons - SAME AS APP
- Buttons (Sign in with Apple, Import, Submit, email support, Apply) - 52 pt capsules, 17 pt semibold - SAME AS APP
- Privacy - large title "Privacy" (no second in-body title); map story plays once and stops - IMPROVEMENT (port to Swift: title)
- CSV guide - free text aligned with headings at 20 pt - SAME AS APP
- Export - dates read "Nov 13, 2026"; Privacy effective date "Oct 27, 2026" - IMPROVEMENT (port to Swift: date style)
- Clear data - error text uses the status red instead of orange - SAME AS APP
- Reduce Motion - follows App.reduceMotion() and .phone.reduce-motion; street figures redraw at rest when it changes - SAME AS APP
- Settings (light) - day city reduced to a faint blurred skyline band behind the large title that fades out before the first group; no sun glow, groups back to plain white cards on the grouped background - IMPROVEMENT (port to Swift: SettingsView light background is a full blurred city today)

## Round 4 (owner decisions, plan-mockup-port.md)
- Account row - avatar + name only; signed out shows the gray person and "Apple ID", no "Sign in to sync with iCloud" line (decision 6) - SAME AS APP
- Account (signed out) footer - "Cenzio works fully without an account. Signing in only turns on iCloud sync between your devices." (account_sign_in_footer, decision 9) - IMPROVEMENT (port to Swift: en/ru/uz copy)
- Privacy, Sign in with Apple item - opens with "You can use Cenzio without signing in. Signing in only syncs your expenses through your own iCloud; they stay on your devices." (apple_signin_privacy_note wording, decision 9) - IMPROVEMENT (port to Swift: copy)
- Privacy map story - loops slowly (16.2 s) like the app again, static under Reduce Motion; replaces "plays once and stops" (decision 2) - SAME AS APP

## 2026-12-22 (match with app 2.0.4, the Swift is the source)
- Settings - version line "Cenzio 2.0.4"; the amount steps down 1 / .86 / .72 and then to the compact form, its unit keeps size and colour; over income the bar is the status red; Monthly Salary opens at 65 % - SAME AS APP
- Settings and Account (light) - the drawn day city, still and blurred: a 170 px slice behind the Settings title (35 %), the whole page on Account (55 %) - SAME AS APP
- Account - white circle with an ink letter in both themes, quiet circle when signed out, name 30/800; new sign-out text, then the welcome screen; Delete Account also ends there; sign-in and delete errors - SAME AS APP
- Photo crop - no "Move and Scale" title, buttons 28 px from the sides and 58 px from the bottom - SAME AS APP
- Currency - the check only on the selected row, no "No Results" text, choosing closes the page at once - SAME AS APP
- Categories - quiet tile with the glyph in the category colour, swipe right for Edit, full swipe asks to delete; editor: 44 px glass tiles, chosen icon outlined in the category colour, colours with a ring and no check mark, night ground - SAME AS APP
- Export - title "Export Data", icons without tiles, start date one calendar month back, app file name - SAME AS APP
- Import - no nav title, "Import Expenses" heading, 8 and 12 px boxes, column chips and sample rows as text, 12 px corners on the button, unreadable-file alert (pick broken.csv) - SAME AS APP
- CSV Format Guide - laid out as InfoPage: monospaced table with "Required", field names as chips, 30 px tip tiles - SAME AS APP
- Clear data - the error row is orange, "Select all" medium, no toast after deleting; "Currency and preferences" sets US Dollar and keeps the language - SAME AS APP
- Rate Cenzio - 360 px sheet on the night ground, title 28/800, no star bump, 50 px button - SAME AS APP
- Privacy - current texts for the voice service (ElevenLabs), AI drafts and Sign in with Apple; the data map is a canvas port of PrivacyDataMap with the same 16.2 s story; row, chip and heading sizes from PrivacyPolicyView; looping snacker beside "Questions" - SAME AS APP
- Account, Currency, Categories, Export and Clear data use the row sizes measured on the iPhone for Settings (26 px corners, 52 px rows, 20 px insets). They were not measured on their own.
- mockup only - `?delete=fail` and `?auth=fail` show the Delete Account and Face ID errors

Earlier decisions the app never took over; the mockup follows the app now:
- Export title "Export"; Import title in the nav bar; bigger import icon; CSV guide without the "Required" key
- Privacy text that signing in is optional (decision 9); the app says it asks for sign-in when it opens
- Clear data error in red; filled category tiles and accent selection in the category editor; "Move and Scale" title; faint skyline band behind Settings
