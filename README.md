# Ek Pal (एक पल)

**UPI is instant. Take one pause.**

**Repo:** https://github.com/devbulchandani/ek-pal
**Live app:** https://ek-pal.vercel.app

Ek Pal is a mobile-first PWA that adds one calm, intentional pause before an impulsive UPI purchase. Say or type what you are about to buy. Ek Pal reads it, applies a simple pause rule, speaks a short coach line, and lets you decide: skip and mark the amount in a virtual jar, or pay anyway after the pause.

It is **not** a bank, wallet, or payment app. It has no UPI access, no real-money movement, no login, no database, and no analytics.

> The jar is a commitment ledger, not a bank balance. It records money you chose not to spend; you move the real money to savings yourself.

## What works

This repository contains M0–M2: the pause loop, optional voice capture, and a public HTTPS deployment.

- **One page, one clear flow:** `capture → analyzing → coach → waiting → resolved`.
- **Text always works:** the purchase input is always visible on the home screen. "Try an example" fills `Swiggy 480` or `Medicines 650`.
- **Optional voice capture:** record up to 25 seconds, upload in memory, and get cleaned text from Sarvam Dictate into the editable purchase field. Microphone denial, unsupported browsers, missing API configuration, silence, empty clips, and request errors all leave the text path usable and keep what you already typed.
- **Sarvam 105B reading:** `/api/coach` asks the model for a strict seven-key JSON shape, validates it with Zod, repairs once if the JSON is unusable, and otherwise falls back to a deterministic local reader. The rule engine in `lib/rules.ts` — never the model — owns the pause length.
- **Deterministic pause rules:** no pause for needs and wants under ₹100; 60 seconds for ₹100–₹999 wants/habits; 10 minutes for ₹1,000+ wants/habits; at least 10 minutes for food delivery between 21:00 and 02:00 local time. The longest matching pause wins, and "It was a need" cancels the pause before the timer starts.
- **Spoken coach, text first:** `/api/voice` calls Sarvam's latest TTS model configured only through a server env var, with a 90-second timeout. An optional stable fallback model can be configured. The coach note appears immediately; audio may arrive a few seconds later, and a failed or stalled voice request never blocks the pause controls.
- **Honest outcomes:** "Skip & save" persists a local record and fills the illustrated coin jar. "Pay anyway" is locked behind a live countdown and, once it ends, opens a reminder sheet that says Ek Pal will not pay or open a UPI app. Paying is logged without judgement.
- **Pause Receipt:** every resolved outcome gets a receipt with a tear edge and an outcome stamp.
- **English + Hindi:** UI copy and generated coach lines in both languages; Hindi coach lines are written in Devanagari.
- **PWA basics:** web manifest, 192/512/maskable icons, apple-touch-icon, theme color, standalone display. There is no service worker or offline mode yet.
- **Local-first storage:** one versioned `localStorage` key, `ekpal.v1`, validated with Zod. Corrupt or unknown data falls back to a clean jar. "Reset jar" is a manual action with a confirmation.
- **Public deployment:** https://ek-pal.vercel.app on Vercel (Next.js preset, Node.js 26.x functions in `iad1`). The production build registers `/api/voice` with a 120-second timeout and `/api/coach` and `/api/transcribe` with 60-second timeouts.

