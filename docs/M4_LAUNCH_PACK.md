# M4 launch pack — Voice Lab, feedback evidence, docs and content

Status as of **27 December 2026, ~15:10 IST**. M4 is implemented, tested, pushed to `main` (`77b4a82` plus the M4 docs commit), deployed to https://ek-pal.vercel.app, and verified live on production. A real-phone pass, human listening ratings, the Tally feedback submission, the demo video, social posts and the final entry remain human actions. Nothing in this pack has been posted or submitted by the agent.

## 1. What shipped in M4

- **Voice Lab at `/lab`** — linked from the shared footer (“Voice Lab — beta TTS tests”), not from the primary bottom nav. It has 13 fixed cases:
  - 12 live cases: amounts/percentages (`₹480`, `₹5,000`, `₹1,00,000`), Indian brand names, native-script Hindi, Hinglish UI mapped to Hindi audio, an emotion tag (`<happy>…</happy>`), a sound tag (`[SIGH]`), a two-sentence emotional line, an exact **500-character** boundary line, a Marathi coach line, a Bengali coach line, a Hindi goal-impact line and a Bengali weekly recap.
  - 1 local validation case: a **501-character** line that `/api/voice` rejects before any upstream call.
- **Run controls:** each live case makes one `/api/voice` request only on an explicit per-case Run/Run again or on **Run untested**. No auto-run on load/render. Batch runs are sequential and have a “Stop after current” control. **Clear lab** removes `ekpal.lab.v1`.
- **Evidence captured per case:** status, HTTP code, route-reported latency (or round-trip time for validation), request ID, upstream warnings, voice tier, audio size, and playable WAV in the tab. Results persist in `localStorage` under `ekpal.lab.v1`; audio stays in memory only and disappears on reload (the UI says so).
- **Ratings and notes:** 1–5 listening buttons with accessible labels, clear-rating control and per-case notes. Ratings and notes persist in the same local key.
- **Export:** Copy Markdown, Download `.md`, Download `.json`, plus a preview. Exports include case text, focus, language, status, HTTP code, latency, request ID, warnings, tier, audio size in bytes, rating and notes. They never include audio bytes, speaker/voice IDs, the model identifier, API key or email.
- **TTS warning pass-through:** `lib/sarvam/tts.ts` now returns upstream `warnings` instead of hard-coding an empty array; `TtsResponseSchema` accepts an optional/null `warnings` list. A unit test covers warning propagation.
- **Console:** sanitized `[lab]` log lines per run (`requestId`, `latencyMs`, `warnings`, `modelTier` only; no audio/keys/model ID).
- **Tests:** 158 Vitest tests in 10 files (25 added in M4), all mocked; lint, typecheck and build pass.
- **Docs:** `docs/MODEL_FEEDBACK_DRAFT.md`, `docs/DEMO_SCRIPT.md`, `docs/FINAL_SUBMISSION_DRAFT.md`, this pack, README screenshots (6 images under `docs/screenshots/`), README architecture and verification updates, and `docs/evidence/voice-lab-2026-12-27.json`.

## 2. Live production verification (27 December 2026, ~15:03–15:06 IST)

- `/`, `/insights`, `/rules`, `/lab` and `/manifest.webmanifest` return HTTP 200. Function timeouts remain `/api/voice` 120 s, `/api/coach` 60 s, `/api/transcribe` 60 s (Node.js 26.x, `iad1`).
- The Voice Lab batch ran in headless Chrome at 390×844 on production. **13 of 13 cases checked: 12 clips generated, 0 unexpected failures, 1 expected validation rejection, 0 upstream warnings.**
- Route-reported latency (generated clips): **min 1,231 ms · median 2,139 ms · max 4,111 ms**. The whole 13-case batch took **50 s** wall clock.
- All 12 live cases returned HTTP 200, latest tier, WAV (`audio/wav`); audio sizes ranged from about 229 KB to 1.65 MB decoded. In the browser all 12 `<audio>` elements reached `readyState 4`; reported durations were approx. 5.2 s to 37.5 s. The first clip (`amount-numbers`, 11.36 s) played in headless Chrome (currentTime 1.563 s after ~1.6 s, no media error).
- **Boundary:** exact 500-character case returned 200 and a WAV of about 37.5 s (route latency 4,111 ms); 501-character case returned **HTTP 400 `INVALID_INPUT`** in 299 ms with no audio and no upstream call. Earlier README wording that implied every over-limit request returns 422 was corrected: `422 TEXT_TOO_LONG` applies only when `SARVAM_TTS_MAX_TEXT_CHARS` is configured below 500 (covered by a mocked unit test).
- **Tags:** `<happy>…</happy>` and `[SIGH]` cases both returned 200 with `warnings: []`; whether the delivery actually changed needs a human listen.
- **Languages:** Hindi (3 cases), Marathi (1), Bengali (2) generated; human pronunciation review pending.
- **Local UI checks (port 3100, mocked `/api/voice` except the local validation case):** `/lab` had no horizontal overflow at 390 px and 320 px; axe 0 violations on the empty state (one manual color-contrast review) and 0 violations on the populated production state; mocked success displayed all metrics and an audio element; upstream warnings rendered and appeared in the exported summary; a 4/5 rating + notes persisted; the preview updated; Copy Markdown reported success; the 501 case showed “Rejected locally as expected” against the real local route with no audio/rating block; Clear lab worked; the footer link on home opened `/lab`. The real 12-call batch was run on production.
- **Console:** the production batch produced 13 `[lab]` entries (12 generated with requestId/latency/warnings/tier, 1 validation rejection); local mock runs produced 4 separate entries. No keys, model IDs or audio in logs.
- **Secret scan:** production HTML + 15 static JS/CSS assets for `/`, `/insights`, `/rules`, `/lab` all 200; 10 non-public values scanned (API key, TTS model ID, speakers, preview URL etc.) → 0 hits. Local `.next/static`, `public/`, tracked worktree, docs, evidence, feedback draft and screenshots checked; only the public `https://docs.sarvam.ai` matched the URL pattern in tracked docs/tests. Production HTML has no `localhost`.

