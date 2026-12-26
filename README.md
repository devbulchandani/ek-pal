# Ek Pal (एक पल)

**UPI is instant. Take one pause.**

**Repo:** https://github.com/devbulchandani/ek-pal
**Live app:** https://ek-pal.vercel.app

Ek Pal is a mobile-first PWA that adds one calm, intentional pause before an impulsive UPI purchase. Say or type what you are about to buy. Ek Pal reads it, applies a simple pause rule, speaks a short coach line, and lets you decide: skip and mark the amount in a virtual jar, or pay anyway after the pause.

It is **not** a bank, wallet, or payment app. It has no UPI access, no real-money movement, no login, no database, and no analytics.

> The jar is a commitment ledger, not a bank balance. It records money you chose not to spend; you move the real money to savings yourself.

## What works

This repository contains M0–M3: the pause loop with optional voice capture, an insights page, rules & settings, a weekly voice recap, four languages, and a public HTTPS deployment.

- **One clear pause flow:** `capture → analyzing → coach → waiting → resolved`, all on the home screen.
- **Text always works:** the purchase input is always visible on the home screen. "Try an example" fills `Swiggy 480` or `Medicines 650`.
- **Optional voice capture:** record up to 25 seconds, upload in memory, and get cleaned text from Sarvam Dictate into the editable purchase field. Microphone denial, unsupported browsers, missing API configuration, silence, empty clips, and request errors all leave the text path usable and keep what you already typed.
- **Sarvam 105B reading:** `/api/coach` asks the model for a strict seven-key JSON shape, validates it with Zod, repairs once if the JSON is unusable, and otherwise falls back to a deterministic local reader. The rule engine in `lib/rules.ts` — never the model — owns the pause length.
- **Deterministic pause rules:** no pause for needs and wants under ₹100; 60 seconds for ₹100–₹999 wants/habits; 10 minutes for ₹1,000+ wants/habits; at least 10 minutes for food delivery between 21:00 and 02:00 local time. The longest matching pause wins, and "It was a need" cancels the pause before the timer starts.
- **Spoken coach, text first:** `/api/voice` calls Sarvam's latest TTS model configured only through a server env var, with a 90-second timeout. An optional stable fallback model can be configured. The coach note appears immediately; audio may arrive a few seconds later, and a failed or stalled voice request never blocks the pause controls.
- **Honest outcomes:** "Skip & save" persists a local record and fills the illustrated coin jar. "Pay anyway" is locked behind a live countdown and, once it ends, opens a reminder sheet that says Ek Pal will not pay or open a UPI app. Paying is logged without judgement.
- **Pause Receipt:** every resolved outcome gets a receipt with a tear edge and an outcome stamp.
- **Four languages:** English, Hindi, Marathi and Bengali UI copy, deterministic fallback reader, 105B coach lines in the selected language (Devanagari for Hindi and Marathi, Bengali script for Bengali), and server-configured per-language TTS voices. Native-script audio was verified live for each language (see [Verification status](#verification-status-27-december-2026-ist)); a native-speaker copy review is still recommended.
- **PWA basics:** web manifest, 192/512/maskable icons, apple-touch-icon, theme color, standalone display. There is no service worker or offline mode yet.
- **Local-first storage:** one versioned `localStorage` key, `ekpal.v1`, validated with Zod. Corrupt or unknown data falls back to a clean jar. "Reset jar" is a manual action with a confirmation; it clears records and receipts while keeping the current language and goal.
- **Insights (`/insights`):** saved total, goal progress bar, paused and skipped counts, skip rate, top trigger, and a last-7-days recap with **Play recap** that speaks the recap through `/api/voice`. The recap text shows immediately; one request is made per tap, and a failed or blocked voice request leaves the text usable.
- **Rules & settings (`/rules`):** the default rules in plain language, an editable whole-rupee savings goal (validated, stored as integer paise), a four-language picker, an AI-voice disclosure, and a reset control with confirmation.
- **Navigation:** fixed, thumb-sized bottom nav (Pause / Insights / Rules) and a header language pill that opens the language picker.
- **Public deployment:** https://ek-pal.vercel.app on Vercel (Next.js preset, Node.js 26.x functions in `iad1`). The production build registers `/api/voice` with a 120-second timeout and `/api/coach` and `/api/transcribe` with 60-second timeouts.

Not yet built: the Voice Lab, a service worker/offline mode, additional languages beyond these four, and production monitoring. A real physical-phone pass is still pending; see [Verification status](#verification-status-27-december-2026-ist) and `docs/M3_LAUNCH_PACK.md`.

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
| `SARVAM_TTS_SPEAKER` | optional English default voice | Speaker for the latest TTS model when the language is English and `SARVAM_TTS_SPEAKER_EN` is blank. It is **never** reused for another language. |
| `SARVAM_TTS_LANGUAGE` | optional TTS language | Defaults to `en-IN` for English requests only. Other UI languages use their native codes automatically: `hi-IN`, `mr-IN`, `bn-IN`. |
| `SARVAM_DICTATE_LANGUAGE` | optional Dictate language | Defaults to `en-IN` for English requests only; Hindi, Marathi and Bengali use `hi-IN`, `mr-IN`, `bn-IN`. |
| `SARVAM_TTS_TIMEOUT_MS` | optional voice timeout | Defaults to `90000`; clamped to 5,000–110,000 ms so primary-plus-fallback stays inside the route's 120-second limit. |
| `SARVAM_TTS_MAX_TEXT_CHARS` | optional voice text limit | Defaults to 500 and is hard-capped at 500. Longer requests return `422 TEXT_TOO_LONG` without calling upstream. |
| `SARVAM_TTS_FALLBACK_MODEL` | optional voice fallback | A stable TTS model to try once if the latest voice is rejected or times out. Leave blank to stay text-only on failure. |
| `SARVAM_TTS_SPEAKER_EN`, `SARVAM_TTS_SPEAKER_HI`, `SARVAM_TTS_SPEAKER_MR`, `SARVAM_TTS_SPEAKER_BN` | optional per-language voices | Verified speaker IDs for the latest model, one per UI language. Only English may fall back to `SARVAM_TTS_SPEAKER`; Hindi, Marathi and Bengali need their own speaker value or the request omits `speaker`. |
| `SARVAM_TTS_FALLBACK_SPEAKER_EN`, `SARVAM_TTS_FALLBACK_SPEAKER_HI`, `SARVAM_TTS_FALLBACK_SPEAKER_MR`, `SARVAM_TTS_FALLBACK_SPEAKER_BN` | optional | Speaker IDs for the stable fallback model, per language. |
| `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL` | public app metadata | Safe for the browser. Default to `Ek Pal` and `http://localhost:3000`; set the real HTTPS origin before deploying. |

Public wording for the voice model is always **“Sarvam's latest TTS model.”** Do not publish its identifier, version, preview link, or `.env.local` contents.

The preview model is in early access and may be slower than the stable model. The route gives it up to `SARVAM_TTS_TIMEOUT_MS` (default 90 seconds, capped at 110 seconds), keeps total primary-plus-fallback time inside the route's 120-second limit, and never blocks the coach text on audio. Each pause makes at most one latest-voice request and, when a fallback is configured and eligible, one fallback request.

### Live deployment (Vercel)

- **Live URL:** https://ek-pal.vercel.app (Vercel project `ek-pal`, Next.js preset, Node.js 26.x).
- **Production env:** every non-empty `SARVAM_*` value from the local `.env.local` is set in Vercel Production as a sensitive value, including the per-language speakers for English, Hindi, Marathi and Bengali, together with `NEXT_PUBLIC_APP_NAME=Ek Pal` and `NEXT_PUBLIC_APP_URL=https://ek-pal.vercel.app`. `SARVAM_TTS_FALLBACK_MODEL` is blank, so a failed latest-voice call returns a typed error and the UI stays text-only.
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

### Insights, recap and settings

- `/insights` shows the saved total, goal progress, paused count, skipped count, skip rate, top trigger and a seven-day recap from the same local ledger. The empty state shows the jar and a way back to the pause flow.
- The weekly recap covers records resolved in the last 7 days (`resolvedAt`, falling back to `createdAt`), deduplicated by id. Only finished skips add to the recap amount; the top trigger is the category with the most skipped paise in that window. The recap sentence is generated from translation templates so it stays in the selected language and under the 500-character TTS limit.
- **Play recap** makes one `/api/voice` request per tap and caches the clip for that recap text. If the browser blocks playback after the async fetch, the button stays ready with a “tap to play” hint; if voice fails, the recap text remains with a quiet note.
- `/rules` edits the savings goal as whole rupees (₹100–₹10,00,00,000, stored as integer paise), offers the four-language picker, explains the default rules, discloses that the voice is AI-generated, and can reset the local jar with confirmation. Reset clears records and receipts but keeps the current goal and language.

## API routes

All routes return typed JSON errors as `{ "error": { "code", "message", "retryable" } }`. Logs never include request bodies, audio, keys, or generated speech.

| Route | What it does | Key failure behaviour |
|---|---|---|
| `POST /api/coach` | Validates `{ text, language, localHour, goalPaise? }` for `en`, `hi`, `mr`, `bn`; extracts with Sarvam 105B or the local fallback; applies the rule engine and writes the rule/goal clause in the selected language. | Missing key or model/transport failure → labelled deterministic fallback. Missing amount → `422 AMOUNT_MISSING`. |
| `POST /api/transcribe` | Validates a multipart clip (allowed audio MIME types, max 10 MB) and language; forwards in memory to Dictate (`/v2/dictate`, clip mode, `mode=codemix`, small merchant vocabulary) with `en-IN`, `hi-IN`, `mr-IN` or `bn-IN`. | Missing key → `503 SARVAM_NOT_CONFIGURED` before reading the upload. Empty speech → `422 NO_SPEECH`. Unsupported type → `415 UNSUPPORTED_AUDIO`. |
| `POST /api/voice` | Validates `{ text, language }` against the env text limit (default 500, hard cap 500); calls `/text-to-speech` with `SARVAM_TTS_MODEL`, the language's own `language_code` and `SARVAM_TTS_SPEAKER_<LANG>` (English may use `SARVAM_TTS_SPEAKER`), and `SARVAM_TTS_TIMEOUT_MS`. Returns `{ audioBase64, mimeType, warnings, requestId, latencyMs, modelTier }`. | Missing key or model → `503`. Text over limit → `422 TEXT_TOO_LONG`. After one optional stable fallback, failures return typed errors so the UI stays text-only. |

Server code lives in `lib/sarvam/` (`chat.ts`, `dictate.ts`, `tts.ts`) with endpoint formats based on the current [Sarvam docs](https://docs.sarvam.ai).

## Project map

```text
app/
  page.tsx                 home + pause flow
  insights/page.tsx        saved total, stats, weekly voice recap
  rules/page.tsx           default rules, goal, language, reset
  layout.tsx               fonts, metadata, viewport
  globals.css              ledger-paper design system + motion
  manifest.ts              PWA manifest
  api/coach/route.ts
  api/transcribe/route.ts
  api/voice/route.ts
components/
  pause-app.tsx            client state machine, audio + recorder lifecycle
  app-nav.tsx              fixed Pause / Insights / Rules bottom navigation
  site-header.tsx          brand, language shortcut
  site-footer.tsx          shared footer disclaimer + optional action
  capture-card.tsx         text, voice, examples, error states
  coach-card.tsx           coach + countdown ring + locked pay-anyway
  pause-receipt.tsx        tear-edge receipt
  pay-sheet.tsx            "Still want to?" confirmation
  savings-jar.tsx          illustrated SVG jar with coin animation
  insights-view.tsx        ledger stats + recap audio lifecycle
  rules-view.tsx           goal form, language picker, reset
  ek-pal-logo.tsx
lib/
  types.ts                 Zod schemas + shared types
  rules.ts                 deterministic rule engine
  ledger.ts                pure integer ledger summary
  insights.ts              last-7-days roll-up + recap sentence
  settings.ts              whole-rupee goal input parsing
  coach.ts                 fallback extraction + prompt-independent coach line
  coach-service.ts         model → rule orchestration
  client-api.ts            browser fetch helpers
  storage.ts               versioned localStorage
  ledger-store.ts          useSyncExternalStore wrapper
  i18n.ts                  English, Hindi, Marathi, Bengali copy + formatting
  errors.ts, http.ts       typed errors + route helpers
  sarvam/                  server-only Sarvam clients
tests/                     8 Vitest files, 133 tests, no live calls
scripts/smoke-sarvam.mjs   manual live smoke, not used by tests or build
docs/LAUNCH_DAY1.md        human checklist + first update/post drafts
docs/M2_LAUNCH_PACK.md     M2 status, remaining human steps, post #2 copy
docs/M3_LAUNCH_PACK.md     M3 status, remaining human steps, post #3 copy
```

## Privacy and limits

- No auth, database, cloud sync, analytics, cookies, SMS access, UPI/PSP access, real payments, or stored bank credentials.
- The audio clip is held in memory and forwarded once to Dictate; it is not written to disk, logged, or persisted by this app. In live smoke mode only, the script writes its own synthetic TTS sample to `/tmp` so a human can listen to it.
- The text you submit is sent to Sarvam for analysis, and the final coach line is sent for TTS when voice is configured. Nothing else leaves the browser.
- The jar only records choices on this device. Clearing browser storage removes everything, including the saved language and goal; pressing "Reset jar" clears records and receipts but keeps the current goal and language. The weekly recap is generated on-device from local records. This is a prototype for the Sarvam Year-End Hackathon, not financial advice.
- No dark patterns: no shame copy, no fake counts, no invented amounts, no fake product calls. If a live Sarvam call has not succeeded yet, the UI says the local fallback or text-only state is in use.

## Verification status (27 December 2026, IST)

**Automated checks.** `pnpm lint`, `pnpm typecheck`, `pnpm test` (8 files, 133 tests; all upstream calls mocked), and `pnpm build` pass. M3 added tests for 7-day recap windows, goal input parsing, per-language voice env precedence, native-script Marathi/Bengali coach lines, and Dictate/TTS language codes. No test or build step makes a live Sarvam call.

**M3 live production — https://ek-pal.vercel.app (deployed 27 December 2026, just after midnight IST):**

- Routes: `GET /`, `/insights`, `/rules`, `/manifest.webmanifest` return 200 over HTTPS; the deployment manifest registers `/api/voice` at 120 s and `/api/coach` + `/api/transcribe` at 60 s (Node.js 26.x, `iad1`).
- **Marathi flow (headless Chrome, 390×844; language picked on `/rules`, then example `Swiggy ₹480`):** it was ~00:30 IST, so the rule engine chose `late_night_food` (10 minutes) — correct. `POST /api/coach` 200, `usedFallback: false`, language `mr`, confidence 0.95, Devanagari line; `POST /api/voice` 200, `audio/wav`, latest tier, `latencyMs` 3,744, `warnings: []`; clicking play showed “बोलत आहे…”. Start pause showed the 09:59 countdown and kept the payment button disabled; Skip produced the Marathi receipt and the jar showed ₹480 (10% of the ₹5,000 default goal), persisted after reload.
- **Bengali flow:** picked বাংলা on `/rules`, returned home and submitted `Swiggy 480`. `POST /api/coach` 200, `usedFallback: false`, language `bn`, kind `habit`, `late_night_food` 10-minute rule, confidence 0.95, Bengali coach line; `POST /api/voice` 200, latest tier, `latencyMs` 3,556, `warnings: []`; play showed “বলছি…”. Start pause locked payment (09:59); Skip produced the Bengali receipt; the jar showed ₹960 (19%), with records stored as `mr` and `bn`, persisted after reload.
- **Insights and weekly recap (Bengali):** `/insights` showed saved total ₹960, 2 paused, 2 skipped, 100% skip rate, top trigger “ফুড ডেলিভারি”, and the recap “গত 7 দিন: 2 বার থেমেছেন, 2 বার ছেড়েছেন, জারে ₹960 লেখা আছে। সবচেয়ে বেশি ছাড়া: ফুড ডেলিভারি।”. **Play recap** made one `/api/voice` request: 200, `audio/wav`, latest tier, `warnings: []`, `latencyMs` 2,738, and playback showed “বলছি…”.
- **Local production build (`pnpm start --port 3100`) in headless Chrome:** the language picker en → mr → bn updated every screen, the document language and stored state; 390 px and 320 px viewports had zero horizontal overflow on `/`, `/insights` and `/rules` (Marathi and Bengali included); goal validation rejected `50` with the translated message and saved `7500` as `goalPaise: 750000`; reset cleared records while keeping goal ₹7,500 and language `mr`; the empty insights state rendered; a seeded ledger showed the expected totals (₹2,580 saved, 4 paused, 3 skipped, 75% skip rate, top trigger, recap) in Bengali and Marathi; recap voice success, failure note and retry were verified with a mocked `/api/voice` only. Axe reported 0 violations on `/`, `/rules` and `/insights` (one manual color-contrast review remains, as before).
- **Secret scan:** production HTML and static JS/CSS for `/`, `/insights` and `/rules` (12 assets, all 200), the local `.next/static` bundle, `public/`, the tracked worktree, and the git tree were scanned for 10 non-public values from `.env.local` and the local preview notes (API key, TTS model ID, English/Hindi/Marathi/Bengali speaker IDs, preview docs URL). Zero hits; only the public `https://docs.sarvam.ai` link matched a preview-note URL pattern in tracked docs/tests.
- **Live call budget:** 5 live Sarvam API requests were used for M3 verification (Marathi coach + voice, Bengali coach + voice, Bengali recap voice), in addition to the 18 M2 requests on 26 December.

**Still not verified (human actions):** a physical phone over HTTPS with its real microphone, audible output on a phone, iOS Safari MediaRecorder, PWA "Add to Home Screen" install, and a native-speaker review of the Marathi/Bengali copy and voices. Copy, fields, and short phone test scripts are in `docs/M2_LAUNCH_PACK.md` and `docs/M3_LAUNCH_PACK.md`.

**M2 verification (26 December 2026, IST — retained):** production English and Hindi live loops; WebM/Opus MediaRecorder and iOS-style fragmented AAC `.m4a` through `/api/transcribe`; missing amount → 422; real 60-second countdown lock/unlock and jar persistence; permission denied, manual stop, 25-second auto-stop, failure/retry and mocked pay-anyway sheet checks; secret scans clean. Details and exact numbers remain in git history and `docs/M2_LAUNCH_PACK.md`.

**Leaderboard:** a live-link update was submitted 26 December at ~22:22 IST (review takes about 3 hours; no reviews 12 AM–8 AM IST); approval and any `Building` stage change were not confirmed at this handoff. A follow-up M3 update can mention the live app, four working languages and insights/rules; draft copy is in `docs/M3_LAUNCH_PACK.md`.

## What's next (M4 and human steps)

The next build milestone is M4: the `/lab` preview-voice test harness, `docs/MODEL_FEEDBACK_DRAFT.md`, a 60–90 s demo video, and final README/submission evidence. Human steps before or alongside: run the phone script on a real device (now also checking `/insights`, `/rules`, and the Marathi/Bengali flows), await approval of the submitted leaderboard update, publish post #2/#3 and submit the post link, submit product feedback through Tally, record the demo, choose the track, and submit the final entry. Track choice and final submission remain human decisions.

Built for the **Sarvam Year-End Hackathon**.
