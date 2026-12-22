# Shell polish changes

- all screens - Big Shoulders Display now loads over http (font copied to fonts/, the repo path 404s from the server) - SAME AS APP
- page chrome - phone frame is border-box, so fit() scales the real 417x876 size; the bottom no longer gets cut - SAME AS APP (mockup only)
- page chrome - fit() measures the window, not its own holder (phone never grew back after a resize) - mockup only
- page chrome - below 900 px wide the controls become one bar above the phone; phone is centered and scaled to fit width and height - mockup only
- compare.html - iframe phones keep only the frame rings (the big shadow was clipped into a box) - mockup only
- tab bar - one selection capsule slides between tabs with a light spring instead of fading in place - IMPROVEMENT (port to Swift: matchedGeometryEffect on the capsule)
- sheets - top corner radius 12 -> 34 (iOS 26 look), the page behind gets the same radius; hairline top edge + softer shadow - IMPROVEMENT (port to Swift: presentationCornerRadius if needed)
- alerts - stacked (3+) buttons were squashed to text height; now 44 pt each - SAME AS APP
- lists - shared footer text aligned with row text (16 inside the card) - SAME AS APP
- buttons - disabled primary button is fill + tertiary text instead of a 40% faded accent - SAME AS APP (system disabled style)
- tokens - new --tabbar-inset (96px) used by every tab-stack scroller, plus .tabbar-inset class for own scroll areas - mockup only
- onboarding voice page - Lunch tag no longer covers the Coffee tag (Coffee box sits lower, Lunch higher, ticks stay on the windows) - IMPROVEMENT (port to Swift: NightCityView anchored(), voice page)
- onboarding - titles use balanced wrapping ("Categories / that learn you", no lone "you") - IMPROVEMENT (port to Swift: shorter line or .lineLimit/layout tweak)
- onboarding - canvas re-reads devicePixelRatio on resize (moving between screens) - mockup only

## Round 2

- tokens - consistency token set (type, spacing, row, radius, icon, button sizes, --status-*), shared classes moved onto it; list in TOKENS.md - mockup only
- tokens - light --fg-2 .62 -> .8 alpha (AA on white and grouped background) - IMPROVEMENT (port to Swift: check .secondary use on white cards)
- data - Store.fmtCompact ("5.2M so'm", no ".0") and Store.pct ("+27%", no decimals) - SAME AS APP (number rules)
- nav bar - bar stays put on push, pop and swipe back; titles and back label cross-fade and slide, driven by the finger during swipe - SAME AS APP (UINavigationBar)
- nav bar - inline title keeps its full width (back label shrinks to "Back", then chevron only); long titles get an ellipsis only when the free space between the side buttons runs out - SAME AS APP
- nav bar - large title is clipped at the bar edge while collapsing; inline title and bar appear only once it is covered (no double title) - SAME AS APP
- dashboard - soft scroll edge under the status bar on pages with a hidden nav bar (.status-scrim) - SAME AS APP (scroll edge effect)
- sheets - 'fraction:0.65' detent; content drag up at the top grows a medium sheet; grab mid-animation from the live position; flick to dismiss at 0.5 px/ms; release follows the finger speed (UI.releaseCurve) - SAME AS APP
- sheets - card behind moved down to y 64 (52 px) at scale .93; sheet backdrop fades out as the card dim takes over, so they never stack; light dim .22 - SAME AS APP. UNSURE: exact iOS 18 offsets (card top vs status bar, scale) were measured from screenshots, not from UIKit values; check on device.
- sheets - dark --sheet-bg #121620 so the edge shows on the dark ground - IMPROVEMENT
- swipe back - release follows finger speed; two-finger trackpad swipe works too - SAME AS APP (mockup input only for trackpad)
- swipe rows - can be caught while sliding; open row closes when the list scrolls; release speed matched - SAME AS APP
- tab bar - capsule curve 260 ms, small spring - IMPROVEMENT (owner decides vs cross-fade in CompactTabBar)
- presses - pressed look on touch-down (0 ms) for shared buttons and chips - SAME AS APP
- reduce motion - one approach: .phone.reduce-motion + App.reduceMotion(); pushes, sheets, covers, alerts, toasts become short fades; gestures still follow the finger; scroll momentum kept - SAME AS APP
- alerts - one at a time (queue); Esc = Cancel, Return = the single default button; alertdialog roles, focus on Cancel, focus restored - SAME AS APP
- action sheet - exit faster than entry (260 ms, backdrop 200 ms) - SAME AS APP
- toasts - wrap instead of cut; a new toast replaces the old one; role=status - mockup only (app uses its own banners)
- theme - outside Light/Dark switch and ?theme= always win; switch resets in-app Appearance to System - mockup only
- page chrome - phone centered in the window at >= 900 px; one hint line under the phone in narrow mode - mockup only
- compare.html - stacked and width-fit below 900 px; both phones follow each other (tab, push, pop, present, dismiss) - mockup only
- onboarding - "Continue without account" under Sign in with Apple, same width, signs in nothing - IMPROVEMENT (owner decides; port to Swift: gate view)
- onboarding - dark scrim under the status bar on the day-sky page - IMPROVEMENT (port to Swift: NightCityView privacy page)
- onboarding - pager pages at half width or a .3 px/ms flick, settles with the finger speed, snaps back without overshoot - SAME AS APP (TabView paging)
- onboarding - canvas drawn at 30 fps; under Reduce Motion drawn once per page - SAME AS APP (TimelineView 1/30)
- tab bar / status bar - while the page is hidden (background tab, hidden preview pane) transitions are turned off (.phone.snap) and the capsule is placed directly; it is also re-placed on theme change and resize. Before, a frozen transition could leave the capsule between tabs and the status bar text gray - mockup only
- data - sample expenses are never in the future: today's sample times fit in the part of the day that has passed (moved to yesterday in the first 20 minutes after midnight); rent/internet only once their time has passed - mockup only