**Live credits:** 12 live Sarvam requests were used for the M4 Voice Lab batch, one per live case, with no retries. No live calls were made by tests, build, mocked UI runs or docs. The Indus credit balance was not checked; earlier milestones recorded 18 calls on 26 Dec and 5 on 27 Dec for M3. Request IDs are in `docs/evidence/voice-lab-2026-12-27.json` and the auto-generated section of `docs/MODEL_FEEDBACK_DRAFT.md`.

## 3. Human actions, in order

1. **Check the leaderboard row** after the live-link update submitted 26 December ~22:22 IST. Approval/stage was not confirmed at this handoff; the agent did not submit anything to the leaderboard for M3 or M4. See section 5 if you want to submit a follow-up.
2. **Listen and rate the 12 Voice Lab clips.** Open https://ek-pal.vercel.app/lab on your phone or computer, tap **Run untested (13)** once (12 live calls; the validation case costs nothing), listen to every clip, then give each a 1–5 rating and notes. The agent's stored results are only in its headless browser, not yours, and audio is never persisted across reloads. If credits are tight, run the highest-value cases individually: amounts, brand names, native Hindi, both tags, the 500-char boundary, Marathi and Bengali. Save/update `docs/MODEL_FEEDBACK_DRAFT.md` from **Copy Markdown**, then submit the official Tally feedback form: https://tally.so/r/EqK2bo. Record the submission time and confirmation. Do not add preview model IDs/versions, voice IDs, preview links, keys or your registered email.
3. **Run the real-phone pass** (M2 script + M3 addendum, plus the M4 addendum below). Until then the README and draft say “not phone-tested”; keep claims accurate.
4. **Record 30–45 s raw clips and the 60–90 s demo** using `docs/DEMO_SCRIPT.md`; upload; replace `[DEMO_VIDEO_URL]` in `docs/FINAL_SUBMISSION_DRAFT.md` and `README.md`.
5. **Post progress / evidence** using the drafts below or your own words, then submit the published link through **Add a social post** with your registered email. Do not include preview identifiers, voice IDs, API keys or email; public voice wording is exactly **“Sarvam's latest TTS model.”** Only post what is true at posting time.
6. **Re-check the official hackathon page, FAQ and Discord; choose the final track; submit the final entry** using `docs/FINAL_SUBMISSION_DRAFT.md`. If accepted, send a `Shipped` update if the form allows it. Keep a buffer for Discord questions. Deadline: 12:00 AM IST 30 December 2026; 29 December is the last full day.
7. **Future deploys:** `vercel --prod` after pushing to `main` (the project is not Git-connected), or install the Vercel CLI and log in as you prefer.

## 4. M4 phone addendum — Voice Lab

After the M2/M3 phone checks:

