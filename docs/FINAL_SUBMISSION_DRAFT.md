# Final submission draft — Ek Pal

> **Draft only — not submitted.** The agent has never had access to the user's submission account and has not submitted the final entry or any form. Final-submission details live on Discord and can change; the human must re-check the official [hackathon page](https://www.sarvam.ai/year-end-hackathon), [FAQ](https://www.sarvam.ai/year-end-hackathon/faq) and Discord before acting. Track choice belongs to the user.
>
> **Deadline status:** the published deadline was **12:00 AM IST on 30 December 2026** (29 December was the last full day). As of **30 December 2026, ~19:05 IST**, that deadline has passed. Check with the organizers whether a late final submission is accepted before assuming it is possible; do not misstate deadlines or submission status.

## Final engineering status (30 December 2026)

- **Live app:** https://ek-pal.vercel.app — Next.js PWA on Vercel, deployed from `d0552fc`; all routes return 200. The deployed build includes the core pause loop, four languages, Insights + voice recap, Voice Lab, local habit memory, proactive “Other options”, and snooze/off controls.
- **Repository:** https://github.com/devbulchandani/ek-pal — public, clean; source `d0552fc`, docs through the final docs commit.
- **Tests:** `pnpm lint`, `pnpm typecheck`, `pnpm test` (**13 files, 184 mocked tests**), and `pnpm build` pass. No test or build makes a live Sarvam call.
- **V2 verification:** local production-build and deployed-production browser checks passed with browser-mocked `/api/coach` + `/api/voice` (0 live Sarvam calls): habit check-ins and notes persisted; the coach showed up to three evidence-based options (“That's pause #3 at Swiggy today.”, “Optional spends logged today: 1.”, groceries meal idea); all four languages rendered at 390 px and 320 px without horizontal overflow; axe reported 0 violations (one manual color-contrast review remains); snooze/show-now/turn-off/on persisted in `ekpal.prefs.v1` while the pause/skip flow, memory and jar stayed usable.
- **Android companion:** source in `android/`; debug APK builds, 8/8 JVM policy tests pass, Android lint has 0 errors and 1 benign warning, and it declares exactly five permissions (no Accessibility, NotificationListener or RECORD_AUDIO). **It has not been installed or runtime-tested on a phone or emulator and is not Play-ready.** Do not describe the overlay as working on a phone until that test happens.
- **Not human-verified:** real-phone voice/pass, iOS Safari, PWA install on a phone, native-speaker review of Marathi/Bengali copy, Android overlay runtime, human listening/rating of the Voice Lab clips, Tally feedback submission, demo video recording/upload, social posts, and the final submission. The agent made none of those submissions.

## Fields to prepare

| Field | Draft value |
|---|---|
| Project name | Ek Pal (एक पल) |
| Tagline | UPI is instant. Take one pause. |
| Live link | https://ek-pal.vercel.app |
| Repo | https://github.com/devbulchandani/ek-pal |
| Demo video | `[DEMO_VIDEO_URL]` — record and upload using `docs/DEMO_SCRIPT.md` first; no demo URL exists yet |
| Primary track (recommended) | **Beta Testers** — hands-on evidence for Sarvam's latest TTS model in `/lab`, plus `docs/MODEL_FEEDBACK_DRAFT.md` |
| Alternative tracks | **Save More Money** (the pause/skip loop plus local habit memory and savings options) or **Open Initiative** — user decides |
| Team | Solo (Dev Bulchandani); use the registered Luma email/contact details in the actual form, never in the repo |
| Sarvam products used | Sarvam 105B (reading the purchase and writing the coach line), Dictate (speech-to-text), and Sarvam's latest TTS model (spoken coach, weekly recap, Voice Lab) |
| Languages | English, Hindi, Marathi, Bengali |
| Platform | Mobile-first PWA; optional native Android companion prototype (V2.3, compiled but not device-tested) |
| Progress stage | Do not claim **Shipped** until the human has submitted and it is accepted; the agent has not submitted anything |

## Short description (~95 words)

Ek Pal is a voice-first pause button before an impulsive UPI purchase. Say or type what you are about to buy; Sarvam 105B reads it, a transparent deterministic rule sets the pause, and Sarvam's latest TTS model speaks a calm coach line while the full text stays on screen. Skip and the amount moves into a virtual commitment jar; pay anyway after the timer, with no judgement. A local-first habit memory lets you log groceries, home cooking, ordered-out meals and notes, then offers evidence-based options at the next moment of temptation. No bank access, no payments, no login.

## Longer description (~240 words)

UPI removed the friction from paying. Ek Pal adds one calm, intentional pause before the next impulse buy.

Type or say what you are about to buy. Sarvam Dictate cleans spoken clips; Sarvam 105B extracts the merchant, amount and need/want/habit and writes a short coach line. A transparent rule engine in TypeScript, not the model, owns the pause: no pause for needs or tiny wants, one minute for ₹100–₹999 wants/habits, ten minutes at ₹1,000+, and a longer pause for late-night food delivery. Sarvam's latest TTS model speaks the line when audio is ready; text and pause controls work even if voice fails.

You can start the pause, skip and mark the amount in a virtual jar, cancel with “It was a need”, or pay after the timer with a calm reminder. Insights shows saved total, goal progress, skip rate, top trigger and a weekly voice recap. In v2, Ek Pal also remembers what you explicitly log — vegetables/groceries bought, a home-cooked meal, ordering out — and derives simple local patterns: optional-spend totals, top triggers, same-day repeats and goal impact. During a want/habit pause, an **Other options** panel offers up to three evidence-based cards (a repeated same-day merchant, optional spends already logged today, a quick home-cooking idea after groceries, or the goal share). Suggestions are deterministic templates, never invented orders or fake savings; they hide for needs, never block payment, and can be snoozed for 4 hours or switched off in Rules. Memory stays on-device and can be forgotten item by item or all at once.

Rules & settings includes an editable goal, four languages — English, Hindi, Marathi and Bengali — and the suggestion controls. Everything is local-first: no login, no database, no analytics, no UPI or bank access. The jar is a commitment ledger, not a bank account. A built-in Voice Lab runs fixed preview-TTS cases and records latency, request IDs, warnings and human ratings for beta feedback. The repo also contains an opt-in native Android overlay prototype (debug APK only; not device-tested).

## Evidence to link or mention

- README: setup, architecture, screenshots, privacy limits and the full verification log. Final verification runs are recorded in the README.
- `/lab` (footer link): 13 fixed cases; 12 live clips generated with no upstream warnings in the 27 December production run; route latency 1,231–4,111 ms; exact 500-character line accepted; 501-character line rejected locally before any upstream call. Human listening ratings and Tally submission are still pending.
- Tests: `pnpm lint`, `pnpm typecheck`, `pnpm test` (**13 files, 184 mocked tests**), `pnpm build` pass. No live calls in tests/build.
- V2 local + production checks: see README “V2 production deploy and smoke check”, “V2.2 snooze/off controls”, and “Final QA (30 December 2026)”. These use browser-mocked coach/voice responses (0 live Sarvam calls).
- Android: `android/README.md` has the verified build/policy-test/lint results, permission list, privacy boundaries and the pending 15-step real-device checklist. Do not claim real-device overlay success.
- `docs/MODEL_FEEDBACK_DRAFT.md`: draft feedback for the Tally form; the human must listen, rate and submit it. Feedback points are not claimed until accepted.

## Before submitting — human checklist

- [ ] Re-read the official hackathon page, FAQ and Discord announcements; confirm whether the published 12:00 AM IST 30 December 2026 deadline has passed and whether late submission is still possible. Confirm the final route and required fields.
- [ ] Run the real-phone pass (M2 + M3 scripts, Voice Lab listening pass, and the v2 Insights/Rules/Other options checks). Update README claims only for what actually passed.
- [ ] Listen to the 12 Voice Lab clips, add ratings/notes in `/lab`, export the updated Markdown into `docs/MODEL_FEEDBACK_DRAFT.md`, and submit the Tally feedback form. Keep the confirmation.
- [ ] Optional: install `android/app/build/outputs/apk/debug/app-debug.apk` on a real Android phone and run the checklist in `android/README.md`. Only claim overlay success for checks that actually pass.
- [ ] Record the 60–90 s demo and optional raw clips following `docs/DEMO_SCRIPT.md`; upload; put the public URL in README and replace `[DEMO_VIDEO_URL]` here. Do not commit raw recordings or secrets.
- [ ] Publish any remaining social post(s) and submit the published link through **Add a social post** if the form is still open.
- [ ] Check the leaderboard row; send an update if a field changed, and only claim a stage the row shows.
- [ ] Before submitting: scan the video/description for the preview model name/version, voice IDs, preview docs URL, API key and registered email. None may appear.
- [ ] Pick the final track and submit the final entry. Keep the confirmation. Send a `Shipped` update only after acceptance, if the form allows it.