## Round 5 (software keyboard)
- keyboard - iOS 26 style software keyboard in the phone (UI.keyboard, core.js + tokens.css): light/dark, QWERTY with shift (auto-capitalize, double tap = caps lock), delete (repeats), 123 / #+= pages, space, Return labeled from enterkeyhint (next/done/search/go/send blue for done-type); number pad with the keyboard toolbar "Done"/"Next" for inputmode decimal/numeric. 291 pt keys + 34 pt home inset, one height for both layouts. Keys type through execCommand('insertText'), so field input/keydown handlers run; physical typing still works and flashes the key - IMPROVEMENT (mockup only: shows what the real keyboard covers)
- keyboard - shows on focus of any text field in the phone, hides on blur, Return on done, sheet/cover dismiss or drag, pop, swipe back, tab switch. 250 ms slide on the keyboard curve cubic-bezier(.38,.7,.125,1), transform only; Reduce Motion = 200 ms cross-fade - SAME AS APP
- keyboard safe area - the page gets a spacer the keyboard's height and scrolls the focused field above the keyboard; [data-kb-ride] bottom bars ride on top of the keyboard in the same frame (lift capped at the keyboard's own rise so a bar never leaves its sheet); 'kb:show' / 'kb:hide' events for screens - IMPROVEMENT. Swift: put bottom bars in `.safeAreaInset(edge: .bottom)` so they ride the keyboard with the system animation.

## Round 6 (toolbar glass buttons, swipe to delete)
- toolbar text buttons - every sheet/page text nav button (Cancel, Done, Save, Reset, Add, Export; classes .nav-btn, .xp-textbtn, .ss-navbtn, .hm-navbtn inside .nav-left/.nav-right) is now an iOS 26 Liquid Glass capsule: 44 pt hit, 36 pt visible glass, 14 pt padding, 17 pt label in primary label color (--fg), Done/confirm semibold, Cancel/Reset regular; disabled keeps the capsule with a tertiary label; press scales the glass to .96 with a quick highlight; adjacent text items on one side share one capsule; long labels truncate instead of overlapping the centered title (tokens.css) - SAME AS APP
- swipe to delete (UI.swipeRow, core.js) - full swipe now at 60 % of the row width; a touch anywhere outside an open row closes it, and a tap on another row only closes (does not open that row); delete slides the row off (220 ms) and collapses its height sooner - SAME AS APP

## 2026-12-22 (match with app 2.0.4, the Swift is the source)
- tokens - system colours moved to the iOS 26 palette (red, orange, and the 13 category colours as `--systemRed` ... `--systemGray`); `--fg` in dark is white like `.primary`, #EEF1F6 stays the accent - SAME AS APP
- tokens - light separator and glass line rgba(0,0,0,.09), selected tab capsule #E5E5EA; `--tabbar-inset` 96 -> 80 px (CompactTabBar.clearance) - SAME AS APP
- buttons - disabled primary button is the icon fill with a hairline and a secondary label; compact button padding 20, its quiet form is the icon fill with a hairline - SAME AS APP
- tab bar - the capsule moves with `.snappy(duration: 0.3)` (`--snappy`) - SAME AS APP
- scrolling - the extra rubber band and large-title stretch drawn by the mockup are gone - SAME AS APP
- sheets - new detent `height:N` (the rate sheet is `height:360`); delete questions run their action after the sheet has left - SAME AS APP
- data - amounts follow CurrencyFormatter for all 46 currencies; compact amounts follow formatChartCompact ("146K so'm", "€5.2M"); categories keep a colour name and one of the app's preset icons - SAME AS APP
- profiles - signing out parks the account's data, shows the welcome screen and starts an empty guest profile; the same account gets its data back; the first sign-in takes the guest data over (ProfileStore) - SAME AS APP
- welcome screen - shown at launch when nobody is signed in and "Continue without account" was not chosen - SAME AS APP
- welcome screen - titles break where the app breaks them, body 17/24.3, 50 % city on phones shorter than 740 px, 70 px top scrim, pages turn at 50 px (or 160 px predicted) with one 550 ms curve, snap back on a .4/.8 spring, error line above the button - SAME AS APP. This replaces the balanced titles and the half-width paging from the first rounds.
- welcome screen, Reduce Motion - pages crossfade (city .35 s, text .3 s) and nothing follows the finger - SAME AS APP
- text - no letter-spacing anywhere; body, sub and footnote are one phone line high (20.33 / 18 / 15.67 px), wrapped text keeps 22 / 20 / 18 px - SAME AS APP (measured on a 2.0.4 screenshot)
- colours - tertiary is .3 alpha like tertiaryLabel; the dark tab bar is lighter (rgb 48,49,52 over the page) with a thin bright rim - SAME AS APP (measured on a 2.0.4 screenshot)
- toolbar - text buttons are 44 px glass capsules (were 36) with a medium accent label, 16 px from the edge (measured on Add Expense, Cancel); the back button is a glass circle with a chevron and no title, the iOS 26 default (not measured)
- mockup only - `?signin=fail` shows the sign-in error, `?voice=0` hides the voice page (remote switch off), `?onboarding=0|1` hides or forces the welcome screen
