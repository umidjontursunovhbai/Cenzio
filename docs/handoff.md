# Handoff

Date: 2026-12-22. This repo is public: no personal data, keys, server names or open security notes here. Those are in `docs/handoff-private.md` on the owner's Mac.

## Now

- Store version: 2.0.4 (1). Next: 2.0.5 (1), all open PRs are merged into main.
- 2.0.5 (1) was uploaded to App Store Connect on 2026-12-22 and is being processed. Next: give it to the Internal TestFlight group, then send it to App Store review (the owner said yes). It is set to release by itself after approval.

## New in 2.0.5

- Widgets, new look: sun widget (small, medium, large), Quick Add with Undo, Next Bills, Lock Screen (#81 to #86).
- iCloud: signing in brings everything back; Clear Data also deletes from iCloud while signed in (#87).
- Fixes from a full code check: sync, CSV import, money, voice, widget, translations, privacy text (#78).
- Servers and mockups: voice-worker and mcp-server fixes (#79), mockups (#80, #88). The voice worker with #79 was deployed on 2026-12-22.

## Checked and not checked

- Unit tests run on the Mac (Mac Catalyst) without the on-device speech suite. UI tests were not run.
- The owner tried sign out and sign in with real iCloud: works. Clear Data with real iCloud was not tried.
- Not tried on a phone: iCloud storage full, offline launch, account deletion, tinted Home Screen, VoiceOver on the widgets.

## Decisions

- No restore button. Signing in is the way to get data back.
- New street people only in the widgets, the app keeps its old ones.
- No voice consent card; the privacy policy says how voice is sent.
- Widget rules: do not mix designs, exact alignment, easy to understand, no dots behind the sun.

## Next

1. Finish the 2.0.5 release (see Now).
2. Test Clear Data and account deletion on a test account.
3. Known, not fixed: recurring bills shift with time zones; stored data that cannot be read is saved over as empty.
4. Expected expenses, cards, debts: the plan waits for the owner's approval.

## Notes

- Approved widget mockup: `design/mockup/widget-sun-2.html`.
- Test builds for the owner's phone need the iCloud environment set to Production, only in the build copy, never in the repo.
- Release: archive with Xcode, export with method `app-store-connect` and destination `upload`. Wait for the shared build lock first.
