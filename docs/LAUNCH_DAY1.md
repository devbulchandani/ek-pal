# Day 1 launch checklist and copy

This is for the human. At the user's explicit request, the agent created and pushed the public GitHub repo on 25 December 2026, ran the live smoke and app voice tests, and submitted the first project leaderboard update. On 26 December, with the user's Vercel login and explicit deployment authorization, the agent deployed the app to https://ek-pal.vercel.app and verified the live production loop in a mobile-sized headless browser with a synthetic microphone. At the user's explicit request on 26 December at ~22:22 IST, the agent also submitted a **second leaderboard update** with the live link (pending review at ~22:25 IST). On 27 December after midnight IST the agent implemented, tested and deployed **M3** (insights, rules/settings, weekly voice recap, Marathi + Bengali) and verified the new pages and both new language flows live in the same headless browser. On 27 December afternoon the agent implemented, tested and deployed **M4** (Voice Lab at `/lab`, TTS warning pass-through, README screenshots/architecture, feedback draft, demo script and final-submission draft) and ran the 13-case Voice Lab live on production (12 live calls; results captured, ratings not yet done). The agent has **not** made a social post, added a social-post link, submitted the feedback form, recorded a demo video, or submitted the final entry.

> **Final engineering note (30 December 2026, ~19:05 IST):** after a Vercel re-login, the v2 habit-memory / Other options work and the snooze/off suggestion controls were deployed live (`d0552fc`; docs through the final docs commit). Final checks pass: 184 mocked tests in 13 files, lint, typecheck, build; production QA in English, Hindi, Marathi and Bengali at 390/320 px with browser-mocked coach/voice (0 live Sarvam calls), 0 overflow, axe 0 violations. The Android companion source and debug APK are built and policy-tested but **not device-tested**. The published deadline (12:00 AM IST 30 Dec 2026) has passed; the agent still has not made any post, submitted feedback, uploaded a demo or submitted the final entry. See README “Final status and human steps” and `docs/FINAL_SUBMISSION_DRAFT.md` for the current state; sections below are retained as the M1–M4 history.

## Current status — updated 27 December 2026, ~15:10 IST

