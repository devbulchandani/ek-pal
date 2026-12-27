# M3 launch pack — insights, settings, recap and four languages

Status as of **27 December 2026, ~00:45 IST**. M3 is implemented, tested, pushed to `main`, deployed to https://ek-pal.vercel.app, and verified live in a mobile-sized headless browser for the new surfaces and languages. A physical-phone pass, a native-speaker review of the new translations, social post(s), feedback form, demo video and final submission remain human actions.

> **Historical note (27 December 2026, afternoon IST):** M4 has since shipped the `/lab` Voice Lab, TTS warning pass-through, README screenshots/architecture and the feedback, demo and final-submission drafts. See `docs/M4_LAUNCH_PACK.md` and the README verification section. The M3 evidence and phone addendum below remain valid; post #3 drafts are kept for reference.

## 1. What shipped in M3

| Surface | What it does now |
|---|---|
| `/insights` | Saved total, goal progress bar, paused count, skipped count, skip rate, top trigger, and a last-7-days recap with **Play recap** voice (one voice request per tap; text always visible; failure leaves text usable). Empty state explains the jar. |
| `/rules` | Default rules in plain language; editable savings goal (whole rupees ₹100–₹10,00,00,000, stored as integer paise); four-language picker (English, हिंदी, मराठी, বাংলা); AI-voice disclosure; local Reset with confirmation. Reset clears records/receipts but keeps the current goal and language. |
| Navigation | Shared fixed bottom nav: Pause / Insights / Rules. Header language pill opens `/rules#language`. Brand links home. |
| Languages | English, Hindi, Marathi and Bengali across UI, deterministic fallback, 105B coach lines and TTS. Language codes: `en-IN`, `hi-IN`, `mr-IN`, `bn-IN`. Each non-English language has its own server-only speaker env var; the English default is never reused for another language. |
| Tests | 133 Vitest tests in 8 files (up from 96), including 7-day recap windows, goal parsing, per-language speaker/language-code routing, and native-script Marathi/Bengali fallback and coach clauses. |

Production URLs: https://ek-pal.vercel.app/ · https://ek-pal.vercel.app/insights · https://ek-pal.vercel.app/rules

The deployment is not Git-connected; after future pushes, redeploy with `vercel --prod`.

## 2. Verified live on production (27 December 2026, after midnight IST)

- Marathi: `/rules` picker → example `Swiggy ₹480` → `/api/coach` 200 (`usedFallback: false`, Marathi Devanagari line, confidence 0.95, `late_night_food` 10-minute pause because local time was ~00:30 IST) → `/api/voice` 200 (`warnings: []`, latest tier, `latencyMs` 3,744) → playback showed “बोलत आहे…”. Start pause locked payment at 09:59; Skip produced the Marathi receipt; jar ₹480 persisted after reload.
- Bengali: `/rules` picker → `Swiggy 480` → `/api/coach` 200 (`usedFallback: false`, Bengali line, confidence 0.95, `late_night_food` 10-minute rule) → `/api/voice` 200 (`warnings: []`, latest tier, `latencyMs` 3,556) → playback showed “বলছি…”. Start pause locked payment at 09:59; Skip produced the Bengali receipt; jar ₹960 persisted after reload with records stored as `mr` and `bn`.
- Insights + recap (Bengali): saved ₹960, 2 paused, 2 skipped, 100% skip rate, top trigger “ফুড ডেলিভারি”, recap text shown; **Play recap** → `/api/voice` 200 (`warnings: []`, latest tier, `latencyMs` 2,738), playback “বলছি…”.
- Local production build: no horizontal overflow at 390 px and 320 px across `/`, `/insights`, `/rules` for Marathi and Bengali; goal validation/save, reset preserving goal+language, empty state, seeded ledger values, recap mocked success/error/retry; axe 0 violations on the three pages with one manual color-contrast review remaining.

Full evidence is in the README **Verification status (27 December 2026, IST)** section. Five live Sarvam API requests were used for M3 verification (2 Marathi, 2 Bengali flows, 1 Bengali recap voice).

### Not verified yet

- A real physical phone with its real microphone, audible output on a phone, iOS Safari MediaRecorder and PWA "Add to Home Screen" install.
- A native-speaker review of the Marathi and Bengali copy (written during M3) and listening pass on the new voices.
- Leaderboard approval of the 26 December live-link update (submitted ~22:22 IST; not confirmed approved).

## 3. Human actions, in order

1. **Run the phone script** in `docs/M2_LAUNCH_PACK.md` section 5, plus the M3 addendum below, on an Android phone in Chrome and on an iPhone in Safari if available. Do not call the app phone-verified until this passes.
2. **Check the leaderboard row** after the 26 December update is approved. If you want a follow-up update after M3, use the same fields below; as of the last check (26 December ~17:22 IST) the form had no progress-stage, language or narrative field, so do not promise language points.
3. **Publish post #3** (drafts below, with a real screenshot/clip from your phone ideally) and submit the published URL through the separate **Add a social post** form with your registered email. Post #2 drafts remain in `docs/M2_LAUNCH_PACK.md`; post only what is still accurate.
4. **M4 and submission:** `/lab` evidence, feedback draft and Tally form (human-submitted), 60–90 s demo video, final track choice, final submission. None of these were submitted by the agent.
5. **Future deploys:** install the Vercel CLI (`npm i -g vercel` or `pnpm dlx vercel`), log in if needed, and run `vercel --prod` after pushing to `main`; or connect the project to GitHub in the Vercel dashboard.

