# Final submission draft — Ek Pal

> **Draft only. Not submitted.** The agent has not submitted the final entry or any form for M4. Final submission details live on Discord and can change; the human must re-check the official [hackathon page](https://www.sarvam.ai/year-end-hackathon), [FAQ](https://www.sarvam.ai/year-end-hackathon/faq) and Discord before submitting. Track choice belongs to the user. Deadline: **12:00 AM IST on 30 December 2026** (29 December is the last full day).

## Fields to prepare

| Field | Draft value |
|---|---|
| Project name | Ek Pal |
| Tagline | UPI is instant. Take one pause. |
| Live link | https://ek-pal.vercel.app |
| Repo | https://github.com/devbulchandani/ek-pal |
| Demo video | `[DEMO_VIDEO_URL]` — record and upload using `docs/DEMO_SCRIPT.md` first |
| Primary track (recommended) | **Beta Testers** — hands-on evidence for Sarvam's latest TTS model in `/lab`, plus `docs/MODEL_FEEDBACK_DRAFT.md` |
| Alternative tracks | **Save More Money** (the pause/skip loop) or **Open Initiative** — user decides |
| Team | Solo (Dev Bulchandani); use the registered Luma email/contact details in the actual form, not in the repo |
| Sarvam products used | Sarvam 105B (reading the purchase), Dictate (speech-to-text), and Sarvam's latest TTS model (spoken coach, weekly recap, Voice Lab) |
| Languages | English, Hindi, Marathi, Bengali |
| Platform | Mobile-first PWA (next build includes manifest and icons; install check still a human phone task) |

## Short description (~75 words)

Ek Pal is a voice-first pause button before an impulsive UPI purchase. Say or type what you are about to buy; Sarvam 105B reads it, a simple deterministic rule sets the pause, and Sarvam's latest TTS model speaks a calm coach line while the full text stays on screen. Skip and the amount moves into a virtual commitment jar; pay anyway after the timer, with no judgement. No bank access, no payments, no login.

## Longer description (~170 words)

UPI removed the friction from paying. Ek Pal adds one calm, intentional pause before the next impulse buy.

Type or say what you are about to buy. Sarvam Dictate cleans spoken clips; Sarvam 105B extracts the merchant, amount, need/want/habit and writes a short coach line. A transparent rule engine in TypeScript, not the model, owns the pause: no pause for needs or tiny wants, one minute for ₹100–₹999 wants/habits, ten minutes at ₹1,000+, and a longer pause for late-night food delivery. Sarvam's latest TTS model speaks the line when audio is ready; text and pause controls work even if voice fails.

You can start the pause, skip and mark the amount in a virtual jar, cancel with “It was a need”, or pay after the timer with a calm reminder. An Insights page shows saved total, goal progress, skip rate, top trigger and a weekly voice recap. Rules & settings includes an editable goal and four languages — English, Hindi, Marathi and Bengali. Each language works across the interface, coach and voice.

Everything is local-first: no login, no database, no analytics, no UPI or bank access. The jar is a commitment ledger, not a bank account. A built-in Voice Lab runs fixed preview-TTS cases and records latency, request IDs, warnings and human ratings for beta feedback.

## Evidence to link or mention

- README: setup, architecture, screenshots, privacy limits and the full verification log.
- `/lab` (footer link): 13 fixed cases; 12 live clips generated with no upstream warnings in the 27 December run; latency 1,231–4,111 ms at the route; exact 500-character line accepted; 501-character line rejected locally before upstream. Human listening ratings are pending.
- Tests: `pnpm lint`, `pnpm typecheck`, `pnpm test` (10 files, 158 mocked tests), `pnpm build` pass. No live calls in tests/build.
- M3 live checks: Marathi and Bengali coach + voice + playback + receipts + Insights recap in a mobile-sized headless browser. Not yet phone-tested or native-speaker reviewed.
- `docs/MODEL_FEEDBACK_DRAFT.md`: draft feedback for the Tally form; the human must listen, rate and submit it. Feedback points are not claimed until accepted.

## Before submitting — human checklist

- [ ] Re-read the official hackathon page, FAQ and Discord announcements; confirm the final-submission route, deadline, track options and required fields.
- [ ] Run the real-phone pass (M2 + M3 scripts, and the Voice Lab listening pass). Update README claims only for what actually passed.
- [ ] Listen to the 12 Voice Lab clips, add ratings/notes in `/lab`, export the updated Markdown into `docs/MODEL_FEEDBACK_DRAFT.md`, and submit the Tally feedback form. Record the date/time and keep the confirmation.
- [ ] Record the 60–90 s demo and optional 30–45 s raw clips following `docs/DEMO_SCRIPT.md`; upload; replace `[DEMO_VIDEO_URL]` here and in README; do not commit raw recordings or secrets.
- [ ] Publish at least one progress/evidence post (drafts in `docs/M4_LAUNCH_PACK.md`; earlier drafts in M2/M3 packs), then submit the published link via **Add a social post**.
- [ ] Check the leaderboard row; send an update if a field changed (demo video, live link) and if the row's stage can advance. Do not claim Building/Shipped points before the row shows them.
- [ ] Replace `[DEMO_VIDEO_URL]`; scan the description for preview model name/version, voice IDs, preview docs URL, API key and registered email. Do not include any of them.
- [ ] Pick the final track and submit the final entry. Keep the confirmation. After acceptance, send a `Shipped` update if the form allows it and keep buffer for Discord issues.
