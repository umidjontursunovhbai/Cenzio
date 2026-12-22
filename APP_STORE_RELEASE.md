# Cenzio App Store release preparation

Updated October 27, 2026. This is a preparation checklist, not proof of App Store approval or publication.

## Current setup

- App Store name: **Cenzio**. Subtitle: **Expense Tracker & Budget App**. SKU `smartspend-ios` (cannot be changed).
- Team: HUMBLE BEE AI, MCHJ (`94MJH9FHS9`). App Store Connect app ID `6827398944`.
- Bundle IDs: `ai.humblebee.smartspend` and `ai.humblebee.smartspend.widget`. App Group `group.ai.humblebee.smartspend`. iCloud container `iCloud.ai.humblebee.smartspend`.
- Sign in with Apple is optional (welcome screen offers "Continue without account"). Settings → Account offers sign in, sign out and Delete Account. Records sync automatically through the user's private CloudKit database (always on).
- No Notion, Google Sheets or other connected-sync service in the app.
- Public pages: [Privacy](https://umidjontursunovhbai.github.io/Cenzio/privacy.html) and [Support](https://umidjontursunovhbai.github.io/Cenzio/support.html) (served from the default branch).
- Support email: umidjon.muydinov@icloud.com.

## Before TestFlight sync works

1. Run a Development build on a real device signed in to iCloud so every record type exists (Expense, Category, CategoryBudget, SpendingGoal, MonthlySalary, RecurringExpense, Settings).
2. In CloudKit Console, **Deploy Schema Changes** to Production. TestFlight and App Store builds use Production.
3. Test on two devices with the same Apple ID.

## Before App Review

1. **Voice AI runs through the Cloudflare Worker** in `voice-worker/` (OpenRouter key as a Worker secret). Deploy it, set `VoiceAPI.endpoint`, and give the OpenRouter key a monthly credit limit. See `voice-worker/README.md`.
2. **Login (5.1.1).** Sign-in is optional; every feature works without an account. Mention this in the App Review notes.
3. **Account deletion (5.1.1(v)).** Settings → Account → Delete Account (shown when signed in) asks for Face ID or the passcode, deletes the app's iCloud zone and local data, then forgets the Apple ID.
4. In App Store Connect set the Privacy Policy URL and Support URL above, then answer **App Privacy**: data is not collected by the developer; voice recordings go to ElevenLabs and their text to OpenRouter/OpenAI each time the user records, with no separate consent step.
5. Age rating questionnaire, content rights, pricing and availability, category **Finance**.
6. Screenshots of the release build with synthetic data (6.9" iPhone, plus iPad if iPad stays supported).
7. Description and keywords (keywords field: `xarajat,byudjet,расходы,бюджет,spending,money,budget planner,bills`).

## Submission boundary

An archive is not an upload, an upload is not a submission, and App Review approval is not publication. Submit only with the owner's explicit approval.