## 4. Leaderboard follow-up (optional, not submitted)

The second update (submitted 26 December ~22:22 IST) already carried the live link and products **Sarvam 105B, Bulbul, Dictate**. If the form is unchanged after approval and you send a follow-up, use:

| Field | Value |
|---|---|
| Registered email | Your registered Luma email |
| Your name | Dev Bulchandani |
| Team name | Blank (solo) |
| Discord username | devbulchandani |
| GitHub repo | https://github.com/devbulchandani/ek-pal |
| Live link | https://ek-pal.vercel.app |
| Demo video | Blank until recorded |
| Products | Sarvam 105B, Bulbul, Dictate |

The agent has not submitted this follow-up. Do not resubmit if the pending update is approved without issue; use this only if you want the newer live build/README re-reviewed or a form field allows mentioning languages.

## 5. Post #3 drafts (human posts; only if accurate when you post)

Public voice wording is exactly **“Sarvam's latest TTS model.”** Never include the preview model name/version, voice IDs, preview docs link, API keys, or your registered email. Attach a real screenshot/clip from the live app; a Marathi or Bengali coach card plus an Insights recap card works well.

**X / Twitter:**

```text
Day 3 of #SarvamYearEndHackathon: Ek Pal now has a weekly voice recap, an editable savings goal and four languages — English, Hindi, Marathi and Bengali. Say what you're buying, hear a calm note, then pause or skip. Try it: https://ek-pal.vercel.app @SarvamAI @SarvamForDevs
```

**LinkedIn / Facebook / Threads:**

```text
Day 3 of #SarvamYearEndHackathon — Ek Pal grew into a fuller pause loop.

New this milestone:
• Insights: saved total, goal progress, paused/skipped counts, skip rate and top trigger.
• Weekly voice recap you can play with one tap.
• Rules & settings: the simple defaults in plain language, an editable savings goal, and four languages — English, Hindi, Marathi and Bengali.
• Marathi and Bengali work across the interface and the spoken coach: Sarvam 105B reads the purchase, the deterministic rule sets the pause, and Sarvam's latest TTS model speaks a short coach line.

The jar is still a local commitment ledger, not a bank. No login, no UPI access, no real payments. Voice is optional; text always works.

Live: https://ek-pal.vercel.app
Repo: https://github.com/devbulchandani/ek-pal

Verified live in a mobile-sized headless browser; a real-phone listening pass on Marathi and Bengali is next.

@SarvamAI @SarvamForDevs #SarvamYearEndHackathon
```

## 6. Phone test addendum for M3

After the M2 script (or when opening the live app for the first time today):

1. Open **Insights** from the bottom bar. Check the saved total and paused/skipped counts match the jar and receipts. If there are records from the last 7 days, read the recap and tap **Play recap** once; the text must already be visible and audio should play after the request finishes (if playback is blocked, tap again). If there is no history, confirm the empty state and “Start a pause” button.
2. Open **Rules**. Confirm the six default rules read correctly. Enter `50` and tap Save goal → validation message; enter `7500` → saved and shown. Kill and reopen the app → ₹7,500 persists.
3. In Language, choose **मराठी**; check home, insights and rules render in Marathi without sideways scrolling. On home use “Swiggy ₹480” → submit; confirm the Marathi coach line appears, tap play and listen for pronunciation, start the pause and skip → Marathi receipt with the jar updated. Reload → persisted.
4. Repeat with **বাংলা**: check Bengali text fits on the phone, submit `Swiggy 480`, confirm the Bengali coach line, play the Bengali voice and skip; reload to confirm persistence.
5. Return to Hindi/English and rerun one loop to ensure language switching updates the whole UI and TTS. Check bottom nav does not cover the last card/footer when scrolled to the bottom.
6. On Rules, Reset jar → confirm dialog; records and receipts clear, while the chosen goal and language remain. (Clearing site data removes everything, including language and goal.)

Record the phone model, browser versions, any visual clipping or awkward wording in Marathi/Bengali, and whether audio was audible.

## 7. Voice observations for the M4 feedback draft

- Marathi coach line from the live production run:
  “तुमच्या निवडीचा आदर करत, हा क्षण शांतपणे अनुभवा. रात्री उशिराच्या जेवणासाठी तुम्ही 10 मिनिटांचा पल ठरवला आहे; ₹480 तुमच्या ₹5,000 लक्ष्याच्या सुमारे 10% आहे.” — route-reported TTS latency 3,744 ms, `warnings: []`.
- Bengali coach line from the live production run:
  “একটু শান্ত হয়ে ভাবুন, এই খরচটি আপনার কাছে কতটা জরুরি। রাতের খাবারের অর্ডারের জন্য আপনি 10 মিনিটের বিরতি ঠিক করেছেন; ₹480 আপনার ₹5,000 লক্ষ্যের প্রায় 10%।” — route-reported TTS latency 3,556 ms, `warnings: []`.
- Bengali weekly recap voice: `latencyMs` 2,738, `warnings: []`; text: “গত 7 দিন: 2 বার থেমেছেন, 2 বার ছেড়েছেন, জারে ₹960 লেখা আছে। সবচেয়ে বেশি ছাড়া: ফুড ডেলিভারি।”
- All three used the latest model tier and played in headless Chrome with audio output enabled by flags. A human should listen on a phone before recording the demo; a native speaker should check Marathi/Bengali phrasing too.