- [x] Server secrets are configured in the ignored `.env.local`: API key, preview TTS model, English default voice, and verified Hindi, Marathi and Bengali voices. Production env also has per-language speaker values for all four languages.
- [x] `pnpm smoke` passed once with no retries: Sarvam 105B chat (456 ms), Sarvam's latest TTS model (1,534 ms), Dictate (771 ms). No warnings or fallbacks surfaced.
- [x] The real browser flow loaded a spoken coach through `/api/voice` and played a valid 14.72 s WAV. The Hindi voice returned a valid 10.24 s WAV. Audio playback is verified in Chromium; a human should still listen for pronunciation and tone before recording the demo.
- [x] Public repository: https://github.com/devbulchandani/ek-pal
- [x] Project leaderboard update submitted through the official **Send update** form on 25 December 2026 and approved by 26 December. The leaderboard row now shows **#806 Dev Bulchandani (@devbulchandani), Started, 83 points, 1-day streak, 0 posts**, with **Sarvam 105B, Bulbul, and Dictate**. A corrected resubmission fixed the Discord handle from `de` to `devbulchandani`.
- [x] **Deployed (26 December):** https://ek-pal.vercel.app on Vercel (project `ek-pal`, Next.js preset, Node.js 26.x, functions in `iad1`). Production env has every non-empty local Sarvam value as a sensitive value, `NEXT_PUBLIC_APP_NAME=Ek Pal`, and `NEXT_PUBLIC_APP_URL=https://ek-pal.vercel.app`. Deployment manifest timeouts: `/api/voice` 120 s, `/api/coach` 60 s, `/api/transcribe` 60 s.
- [x] **Production verified (headless Chrome on this Mac, synthetic mic, not a phone):** English and Hindi live loops; WebM/Opus MediaRecorder clip and iOS-style fragmented AAC `.m4a` (`audio/mp4`) through `/api/transcribe`; `/api/coach` 200 with `usedFallback: false` in both languages; `/api/voice` 200 with latest tier and `warnings: []`; real 60 s countdown lock/unlock, Skip receipts, jar ₹480 → ₹960 persisted across reloads; missing amount → 422 `AMOUNT_MISSING`; production static assets and local bundle/tree/history scanned, zero non-public value hits. One Hindi voice fetch stalled in the headless browser and showed the intended text-only fallback; a direct retry and resubmission succeeded. Full numbers are in the README **Verification status** section and `docs/M2_LAUNCH_PACK.md`.
- [x] **Second leaderboard update submitted** through the official **Update your project** form on 26 December 2026 at ~22:22 IST, at the user's explicit request: name Dev Bulchandani, Discord `devbulchandani`, public repo, live link https://ek-pal.vercel.app, products **Sarvam 105B + Bulbul + Dictate** (team and demo video blank; registered email not recorded in the repo). The site endpoint returned HTTP 200 with `ok: true` and confirmed review takes about 3 hours (no reviews 12 AM–8 AM IST). **Approval and any stage change from Started to Building were pending** at submission time.
- [x] **Post #2 copy and the real-phone test script are ready** in `docs/M2_LAUNCH_PACK.md` (sections 4–5). The agent did not post or submit them.
- [x] **M3 deployed (27 December, just after midnight IST):** https://ek-pal.vercel.app now has `/insights` (saved total, goal progress, paused/skipped counts, skip rate, top trigger, weekly recap + Play recap voice), `/rules` (default rules, editable savings goal, four-language picker, AI-voice notice, reset that keeps goal + language), bottom navigation, and Marathi + Bengali alongside English + Hindi. 133 tests in 8 files, lint, typecheck and build pass.
- [x] **M3 production verified (headless Chrome on this Mac, 390×844):** Marathi and Bengali live `/api/coach` (105B, `usedFallback: false`) + `/api/voice` (latest tier, `warnings: []`, 3,744 ms / 3,556 ms) with playback, pause lock, receipts and jar ₹480 → ₹960 persisting across reloads; Bengali Insights + live **Play recap** voice (200, `warnings: []`, 2,738 ms); local build checks for 320/390 px overflow, goal validation/save, reset preserving goal+language, mocked recap error/retry, and axe 0 violations on `/`, `/rules`, `/insights`. Secret scans clean for 10 non-public values. Details: README verification and `docs/M3_LAUNCH_PACK.md`. 5 live API calls used for M3.
- [x] **Post #3 drafts and the M3 phone addendum are ready** in `docs/M3_LAUNCH_PACK.md` (sections 5–6). The agent did not post them.
- [x] **M4 deployed (27 December, ~15:03 IST):** https://ek-pal.vercel.app/lab is live, linked from the footer and not from the bottom nav. It has 13 fixed cases (12 live TTS cases + 1 local 501-character rejection), per-case status/HTTP/latency/request ID/warnings/tier/audio size, playable WAV, 1–5 ratings + notes, Clear lab, and Markdown/JSON export; `ekpal.lab.v1` stores results/ratings locally. Upstream TTS `warnings` now pass through `/api/voice`. 158 tests in 10 files, lint, typecheck and build pass. README has 6 screenshots, an architecture/product section and M4 verification; `docs/MODEL_FEEDBACK_DRAFT.md`, `docs/DEMO_SCRIPT.md`, `docs/FINAL_SUBMISSION_DRAFT.md` and `docs/M4_LAUNCH_PACK.md` are written.
- [x] **M4 production verified (headless Chrome, 390×844):** Voice Lab batch 13/13 checked — 12/12 live cases returned HTTP 200, latest tier, `warnings: []`, WAV; route latency 1,231 ms min / 2,139 ms median / 4,111 ms max; batch 50 s. Exact 500-character case returned 200 (about 37.5 s WAV); 501-character case rejected locally with HTTP 400 `INVALID_INPUT` and no upstream call. All 12 WAVs reached `readyState 4` (about 5.2–37.5 s) and the first clip played. Local UI checks (mocked voice except validation): 390/320 px no overflow, axe 0 violations on `/lab`, metrics/warnings display, rating+notes persistence, Copy Markdown, Clear lab. Production+local docs secret scans clean; 12 live calls used for M4. The agent **did not listen to or rate** the clips. Details: `docs/M4_LAUNCH_PACK.md` and `docs/evidence/voice-lab-2026-12-27.json`.
- [x] **Post #4/#5 drafts and the M4 phone/lab addendum are ready** in `docs/M4_LAUNCH_PACK.md`; feedback, demo and final-submission drafts are in `docs/`. The agent did not post or submit them.
- [ ] Real physical-phone test over HTTPS (real microphone, audible playback, iOS Safari if available, PWA Add to Home Screen, plus the M3 addendum: insights/recap, goal/language switches, Marathi + Bengali flows) — **pending**. Scripts: `docs/M2_LAUNCH_PACK.md` section 5 and `docs/M3_LAUNCH_PACK.md` section 6.
- [ ] Listen to the 12 Voice Lab clips on `/lab` (use `Run untested (13)` on your own device), add 1–5 ratings and notes, export the updated Markdown, and submit the official Tally feedback form using `docs/MODEL_FEEDBACK_DRAFT.md` — **pending; agent has not submitted it**.
- [ ] Record 30–45 s raw clips and the 60–90 s demo video; upload it, add its URL to README/final draft and the leaderboard if the field allows — **pending; script is `docs/DEMO_SCRIPT.md`**.
- [ ] Check the leaderboard row after the submitted live-link update is reviewed; confirm whether the live link appears and whether the stage moves from Started to Building. See `docs/M2_LAUNCH_PACK.md` section 3.
- [ ] Post #2, #3, #4 or #5 (copy in `docs/M2_LAUNCH_PACK.md` section 4, `docs/M3_LAUNCH_PACK.md` section 5 and `docs/M4_LAUNCH_PACK.md` section 6 — use what is accurate when posting), then submit the published post link through **Add a social post**.
- [ ] Track choice and final submission — not decided/submitted by the agent. Draft and checklist: `docs/FINAL_SUBMISSION_DRAFT.md`; re-check the official page/FAQ/Discord before submitting.