Not yet built: insights and rules pages, the Voice Lab, additional languages, a service worker/offline mode, and production monitoring. A real physical-phone pass is still pending; see [Verification status](#verification-status-26-december-2026-ist) and `docs/M2_LAUNCH_PACK.md`.

## Run locally

Requirements: Node.js 22.12+ (or 24/26) and pnpm 9+.

```bash
pnpm install
cp .env.example .env.local
# edit .env.local (see below), then:
pnpm dev
```

Open **http://localhost:3000**.

Use `localhost`, not `127.0.0.1`, for the dev server: Next.js 16 blocks dev-only HMR resources from other origins by default, which can stop hydration in development. Production is unaffected.

Without any keys, the app still runs the full text pause loop using the clearly-labelled deterministic fallback reader, and voice routes return a clean `503` so the UI shows its text-only state.

### Environment variables

Only `NEXT_PUBLIC_APP_NAME` and `NEXT_PUBLIC_APP_URL` are public. Everything named `SARVAM_*` is server-only, and no key or TTS model identifier belongs in client code, README, posts, or screenshots.

| Variable | Needed for | Notes |
|---|---|---|
| `SARVAM_API_KEY` | live Sarvam calls | Put it in the ignored `.env.local`. Never commit it or ask someone to paste it into chat. |
| `SARVAM_CHAT_MODEL` | chat | Optional; defaults to `sarvam-105b-conversations`. |
| `SARVAM_TTS_MODEL` | spoken coach | Server-only. Set this to the model ID for **Sarvam's latest TTS model** from your local preview-access notes. Never commit the value. |
| `SARVAM_TTS_SPEAKER` | optional default voice | Default speaker for the latest TTS model. If both this and the per-language override are blank, `speaker` is omitted so the model can use its default. |
| `SARVAM_TTS_LANGUAGE` | optional TTS language | Defaults to `en-IN` for English/default requests; Hindi UI requests always use `hi-IN` so Devanagari lines are spoken as Hindi. Use a language code supported by the model. |
| `SARVAM_DICTATE_LANGUAGE` | optional Dictate language | Defaults to `en-IN` for English/default requests; Hindi UI requests always use `hi-IN`. |
| `SARVAM_TTS_TIMEOUT_MS` | optional voice timeout | Defaults to `90000`; clamped to 5,000–110,000 ms so primary-plus-fallback stays inside the route's 120-second limit. |
| `SARVAM_TTS_MAX_TEXT_CHARS` | optional voice text limit | Defaults to 500 and is hard-capped at 500. Longer requests return `422 TEXT_TOO_LONG` without calling upstream. |
| `SARVAM_TTS_FALLBACK_MODEL` | optional voice fallback | A stable TTS model to try once if the latest voice is rejected or times out. Leave blank to stay text-only on failure. |
| `SARVAM_TTS_SPEAKER_EN`, `SARVAM_TTS_SPEAKER_HI` | optional overrides | Per-language verified speaker IDs for the latest model; these take precedence over `SARVAM_TTS_SPEAKER`. |
| `SARVAM_TTS_FALLBACK_SPEAKER_EN`, `SARVAM_TTS_FALLBACK_SPEAKER_HI` | optional | Speaker IDs for the stable fallback model. |
| `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL` | public app metadata | Safe for the browser. Default to `Ek Pal` and `http://localhost:3000`; set the real HTTPS origin before deploying. |

Public wording for the voice model is always **“Sarvam's latest TTS model.”** Do not publish its identifier, version, preview link, or `.env.local` contents.

The preview model is in early access and may be slower than the stable model. The route gives it up to `SARVAM_TTS_TIMEOUT_MS` (default 90 seconds, capped at 110 seconds), keeps total primary-plus-fallback time inside the route's 120-second limit, and never blocks the coach text on audio. Each pause makes at most one latest-voice request and, when a fallback is configured and eligible, one fallback request.

### Live deployment (Vercel)

- **Live URL:** https://ek-pal.vercel.app (Vercel project `ek-pal`, Next.js preset, Node.js 26.x).
- **Production env:** every non-empty `SARVAM_*` value from the local `.env.local` is set in Vercel Production as a sensitive value, together with `NEXT_PUBLIC_APP_NAME=Ek Pal` and `NEXT_PUBLIC_APP_URL=https://ek-pal.vercel.app`. `SARVAM_TTS_FALLBACK_MODEL` is blank, so a failed latest-voice call returns a typed error and the UI stays text-only.
- **Deploys:** the project is deployed from this checkout with the Vercel CLI (`vercel --prod`) and is **not Git-connected**, so pushing to GitHub does not redeploy by itself. Redeploy after changes, or connect the repo in the Vercel dashboard to enable Git deploys.

To deploy after app changes:

```bash
vercel --prod
```

To create a fresh project on your own Vercel account:

```bash
vercel link --yes
vercel project update <your-project> --framework nextjs
# Add each key from .env.local to Production in the Vercel dashboard or with:
#   vercel env add <NAME> production
# Set NEXT_PUBLIC_APP_URL to your final HTTPS origin, then:
vercel --prod
```

You need to be logged in first (`vercel login`); never put a token in the repo or chat.

Host caveats confirmed on 26 December 2026:

- The project must use the **Next.js** framework preset. With the preset left as "Other", the build ran but Vercel served only `public/`, so `/` and every API route returned 404. `vercel project update ek-pal --framework nextjs` fixed it.
- Deployment-specific URLs (`ek-…-devs-projects-2d9ee08c.vercel.app`) redirect to Vercel SSO on this Hobby team. The public production alias is https://ek-pal.vercel.app.
- The deployed functions are Node.js 26.x in `iad1`. `/api/voice` has a 120-second timeout (enough for the 90-second preview path and optional fallback); `/api/coach` and `/api/transcribe` have 60-second timeouts.
- `NEXT_PUBLIC_APP_URL` is read at build time for page metadata, so redeploy after changing it.
- Vercel's request body limit is lower than the route's 10 MB upload cap; a 25-second phone recording is far smaller in practice (the WebM/Opus recording and the M4A/AAC fixture were under 100 KB).

### Checks

```bash
pnpm lint
pnpm typecheck
pnpm test        # Vitest, pure logic + route handlers against mocks; never calls Sarvam
pnpm build
```

Automated tests cover the rule thresholds and late-night boundaries, integer-paise ledger math, deterministic fallback extraction and coach-line composition, storage validation, env-driven voice configuration, and all three API route handlers with mocked upstream `fetch` responses. No test spends credits.

### Manual live smoke (optional, spends a little credit)

```bash
pnpm smoke
```

`pnpm smoke` is the only script that makes live Sarvam requests. It runs **at most three calls, once each**: one chat completion, one TTS request to the env-configured latest model, and one Dictate clip request (it reuses the TTS clip when available, otherwise a tiny silent WAV). It never retries a live call, never prints the API key or TTS model identifier, and exits without calling anything when the key is missing or `--live` is absent. Results are printed to the terminal; live smoke is not run by the test suite or build.

Run it once after adding keys and record the printed latencies, request IDs, and warnings. Do not loop it.

## How the core loop works

1. **Capture** — type a purchase or use the optional microphone. A missing amount never gets guessed: the coach route returns `AMOUNT_MISSING`, keeps the typed text, and the UI asks for an amount.
2. **Analyzing** — `/api/coach` sends only the purchase text, language, local hour, and goal to Sarvam 105B (or uses the deterministic reader when the model or key is unavailable).
3. **Coach** — the coach line and rule appear immediately. Audio is fetched once in the background and plays only after a tap. If the TTS timeout, credits, or configuration fail, the note remains and a quiet text-only message appears.
4. **Waiting** — for a want/habit with a pause, tap **Start the pause** to begin the countdown. Until that tap, **It was a need** is available to cancel the pause. While the timer runs, **Skip & save** is always available and **Pay anyway** is disabled, showing the time left.
5. **Resolved** — skipping writes one local record and animates a coin into the jar. When the timer ends, "Pay anyway" opens a sheet: *"Still want to? Open your UPI app yourself. Ek Pal won't pay or open anything for you."* Confirming logs a paid outcome without judgement. Nothing is ever sent to a bank or UPI app.

### Default rules

Rules use the phone's local wall-clock hour at the moment of analysis. `need` is handled first and always returns no pause. For wants and habits, all other matching rules compete and the longest pause wins.

| Match | Pause |
|---|---|
| `kind === "need"` | 0 seconds |
| Want or habit, amount < ₹100 (10,000 paise) | 0 seconds |
| Want or habit, ₹100 ≤ amount < ₹1,000 | 60 seconds |
| Want or habit, amount ≥ ₹1,000 | 600 seconds |
| `category === "food_delivery"` and local hour is 21:00–01:59 | at least 600 seconds |
| More than one of the above (excluding need) | longest pause; late-night food wins a tie |
| "It was a need" before the timer starts | cancels the pause; the outcome is logged with 0 pause |

### Ledger math

All money is handled as integer paise.

- **Saved** = sum of `amountPaise` for finished `skipped` records only.
- **Paid after pause** = sum of `amountPaise` for finished `paid` records that had `pauseSeconds > 0`; this never enters the jar.
- **Paused count** = records with `pauseSeconds > 0`; **skip rate** = skipped ÷ paused, rounded to a whole percentage. No-pause purchases stay out of the denominator.
- **Expired / unresolved / active** events never count as saved. Refresh mid-pause discards that uncommitted event rather than counting it.
- A duplicate record id counts once. Goal progress is capped at 100% for display, while the exact paise total is kept.

## API routes

All routes return typed JSON errors as `{ "error": { "code", "message", "retryable" } }`. Logs never include request bodies, audio, keys, or generated speech.

| Route | What it does | Key failure behaviour |
|---|---|---|
| `POST /api/coach` | Validates `{ text, language, localHour, goalPaise? }`; extracts with Sarvam 105B or local fallback; applies the rule engine. | Missing key or model/transport failure → labelled deterministic fallback. Missing amount → `422 AMOUNT_MISSING`. |
| `POST /api/transcribe` | Validates a multipart clip (allowed audio MIME types, max 10 MB) and language; forwards in memory to Dictate (`/v2/dictate`, clip mode, `mode=codemix`, small merchant vocabulary). | Missing key → `503 SARVAM_NOT_CONFIGURED` before reading the upload. Empty speech → `422 NO_SPEECH`. Unsupported type → `415 UNSUPPORTED_AUDIO`. |
| `POST /api/voice` | Validates `{ text, language }` against the env text limit (default 500, hard cap 500); calls `/text-to-speech` with `SARVAM_TTS_MODEL`, the env default voice/language, and `SARVAM_TTS_TIMEOUT_MS`. Returns `{ audioBase64, mimeType, warnings, requestId, latencyMs, modelTier }`. | Missing key or model → `503`. Text over limit → `422 TEXT_TOO_LONG`. After one optional stable fallback, failures return typed errors so the UI stays text-only. |

Server code lives in `lib/sarvam/` (`chat.ts`, `dictate.ts`, `tts.ts`) with endpoint formats based on the current [Sarvam docs](https://docs.sarvam.ai).

## Project map

```text
app/
  page.tsx                 home + pause flow
  layout.tsx               fonts, metadata, viewport
  globals.css              ledger-paper design system + motion
  manifest.ts              PWA manifest
  api/coach/route.ts
  api/transcribe/route.ts
  api/voice/route.ts
components/
  pause-app.tsx            client state machine, audio + recorder lifecycle
  capture-card.tsx         text, voice, examples, error states
  coach-card.tsx           coach + countdown ring + locked pay-anyway
  pause-receipt.tsx        tear-edge receipt
  pay-sheet.tsx            "Still want to?" confirmation
  savings-jar.tsx          illustrated SVG jar with coin animation
  ek-pal-logo.tsx
lib/
  types.ts                 Zod schemas + shared types
  rules.ts                 deterministic rule engine
  ledger.ts                pure integer ledger summary
  coach.ts                 fallback extraction + prompt-independent coach line
  coach-service.ts         model → rule orchestration
  client-api.ts            browser fetch helpers
  storage.ts               versioned localStorage
  ledger-store.ts          useSyncExternalStore wrapper
  i18n.ts                  English + Hindi copy, INR/duration formatting
  errors.ts, http.ts       typed errors + route helpers
  sarvam/                  server-only Sarvam clients
tests/                     96 Vitest tests, no live calls
scripts/smoke-sarvam.mjs   manual live smoke, not used by tests or build
docs/LAUNCH_DAY1.md        human checklist + first update/post drafts
docs/M2_LAUNCH_PACK.md     M2 status, remaining human steps, post #2 copy
```

## Privacy and limits

- No auth, database, cloud sync, analytics, cookies, SMS access, UPI/PSP access, real payments, or stored bank credentials.
- The audio clip is held in memory and forwarded once to Dictate; it is not written to disk, logged, or persisted by this app. In live smoke mode only, the script writes its own synthetic TTS sample to `/tmp` so a human can listen to it.
- The text you submit is sent to Sarvam for analysis, and the final coach line is sent for TTS when voice is configured. Nothing else leaves the browser.
- The jar only records choices on this device. Clearing browser storage or pressing "Reset jar" removes them. This is a prototype for the Sarvam Year-End Hackathon, not financial advice.
- No dark patterns: no shame copy, no fake counts, no invented amounts, no fake product calls. If a live Sarvam call has not succeeded yet, the UI says the local fallback or text-only state is in use.

## Verification status (26 December 2026, IST)

**Automated checks.** `pnpm lint`, `pnpm typecheck`, `pnpm test` (6 files, 96 tests; all upstream calls mocked), and `pnpm build` pass. No app-code defect was confirmed during M2, so no app logic changed and the 96 tests from M1 remain the suite. No test or build step makes a live Sarvam call.

**Live production — https://ek-pal.vercel.app:**

- `GET /` returns 200 over HTTPS with the expected title; `/manifest.webmanifest` and the icons return 200; an unknown path returns 404. Validation checks return typed JSON without upstream calls: empty coach input 400, a 501-character voice request 400, a PDF upload to transcribe 415.
- **English flow in headless Chrome (390×844 viewport, Chrome fake capture device playing a macOS `say` speech fixture — a synthetic microphone, not a physical phone):** MediaRecorder recorded WebM/Opus → `POST /api/transcribe` 200 with "Swiggy Pay 480 rupees K Order." The transcript was edited in place to "Swiggy 480" → `POST /api/coach` 200, Sarvam 105B, `usedFallback: false`, confidence 0.95, kind `want`, 60-second rule → `POST /api/voice` 200, `audio/wav`, latest model tier, route `latencyMs` 3,615, `warnings: []`; the audio control became enabled and was clicked (explicit "Speaking…" playback was confirmed on the local production build, and on production in the Hindi run below). "Start the 1-minute pause" locked "Pay anyway" with the countdown; after the real 60 seconds the button read "Pay anyway" and was enabled. "Skip & save ₹480" produced a paused receipt; the jar showed ₹480 / 1 paused / 1 skipped and still did after a reload.
- **Hindi flow:** switched to हिंदी and submitted "स्विगी पे 480 का ऑर्डर" → `POST /api/coach` 200, Devanagari coach line, `usedFallback: false`, 60-second rule. The first voice request stayed pending in headless Chrome, and the UI switched to its text-only fallback ("आवाज़ अभी नहीं आ रही…"). Resubmitting after Edit purchase → `/api/coach` 200 and `/api/voice` 200, latest tier, route `latencyMs` 3,323, `warnings: []`; clicking play showed "बोल रहे हैं…". A direct fetch of the earlier Hindi line from the same browser also returned 200 in 6.05 s (`latencyMs` 2,810). Starting and skipping produced the Hindi receipt; the jar showed ₹960 / 2 paused and still did after a reload.
- **Dictate format checks:** the WebM check used the real `audio/webm;codecs=opus` MediaRecorder output. A fragmented AAC `.m4a` file standing in for iOS Safari's `audio/mp4` output was POSTed to production `/api/transcribe` with type `audio/mp4` → 200 in 3.10 s ("Swiggy Pay ₹480 K ORDER."). A real iPhone recording was not made.
- **Missing amount:** `POST /api/coach` with `{"text":"Swiggy", …}` returned 422 `AMOUNT_MISSING` in 1.60 s and no guessed amount.
- **Secret scan:** the production HTML and its static JS/CSS assets, the local `.next/static` bundle, `public/`, the tracked worktree, and full git history were scanned for the non-public values in `.env.local` and the local preview notes (API key, TTS model ID, speaker IDs, preview docs URL). Zero hits. Error-code names such as `SARVAM_NOT_CONFIGURED` appear in client code; values do not.

**Additional browser checks (local production build on port 3100 and local dev server):**

- The same English and Hindi live flows passed against `pnpm start --port 3100`: English voice route `latencyMs` 2,302, Hindi voice 4,058, latest tier, `warnings: []`, jar ₹480 then ₹960 and persisted across reloads. The WebM Dictate call also passed there.
- Permission denied: Chrome without fake-UI permission showed "Mic permission is off. No problem — type it instead."; typed text stayed in the field.
- Manual stop, re-record, failed transcription, failed coach, failed voice: the mocked transcribe network failure showed the mic error and kept existing text; speaking again worked. A coach network failure showed "Try again", preserved the purchase text, and retry succeeded. A voice network failure showed the text-only note while the coach line and controls stayed usable.
- 25-second auto-stop: with `/api/transcribe` mocked, recording auto-stopped at the cap and returned the mocked transcript without a tap; no live credits were spent.
- Mocked 2-second pause: "Pay anyway" was disabled at 00:02, enabled at 00:00, opened the "Still want to?" sheet (no PSP handoff), and confirming produced a "PAID AFTER PAUSE" receipt; the jar stayed ₹0 / 1 paused / 0 skipped. "It was a need" before the timer cancelled the pause, showed "Okay, pay", and logged a paid receipt with 0 paused. These timer and sheet branches were exercised with a mocked shorter pause; the real production 60-second countdown was verified separately as described above.

**Not yet verified (human actions):** a physical phone over HTTPS with its real microphone (including iOS Safari MediaRecorder and audible playback), PWA "Add to Home Screen" install, post #2, the feedback form, the demo video, and final submission. Copy, fields, and a short phone test script are in `docs/M2_LAUNCH_PACK.md`.

**Leaderboard update submitted (26 December 2026, ~22:22 IST):** at the user's explicit request, the official **Update your project** form was submitted with name Dev Bulchandani, Discord `devbulchandani`, the public repo, the live link https://ek-pal.vercel.app, and Sarvam 105B + Bulbul + Dictate selected (team and demo video blank; the registered email is not repeated in the repo). The site returned HTTP 200 with *"We've got your update. Review takes about 3 hours, with no reviews from 12 AM to 8 AM IST. Once it's approved, your points will show on the leaderboard."* Approval and any stage change from Started to Building were still pending at submission time; do not assume the row changed until it is visible publicly.

**Voice quality observation:** the Hinglish test clip transcribed as "Swiggy Pay 480 rupees K Order." (amount and merchant intact, Hindi particles romanised differently). The transcript is editable before analysis. The varied generated coach lines are recorded in the launch pack for the product-feedback draft. Single-run measurements will vary; live calls remain manual/opt-in and never run in tests or the build.

## What's next (M3 and human steps)

The next build milestone is M3 (insights page, rules/settings, weekly voice recap, and additional languages only after each is verified end to end). Before that, a human should run the phone test script in `docs/M2_LAUNCH_PACK.md`, await approval of the live-link leaderboard update submitted on 26 December, and post #2. Track choice and final submission remain human decisions.

Built for the **Sarvam Year-End Hackathon**.