1. Scroll to the footer on Home, tap **Voice Lab**; confirm it opens `/lab` and that Voice Lab is **not** in the bottom nav.
2. Tap **Run untested (13)** once and allow the confirmation. Watch the progress line; do not close the tab while it runs (about 50 s in the agent run; networks vary). Confirm 12 clips generate and the 501-character case reads “Rejected locally as expected” with HTTP 400 and no audio player.
3. For each of the 12 clips: play it, listen for pronunciation of ₹ amounts, brands, the tag effect and native-script flow; give a 1–5 rating and note anything odd. Ratings persist on reload; audio controls disappear after reload by design.
4. Tap **Export feedback → Copy Markdown** (or Download .md/.json). Confirm the preview includes your ratings/notes, request IDs, latencies and warnings, and no audio bytes, voice IDs or model identifier.
5. Test **Run again** on one case (one live call) and **Clear lab** (confirm removes only `ekpal.lab.v1`, not the ledger or language). Reload and confirm the ledger/jar is untouched.
6. Record your device, OS/browser versions, network, whether audio was audible, and any failures. Do not expect identical latencies to the agent run.

## 5. Leaderboard and form fields (not submitted in M4)

The live project update form at the last check had: registered email, name, team (optional), Discord, GitHub repo, live link, demo video (optional), and product checkboxes. It had no progress-stage, language or free-text field.

| Field | Value |
|---|---|
| Registered email | Your registered Luma email (never put it in the repo) |
| Name | Dev Bulchandani |
| Team | Blank (solo) |
| Discord | devbulchandani |
| GitHub repo | https://github.com/devbulchandani/ek-pal |
| Live link | https://ek-pal.vercel.app |
| Demo video | Blank until the video is uploaded and public |
| Products | Sarvam 105B, Bulbul, Dictate |

No M4 submission was made. If you choose to send a follow-up after approval, you may add the demo URL once it exists. Do not promise language points via this form; no language field was present.

## 6. Post drafts (human posts; only if accurate when posted)

Public voice wording must be exactly **“Sarvam's latest TTS model”**; never include preview model names/versions, voice IDs, preview docs URLs, keys or the registered email.

**Post #4 — X / Twitter (Voice Lab evidence):**

```text
Day 4 #SarvamYearEndHackathon: Ek Pal's new Voice Lab tests Sarvam's latest TTS model. First run: 12 live clips (numbers, brands, Hindi/Marathi/Bengali, tags, 500-char limit), 0 warnings, 2.1s median. Listening pass next. https://ek-pal.vercel.app @SarvamAI @SarvamForDevs
```

**Post #4 — LinkedIn / Facebook (longer):**

```text
Day 4 of #SarvamYearEndHackathon — beta evidence for Ek Pal's voice.

Voice Lab is live at https://ek-pal.vercel.app/lab (footer link, not the main nav). It runs 13 fixed cases against Sarvam's latest TTS model: amounts and Indian number grouping, brand names, native-script Hindi, Hinglish UI mapped to Hindi audio, an emotion tag, a sound tag, a two-sentence emotional line, the exact 500-character boundary, plus Marathi and Bengali lines. The 13th case checks the 501-character rejection locally without spending a live call.

First production run:
• 12/12 live cases returned WAV audio on the latest tier
• 0 upstream warnings
• route latency: 1.2–4.1 s (median 2.1 s); batch took 50 s
• exact 500-character text accepted; 501-character text rejected with HTTP 400 before any upstream call

No listening ratings yet — that pass is next, along with the official feedback form. The lab captures latency, request ID, warnings, tier, audio size, a 1–5 rating and notes per clip. Export produces a public-safe Markdown draft or JSON; audio bytes, voice IDs and the model identifier never leave the browser. The voice is AI-generated, and the text always works if voice fails.

Try Ek Pal: https://ek-pal.vercel.app
Code: https://github.com/devbulchandani/ek-pal
@SarvamAI @SarvamForDevs #SarvamYearEndHackathon
```

**Post #5 — short raw-clip caption (use after the clip is recorded):**

```text
One pause, in your language. Say what you're buying, hear a calm note from Sarvam's latest TTS model, then wait, skip or pay with a clear head. Live: https://ek-pal.vercel.app #SarvamYearEndHackathon @SarvamAI @SarvamForDevs
```

## 7. Demo and final submission

- Follow `docs/DEMO_SCRIPT.md` for the 60–90 s storyboard, raw 30–45 s clips, honesty notes and upload checklist. No video has been recorded by the agent.
- Use `docs/FINAL_SUBMISSION_DRAFT.md` for track options, description, fields and the pre-submission checklist. Track choice and final submission remain human decisions.
- Re-check the official page/FAQ/Discord before submitting; rules can change.

## 8. Next milestone

**M5 (29 December, hard stop before midnight 30 December IST):** final QA on real phones (Chrome + Safari), empty jar, errors, keyboard, build/test rerun, production smoke; edit and upload the demo; add the video URL to README; run the feedback and post cadence; submit the final entry early and send `Shipped` after acceptance. Do not add new features unless the core loop is at risk.