## 1. Optional local confidence check

- [ ] Open `http://localhost:3000` (not `127.0.0.1`) and confirm the home screen + jar render.
- [ ] Type `Swiggy 480`, press **Pause before you pay**, and confirm the coach line appears immediately.
- [ ] Press **Hear the pause** and listen for pronunciation/tone. Confirm the rule says 1-minute pause and the goal line says about 10% of the ₹5,000 goal.
- [ ] Press **Start the 1-minute pause**, confirm **Pay anyway** is locked and counts down, then confirm **Skip & save ₹480** updates the jar and shows the Pause Receipt.
- [ ] Refresh and confirm the jar still shows ₹480 and the receipt count is 1 paused / 1 skipped.
- [ ] Try **Medicines 650** and confirm it resolves as a need with no pause and the jar does not change.
- [ ] Try **It was a need** on a want before starting the timer, and confirm the pause is cancelled.
- [ ] Switch to हिंदी, run an example, and confirm the coach line is in Devanagari and the Hindi voice plays.
- [ ] If a microphone is available, test **Speak**, and test denying permission — the text input must stay usable.

## 2. Secrets (already configured — do not paste them anywhere else)

The ignored `.env.local` already holds the API key and preview TTS settings. TTS model/voice values come from the local preview-access notes and must never be copied into a tracked file, screenshot, post, or chat.

Keep these local-only:

```text
SARVAM_API_KEY
SARVAM_TTS_MODEL
SARVAM_TTS_SPEAKER
SARVAM_TTS_SPEAKER_HI
SARVAM_TTS_FALLBACK_MODEL (optional; currently blank)
```

`NEXT_PUBLIC_APP_NAME` and `NEXT_PUBLIC_APP_URL` are public metadata. Change `NEXT_PUBLIC_APP_URL` to the production HTTPS origin before deploying. Language env values apply to English/default requests; Hindi UI requests use `hi-IN`.

If the preview notes' local `.private/` directory is missing, restore it locally. It is gitignored and must never be pushed.

## 3. Live smoke (already completed — don't spend credits repeating it)

`pnpm smoke` was run once. It made at most three live calls, once each:

| Call | Result | Latency |
|---|---|---|
| Sarvam 105B chat completion | OK | 456 ms |
| Sarvam's latest TTS model | OK, valid 4.0 s WAV | 1,534 ms |
| Dictate | OK (transcribed the TTS clip) | 771 ms |

No warnings were surfaced and no calls were retried. App-level checks additionally verified the real `/api/coach` path (`usedFallback: false`) and browser playback through `/api/voice` (HTTP 200, about 7.3 s, 14.72 s WAV). The configured Hindi voice returned HTTP 200 in about 2.4 s with a valid 10.24 s WAV and no route warnings.

Run `pnpm smoke` again only after changing env values or the server clients, and never in a loop.

## 4. Public repository (done — verify once in the GitHub UI)

- Repository: https://github.com/devbulchandani/ek-pal
- Default branch: `main`.
- The agent ran `gh repo create` and pushed the code at the user's request.
- [ ] In the GitHub UI, confirm `.env.local`, `.private/`, and `.env.localu` (removed) are not in the repo and that no preview model/voice identifier or preview URL appears in code, docs, or history.

## 5. Leaderboard updates (first approved; second submitted, pending review)

The first project update was submitted through the official form with the registered Luma email, the user's name and Discord username, the public repo URL, and **Sarvam 105B + Bulbul + Dictate** selected. Live link and Demo video were left blank because neither exists yet. The form confirmed: *"Update submitted. We've got your update. Review takes about 3 hours."*

It was approved by **26 December, 14:39 IST**: the public leaderboard row is **#806, Started, 83 points, 1-day streak, 0 posts**, with the correct handle `@devbulchandani`.

The live form had no progress-stage or free-text field. If a later form adds one, this is the accurate current copy:

```text
Stage: Building
Project: Ek Pal (एक पल) — one calm pause before UPI impulse spending
Progress: Built and live-verified the first slice: text + optional voice capture, Sarvam 105B reading with deterministic fallback, simple pause rules, a spoken coach using Sarvam's latest TTS model, a local savings jar, and pause receipts. The core loop works on a mobile viewport. Public live link and real-phone test are next.
Sarvam products used: Sarvam 105B chat completions, Sarvam's latest TTS model, Dictate.
Repo: https://github.com/devbulchandani/ek-pal
Live link: coming in the next milestone
```

If you want to recognise the person who tested the preview voice, keep that note factual: audio was generated and played; a human listening pass for pronunciation is still recommended before the demo video.

**Second update — submitted 26 December 2026, ~22:22 IST, pending review.** At the user's explicit request, the agent submitted the live **Update your project** form with: registered Luma email (not stored in the repo), name Dev Bulchandani, team blank, Discord `devbulchandani`, repo https://github.com/devbulchandani/ek-pal, live link https://ek-pal.vercel.app, demo video blank, and products Sarvam 105B + Bulbul + Dictate. The endpoint `POST /year-end-hackathon/api/submit` returned HTTP 200 with `{"ok":true}` and the page confirmed review takes about 3 hours (no reviews 12 AM–8 AM IST). The form still had no progress-stage or free-text field. Approval and any move to Building were pending at ~22:25 IST. The copy above is kept only for reference if a future form adds those fields.

## 6. First post (human) — choose one, not both

This was the Day 1 draft. If it is now 26 December or later, prefer **post #2** in `docs/M2_LAUNCH_PACK.md` section 4 or **post #3** in `docs/M3_LAUNCH_PACK.md` section 5, which include the live link, instead of stale "coming soon" copy. Keep the exact handles and hashtag.

**X / Twitter (279 characters):**

```text
Day 1 of #SarvamYearEndHackathon: I'm building Ek Pal — one calm pause before too-fast UPI spending. Say or type a purchase, get a gentle rule-based pause, and hear a short note via Sarvam's latest TTS model. Core loop is running locally; live link next. @SarvamAI @SarvamForDevs
```

**LinkedIn / Instagram:**

```text
Day 1 of #SarvamYearEndHackathon

I'm building Ek Pal (एक पल): a tiny pause button before an impulsive UPI purchase. No blocked payments, no shame — just one deliberate moment before you pay.

Say or type what you're buying. Sarvam 105B reads the purchase, a simple rule sets the pause, and Sarvam's latest TTS model speaks a calm coach line. Skip and the amount lands in a local “future me” jar; pay after the pause and Ek Pal logs it without judgement.

The core loop is live-verified locally and the repo is public: https://github.com/devbulchandani/ek-pal
Next: public link and a real phone test. The jar is a commitment ledger, not a bank account.

@SarvamAI @SarvamForDevs #SarvamYearEndHackathon
```

Public wording for voice is exactly **Sarvam's latest TTS model**. Never name the preview model, voice IDs, version, or share a preview link.

## 7. Never include in public

- The preview model's identifier, version, endpoint details, voice IDs, or preview docs URL.
- Any screenshot or terminal output showing `.env.local`, API keys, or model identifiers.
- “We saved your money”, “bank”, “auto-save”, “blocks UPI”, or any claim of real money movement.
- Claims that a live call works before it has actually succeeded.
- Your registered email inside tracked files or screenshots.

## 8. After M0–M4 (what comes next: M5)

- Human: run the real-phone script in `docs/M2_LAUNCH_PACK.md` section 5 plus the addenda in `docs/M3_LAUNCH_PACK.md` section 6 and `docs/M4_LAUNCH_PACK.md` section 4; check the row after the submitted live-link leaderboard update is approved; listen/rate `/lab` and submit the Tally feedback form; publish post(s) #2–#5 and submit a link; record/upload the demo following `docs/DEMO_SCRIPT.md`.
- Agent/human for M5: final QA, build/test rerun, README demo-link update, and final submission evidence — see `AGENTS.md` and `docs/FINAL_SUBMISSION_DRAFT.md`. Do not describe the app as phone-tested until a real device pass is done.
- Before final submission, re-check the official hackathon page/FAQ and Discord; the feedback form, track choice, demo video, and final entry remain human-submitted.
