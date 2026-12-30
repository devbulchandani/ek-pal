# Ek Pal (एक पल)

**UPI is instant. Take one pause.**

**Repo:** https://github.com/devbulchandani/ek-pal
**Live app:** https://ek-pal.vercel.app

Ek Pal is a mobile-first PWA that adds one calm, intentional pause before an impulsive UPI purchase. Say or type what you are about to buy. Ek Pal reads it, applies a simple pause rule, speaks a short coach line, and lets you decide: skip and mark the amount in a virtual jar, or pay anyway after the pause.

It is **not** a bank, wallet, or payment app. It has no UPI access, no real-money movement, no login, no database, and no analytics.

> The jar is a commitment ledger, not a bank balance. It records money you chose not to spend; you move the real money to savings yourself.

## Screenshots

390×844 mobile captures from the live production app. The ledger, jar and habit-memory values shown are seeded demo data, not a real user's spending. In the v2 coach capture, the coach/voice responses were mocked in the browser so no live Sarvam call was made; the deployed UI and suggestion engine are real.

| Home | Insights | Rules & settings |
|---|---|---|
| ![Home](docs/screenshots/home.png) | ![Insights](docs/screenshots/insights.png) | ![Rules and settings](docs/screenshots/rules.png) |
| **Voice Lab** | **Voice Lab result** | **Marathi home** |
| ![Voice Lab](docs/screenshots/lab.png) | ![Voice Lab case result](docs/screenshots/lab-case.png) | ![Marathi home](docs/screenshots/marathi-home.png) |
| **Habits & memory (v2)** | **Other options in coach (v2)** | **Savings suggestions setting (v2)** |
| ![Habits & memory](docs/screenshots/habit-memory.png) | ![Other options in the coach flow](docs/screenshots/coach-options.png) | ![Savings suggestions setting](docs/screenshots/suggestions-settings.png) |

## What works

This repository contains M0–M4: the pause loop with optional voice capture, an insights page, rules & settings, a weekly voice recap, four languages, a Voice Lab for beta evidence, and a public HTTPS deployment — plus the first **v2 slices**: local habit memory, “What Ek Pal remembers” and proactive “Other options” in the PWA, and a compiled native **Android companion overlay prototype** under `android/` (not yet device-tested). See [Verification status](#verification-status-27-december-2026-ist) for what is verified and what still needs a device pass.

**Final engineering status (30 December 2026, ~19:05 IST):** implementation, tests and live deployment are complete. The latest code is live at **https://ek-pal.vercel.app** from `d0552fc`, with docs through the final docs commit. `pnpm lint`, `pnpm typecheck`, `pnpm test` (**13 files, 184 mocked tests**) and `pnpm build` pass; the final production browser QA (English, Hindi, Marathi, Bengali; 390 px and 320 px; mocked coach/voice; **0 live Sarvam calls**) found no overflow and **0 axe violations** (one manual color-contrast review remains). The published hackathon deadline (12:00 AM IST 30 December 2026) has passed; human-only items — real-phone pass, Android device test, demo video, Tally feedback and final entry — are still pending and are **not** claimed as done. The agent has not submitted anything to the hackathon or posted on any account.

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
- **Local-first storage:** versioned `localStorage` keys validated with Zod — `ekpal.v1` for the ledger, goal and language, `ekpal.memory.v1` for explicit habit check-ins/notes, `ekpal.prefs.v1` for suggestion controls, and `ekpal.lab.v1` for Voice Lab results. Corrupt or unknown data falls back to clean defaults. "Reset jar" is a manual action with a confirmation; it clears records and receipts while keeping the current language and goal.
- **Insights (`/insights`):** saved total, goal progress bar, paused and skipped counts, skip rate, top trigger, and a last-7-days recap with **Play recap** that speaks the recap through `/api/voice`. The recap text shows immediately; one request is made per tap, and a failed or blocked voice request leaves the text usable.
- **Rules & settings (`/rules`):** the default rules in plain language, an editable whole-rupee savings goal (validated, stored as integer paise), a four-language picker, an AI-voice disclosure, a **Savings suggestions** control (snooze 4 hours, switch off, resume), and a reset control with confirmation.
- **Navigation:** fixed, thumb-sized bottom nav (Pause / Insights / Rules) and a header language pill that opens the language picker.
- **Voice Lab (`/lab`):** a publicly reachable beta-evidence harness linked only from the footer, not the primary nav. It holds 13 fixed cases: 12 live lines covering amount/number pronunciation, Indian brand names, native-script Hindi, Hinglish UI mapped to Hindi audio, one emotion tag, one sound tag, a two-sentence emotional line, the exact 500-character boundary, plus Marathi and Bengali lines; the 13th case checks that a 501-character request is rejected locally without a live call. Each live Run sends one line through `/api/voice` and shows status, HTTP code, latency, request ID, upstream warnings, voice tier and a playable WAV. Results, a 1–5 listening rating and notes stay in `localStorage` (`ekpal.lab.v1`); the export buttons produce a public-safe Markdown feedback draft, a JSON export, or copy the draft. Audio bytes, voice IDs and the model identifier are never exported.
- **Habit memory (v2, local):** one-tap check-ins on `/insights` — *Bought vegetables/groceries*, *Cooked at home*, *Ordered out*, *Skipped delivery* — plus free-text notes, stored only in `ekpal.memory.v1`. A “What Ek Pal remembers” list shows the latest check-ins with per-item Forget and Forget all. Raw check-ins are pruned after 90 days (max 200). Pause history is separate: Reset jar clears the ledger; forgetting memory leaves the jar and suggestion controls alone.
- **Habits & proactive options (v2, on-device):** a pure TypeScript engine (`lib/habits.ts`) derives optional-spend totals, top category/merchant, same-day repeats and goal impact from the local ledger. `/insights` shows a calm **Habits & memory** summary and contextual tips. During the coach stage for a want/habit, an **Other options** panel shows up to three evidence-based cards — e.g. “That's pause #3 at Swiggy today”, “You noted groceries at home today” with a quick vegetable khichdi/roti idea, or the goal share — plus quick memory chips so context logged in the moment immediately unlocks a suggestion. The panel and `/rules` offer **Snooze 4 hours** and **Turn off suggestions** (stored in `ekpal.prefs.v1`, separate from memory/jar). While snoozed or off, suggestion cards/tips are hidden and the normal pause flow, check-ins and memory continue to work; the user can resume from `/rules`. Needs never get nudges; nothing is blocked; the facts/estimates are computed deterministically in code and no memory leaves the device. There is no server call for habits or suggestions.
- **Android companion overlay (V2.3 prototype, source in [`android/`](android/README.md)):** a small native Kotlin app, **Ek Pal Companion 0.1.0**, that asks for the user-granted *Draw over other apps* permission, shows a draggable branded bubble above other apps, and — only when tapped — opens a compact overlay WebView of the live PWA. It is text-first (microphone requests are denied in the overlay), has an ongoing silent status notification with a Stop action, and never uses Accessibility/NotificationListener services, screen reading, auto-taps or payment integrations. **The debug APK builds and its 8 pure-JVM policy tests pass; it has not been installed or tested on a phone/emulator** (neither was available). Sideload/debug only, not Play-ready. See [`android/README.md`](android/README.md) for build commands, permissions, privacy limits and the pending real-device acceptance checklist.
- **Public deployment:** https://ek-pal.vercel.app on Vercel (Next.js preset, Node.js 26.x functions in `iad1`). The production build registers `/api/voice` with a 120-second timeout and `/api/coach` and `/api/transcribe` with 60-second timeouts.

Not yet built: a service worker/offline mode, additional languages beyond these four, production monitoring, and optional model-written suggestion phrasing (suggestions are deterministic templates). The Android companion is compiled and policy-tested but **not yet verified on a real phone/emulator**; the v2 PWA is **live on production** as of 28 December 2026 (deployed and smoke-checked with mocked coach/voice). A real physical-phone pass and a human listening rating of the Voice Lab clips are still pending; see [Verification status](#verification-status-27-december-2026-ist), `docs/M3_LAUNCH_PACK.md`, and `docs/M4_LAUNCH_PACK.md`.

## Run locally

Requirements: Node.js 22.12+ (or 24/26) and pnpm 9+.

```bash
pnpm install
cp .env.example .env.local
# edit .env.local (see below), then:
pnpm dev
```

Open **http://localhost:3000**.

The main pause flow is at `/`; `/insights` and `/rules` are in the bottom nav. The Voice Lab is at `/lab` and is linked from the footer.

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

Automated tests cover the rule thresholds and late-night boundaries, integer-paise ledger math, deterministic fallback extraction and coach-line composition, storage validation, env-driven voice configuration, the Voice Lab case plan and export builders, and all three API route handlers with mocked upstream `fetch` responses. No test spends credits.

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

## Architecture and Sarvam products

```text
Browser (Next.js App Router · React · Tailwind · localStorage)
 ├─ optional mic clip ─► POST /api/transcribe ─► Sarvam Dictate ─► editable transcript
 ├─ typed / transcript text ─► POST /api/coach ─► Sarvam 105B ─► Zod extraction
 │                                                  └─ deterministic rules (lib/rules.ts) → pause length
 ├─ coach line / weekly recap / Voice Lab text ─► POST /api/voice ─► Sarvam's latest TTS model
 │                                                  └─ optional one fallback; returns WAV + warnings + requestId
 ├─ ekpal.v1 ledger + ekpal.memory.v1 check-ins ─► lib/habits.ts (pure) ─► Habits & memory + Other options
 │                  └─ ekpal.prefs.v1 controls ─► snooze 4 h / on-off gates those tips
 └─ home jar · /insights · /rules                           ekpal.lab.v1 ─► /lab results, ratings, export
```

- **Sarvam products in the product loop:** Sarvam 105B for reading the purchase, Sarvam Dictate for speech-to-text, and **Sarvam's latest TTS model** for spoken coach lines, the weekly recap and the Voice Lab. The preview voice is configured only on the server through environment variables; the text path stays usable if voice fails.
- **Deterministic core:** rules, integer-paise ledger math, goal parsing, recap summaries, habit patterns, savings options and all request/response validation are plain TypeScript and Zod in `lib/`, so the model never sets a pause length, invents memory or moves money.
- **Persistence:** `localStorage` only — `ekpal.v1` for the ledger, goal and language, `ekpal.lab.v1` for Voice Lab results/ratings, `ekpal.memory.v1` for explicit habit check-ins/notes, and `ekpal.prefs.v1` for suggestion on/off and snooze controls. No accounts, server database, cookies or analytics.
- **Hosting:** Vercel (Next.js preset, Node.js 26.x functions in `iad1`); `/api/voice` has a 120 s timeout and `/api/coach` and `/api/transcribe` have 60 s timeouts. Deployments are run manually with `vercel --prod` because the Vercel project is not Git-connected.

## API routes

All routes return typed JSON errors as `{ "error": { "code", "message", "retryable" } }`. Logs never include request bodies, audio, keys, or generated speech.

| Route | What it does | Key failure behaviour |
|---|---|---|
| `POST /api/coach` | Validates `{ text, language, localHour, goalPaise? }` for `en`, `hi`, `mr`, `bn`; extracts with Sarvam 105B or the local fallback; applies the rule engine and writes the rule/goal clause in the selected language. | Missing key or model/transport failure → labelled deterministic fallback. Missing amount → `422 AMOUNT_MISSING`. |
| `POST /api/transcribe` | Validates a multipart clip (allowed audio MIME types, max 10 MB) and language; forwards in memory to Dictate (`/v2/dictate`, clip mode, `mode=codemix`, small merchant vocabulary) with `en-IN`, `hi-IN`, `mr-IN` or `bn-IN`. | Missing key → `503 SARVAM_NOT_CONFIGURED` before reading the upload. Empty speech → `422 NO_SPEECH`. Unsupported type → `415 UNSUPPORTED_AUDIO`. |
| `POST /api/voice` | Validates `{ text, language }` against the env text limit (default 500, hard cap 500); calls `/text-to-speech` with `SARVAM_TTS_MODEL`, the language's own `language_code` and `SARVAM_TTS_SPEAKER_<LANG>` (English may use `SARVAM_TTS_SPEAKER`), and `SARVAM_TTS_TIMEOUT_MS`. Returns `{ audioBase64, mimeType, warnings, requestId, latencyMs, modelTier }`, passing through any upstream `warnings`. | Missing key or model → `503`. Text over 500 characters → `400 INVALID_INPUT` from request validation before any upstream call; if `SARVAM_TTS_MAX_TEXT_CHARS` is configured lower than 500, longer text → `422 TEXT_TOO_LONG`. After one optional stable fallback, failures return typed errors so the UI stays text-only. |

Server code lives in `lib/sarvam/` (`chat.ts`, `dictate.ts`, `tts.ts`) with endpoint formats based on the current [Sarvam docs](https://docs.sarvam.ai).

The Voice Lab uses this same `/api/voice` route; it has no separate server endpoint and never runs on page load, render or a timer. Only an explicit Run or Run untested tap sends a request.

## Project map

```text
app/
  page.tsx                 home + pause flow
  insights/page.tsx        saved total, stats, weekly voice recap
  rules/page.tsx           default rules, goal, language, reset
  lab/page.tsx             beta Voice Lab evidence harness (/lab)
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
  lab-view.tsx             Voice Lab cases, results, ratings, export UI
  habit-memory-section.tsx Habits & memory on Insights (check-ins, list, tips)
  memory-checkin.tsx       Quick check-in chips shared by Insights and coach
android/                   Native Kotlin companion prototype (V2.3): MainActivity,
                           foreground overlay service, bubble/panel views, policy tests
  ek-pal-logo.tsx
lib/
  types.ts                 Zod schemas + shared types
  rules.ts                 deterministic rule engine
  ledger.ts                pure integer ledger summary
  insights.ts              last-7-days roll-up + recap sentence
  settings.ts              whole-rupee goal input parsing
  lab-cases.ts             13 fixed Voice Lab cases (12 live + 1 validation)
  lab.ts                   Lab schema, storage, summary and export builders
  lab-store.ts             useSyncExternalStore wrapper for ekpal.lab.v1
  memory.ts                Explicit memory events, schema, retention, persistence
  memory-store.ts          useSyncExternalStore wrapper for ekpal.memory.v1
  habits.ts                Pure optional-spend roll-up + purchase suggestions
  suggestion-prefs.ts      Suggestion on/off + 4-hour snooze prefs, schema, pure helpers
  suggestion-prefs-store.ts useSyncExternalStore wrapper for ekpal.prefs.v1
  coach.ts                 fallback extraction + prompt-independent coach line
  coach-service.ts         model → rule orchestration
  client-api.ts            browser fetch helpers
  storage.ts               versioned localStorage
  ledger-store.ts          useSyncExternalStore wrapper
  i18n.ts                  English, Hindi, Marathi, Bengali copy + formatting
  errors.ts, http.ts       typed errors + route helpers
  sarvam/                  server-only Sarvam clients
tests/                     13 Vitest files, 184 tests, no live calls; android/ has 8 JVM policy tests
scripts/smoke-sarvam.mjs   manual live smoke, not used by tests or build
docs/LAUNCH_DAY1.md        human checklist + first update/post drafts
docs/M2_LAUNCH_PACK.md     M2 status, remaining human steps, post #2 copy
docs/M3_LAUNCH_PACK.md     M3 status, remaining human steps, post #3 copy
docs/M4_LAUNCH_PACK.md     M4 status, live Voice Lab evidence, post #4 copy
docs/MODEL_FEEDBACK_DRAFT.md  human-submission feedback draft (not submitted)
docs/DEMO_SCRIPT.md        shot-by-shot 60–90 s demo and raw-clip script
docs/FINAL_SUBMISSION_DRAFT.md  final-submission copy and checklist (draft)
docs/screenshots/          README mobile captures (390×844)
docs/evidence/             public-safe Voice Lab run JSON
```

## Privacy and limits

- No auth, database, cloud sync, analytics, cookies, SMS access, UPI/PSP access, real payments, or stored bank credentials.
- The audio clip is held in memory and forwarded once to Dictate; it is not written to disk, logged, or persisted by this app. In live smoke mode only, the script writes its own synthetic TTS sample to `/tmp` so a human can listen to it.
- The text you submit is sent to Sarvam for analysis, and the final coach line is sent for TTS when voice is configured. Nothing else leaves the browser.
- The jar only records choices on this device. Clearing browser storage removes everything, including the saved language and goal; pressing "Reset jar" clears records and receipts but keeps the current goal and language. The weekly recap is generated on-device from local records. This is a prototype for the Sarvam Year-End Hackathon, not financial advice.
- The Voice Lab (`/lab`) keeps its run metadata, ratings and notes only in this browser under `ekpal.lab.v1`. It sends a fixed line to `/api/voice` only when you tap Run; audio is kept in memory for the tab and is not saved to the exported files. Markdown and JSON exports include case text, status, HTTP code, latency, request ID, warnings, rating and notes, but never audio bytes, voice IDs or the model identifier. "Clear lab" removes that local data.
- **Habit memory** lives only in this browser under `ekpal.memory.v1`: explicit check-ins and notes you enter, not bank/SMS/notification data. The habit engine reads your local ledger and memory on-device; this build sends neither to a model or server for suggestions. Each memory item can be forgotten individually or all at once, and “forget all memory” leaves the jar/ledger and `ekpal.prefs.v1` untouched; Reset jar leaves memory and suggestion controls untouched. Suggestion controls (`ekpal.prefs.v1`) are just an on/off flag and an optional snooze timestamp. Raw memory events are kept for at most 90 days (max 200). Savings figures are estimates from your own logs, not financial advice.
- No dark patterns: no shame copy, no fake counts, no invented amounts, no fake product calls. If a live Sarvam call has not succeeded yet, the UI says the local fallback or text-only state is in use.

## Verification status (27 December 2026, IST)

**Final QA (30 December 2026, ~19:00–19:05 IST):** `pnpm lint`, `pnpm typecheck`, `pnpm test` (**13 files, 184 tests**) and `pnpm build` pass. In fresh headless Chrome on the live production app, with browser-mocked `/api/coach` and `/api/voice` (no live Sarvam calls): seeding two same-day Swiggy pauses and a groceries check-in produced the three **Other options** cards plus **Snooze 4 hours / Turn off suggestions** in English; the same coach state was checked in Hindi, Marathi and Bengali, each showing 3 cards, 4 memory chips and localized dismiss controls. Every state had 0 horizontal overflow at 390 px and 320 px and axe **0 violations** (one manual color-contrast review remains). `/insights` and `/rules` were also checked in all four languages at both widths: localized **Habits & memory** / **Savings suggestions** rendered, 0 overflow, axe 0 violations. The deployed code was not changed after this check; no live Sarvam requests were made. This closes the engineering QA; real-device, native-speaker and human submission checks remain below.

**Automated checks.** `pnpm lint`, `pnpm typecheck`, `pnpm test` (13 files, 184 tests; all upstream calls mocked), and `pnpm build` pass. The v2 habit-memory work added 20 tests for memory validation/retention/persistence, local-day boundaries, optional-spend and repeat-merchant roll-ups, purchase-suggestion ordering/caps, need suppression, groceries-only-for-food and the goal-share threshold; the snooze/off controls added 6 tests for qualification, defaults, persistence, active/expired snooze, re-enable/resume and time formatting. The M4 Voice Lab and M3 tests remain. No test or build step makes a live Sarvam call.

**V2.1/V2.2 local verification (27 December 2026, ~15:40 IST — now live on production; see the deploy check below):**

- **Build and tests:** the 20 new tests plus the existing 158 pass (`12 files, 178 tests`); lint, typecheck and production build pass. No live Sarvam call is made by tests, build or the habit engine.
- **Local production build (`pnpm start --port 3100`, headless Chrome 390×844) with a seeded sample ledger** (two same-day Swiggy pauses: one skipped, one paid; one Myntra skip yesterday) and mocked `/api/coach` + `/api/voice`: `/insights → Habits & memory` showed **₹2,160 considered, ₹1,680 kept, ₹480 paid**, “Optional pauses: 3”, “Biggest trigger: Shopping (1×)”, the same-day Swiggy repeat line and the saved line. Tapping **Bought vegetables/groceries** wrote `ekpal.memory.v1`, disabled/pressed the chip, showed “Noted for today.” and immediately surfaced the groceries meal-idea card. Adding a note (“paneer at home”) listed it in **What Ek Pal remembers**; **Forget** removed only that item; **Forget all memory** cleared `ekpal.memory.v1` while the three ledger records stayed untouched; the jar stayed ₹1,680.
- **Coach options (mocked coach/voice only):** submitting `Swiggy 480` showed **Other options** with “That's pause #3 at Swiggy today.”, “Optional spends logged today: 1.” and “You noted groceries at home today.” plus the khichdi/roti alternative. The groceries chip was pressed/disabled from the persisted memory; tapping **Cooked at home** added `home_cooked` to memory, marked the chip, and changed the hint to “Noted for today.” A mocked **need** reading (`Medicines 650`) showed no Other options panel and the regular “Okay, pay” action. The mock requests stayed local: one `/api/coach` + one `/api/voice` per analysis, no live calls.
- **Layout/accessibility:** `/insights` (with the new section) had no horizontal overflow at 390 px or 320 px in English, Hindi, Marathi and Bengali; the Marathi coach options panel also fit at 320 px. Axe reported 0 violations on `/insights` (English and Bengali states) and on the coach options state (one manual color-contrast review remains). The new copy has 39 keys in each of the four language dictionaries (222 keys each; typecheck enforces parity).
- **Deployment status at the time of the local checks:** this v2 build was committed and pushed to `main` (`5d8be89`, plus docs), while the Vercel CLI login had expired at 01:03 IST on 27 December and rejected a deploy attempt at ~15:50 IST. **Production then still served the M4 build; the refreshed login and successful deploy on 28 December are recorded below.** No live Sarvam calls were used for the v2 local checks.

**V2 production deploy and smoke check (28 December 2026, ~12:57–13:05 IST):**

- **Deploy:** after the human re-authenticated, the Vercel CLI session was valid again (`whoami` → `devbulchandani`). `vercel deploy --prod --yes` built the project in 25 s and finished with `Aliased https://ek-pal.vercel.app` and `✓ Ready in 52s`; `/`, `/insights`, `/rules`, `/lab` and `/manifest.webmanifest` each returned HTTP 200. The deployed commit is `30f3b0e` (includes PWA code `5d8be89`, Android source and docs).
- **Memory on production:** opening `https://ek-pal.vercel.app/insights` in a fresh headless Chrome at 390×844 showed **Habits & memory** with the four check-in chips and “Nothing remembered yet.” Tapping **Bought vegetables/groceries** created `ekpal.memory.v1` on the production origin, marked/pressed the chip, showed “Noted for today.” and immediately displayed the khichdi/roti idea. Adding the note **paneer at home** saved it and listed both items in **What Ek Pal remembers**. Axe reported **0 violations** on the production `/insights` page (one manual color-contrast review remains).
- **Coach options on production:** with two seeded same-day Swiggy pauses (one skipped, one paid) and groceries + note in memory, and with `/api/coach` and `/api/voice` **mocked at the browser network layer**, submitting `Swiggy 480` showed **Other options** on the deployed site: “That's pause #3 at Swiggy today.”, “Optional spends logged today: 1.”, “You noted groceries at home today.” plus the meal idea. The groceries chip was pressed/disabled; tapping **Cooked at home** added `home_cooked` to `ekpal.memory.v1`, marked that chip and changed the hint to “Noted for today.” There was no horizontal overflow at 390 px or 320 px; axe reported **0 violations** in the coach state; the request log showed only the mocked `/api/coach` and `/api/voice` calls.
- **Live-call budget:** **no live Sarvam requests were made** for the deploy or v2 smoke checks; all production coach/voice responses were browser-mocked. Production browser tests used temporary headless profiles only, so no real visitor's browser storage was touched. Real-phone audio/layout and Android overlay runtime remain human checks.

**V2.2 snooze/off controls — local and production verification (28 December 2026, ~13:10–13:26 IST):**

- **Build/tests:** `pnpm lint`, `pnpm typecheck`, `pnpm test` (**13 files, 184 tests**) and `pnpm build` pass. The new store/schema/helpers live in `lib/suggestion-prefs.ts` + `lib/suggestion-prefs-store.ts`; preferences are stored under `ekpal.prefs.v1` and are separate from `ekpal.v1` and `ekpal.memory.v1`.
- **Local production build with mocked coach/voice:** `/rules` showed the **Savings suggestions** card. **Snooze 4 hours** wrote `enabled:true, snoozedUntil:+4h` and status “Suggestions are snoozed until 5:07 pm.”; `/insights` hid the “Other options” tips while keeping the week summary, check-ins and memory list, and the coach flow showed no Other options panel but still offered **Start the 1-minute pause** and **Skip**. **Show now** cleared the snooze, restored the status “Suggestions are on.” and brought the Insights tips back. **Turn off suggestions** set `enabled:false`; after reload `/insights` tips and the coach panel stayed hidden while the pause/skip controls remained; **Turn on suggestions** restored them. In the coach panel, **Snooze 4 hours** and **Turn off suggestions** both worked as shortcuts and hid only the suggestions panel; a mocked coach request still completed. `/rules` had 0 horizontal overflow at 320 px, axe 0 violations; the coach options state also had 0 horizontal overflow at 320 px and axe 0 violations. Hindi/Marathi/Bengali `/rules` at 320 px rendered localized cards with 0 horizontal overflow.
- **Production deploy:** `vercel deploy --prod --yes` built in 13 s and finished with `Aliased https://ek-pal.vercel.app`, `✓ Ready in 26s` (deployment `https://ek-nkd866z73-devs-projects-2d9ee08c.vercel.app`); the deployed source is commit `d0552fc`. On production `/rules`, the Savings suggestions card rendered and axe reported 0 violations. Tapping **Snooze 4 hours** stored `snoozedUntil` (+4 h) in `ekpal.prefs.v1` and showed “Suggestions are snoozed until 5:11 pm.”; `/insights` hid the tips while keeping the check-in/week area; **Show now** restored “Suggestions are on.” back on `/rules`. With a seeded browser ledger and two seeded Swiggy pauses, production `/` with browser-mocked `/api/coach` + `/api/voice` showed the three options plus **Snooze 4 hours / Turn off suggestions**; tapping **Turn off suggestions** in the coach hid the panel, set `enabled:false`, and kept both **Start the 1-minute pause** and **Skip**; `/rules` then showed “Suggestions are off. Your pause flow and memory still work.” with **Turn on suggestions**. The production coach state had 0 horizontal overflow at 390 px and 320 px and axe 0 violations. Network log showed only the browser-mocked coach/voice requests. **0 live Sarvam calls** were made in this verification; production tests used temporary headless profiles only.

**V2.3 Android companion build verification (27 December 2026, ~16:00 IST — not device-tested):**

- **Source:** native Kotlin app in `android/` (plain Android Views, no new AndroidX/Compose dependencies), package `app.ekpal.companion`, label “Ek Pal Companion”, version 0.1.0, minSdk 26 / target 37. See [`android/README.md`](android/README.md) for what it does and never does, permissions, build/install steps and the 15-step device checklist.
- **Build/test/lint:** `./gradlew :app:testDebugUnitTest :app:assembleDebug` passed; **8/8 JVM policy tests passed** (allowlisted HTTPS origin/lookalike rejection, external-link schemes, bubble clamping with insets/rotation/tiny screens, panel toggle/collapse/expand); `:app:lintDebug` passed with **0 errors and 1 benign warning** (`ObsoleteSdkInt` on the v26 mipmap directory; removing it broke AAPT icon resolution). Debug APK built at `android/app/build/outputs/apk/debug/app-debug.apk` (964,933 bytes; SHA-256 `b06b3e2e4b2345558ec4879151360f25660ac4a55039448a04a80265d28749d8`; local/ignored, not committed). `aapt2` confirmed exactly five permissions: `INTERNET`, `SYSTEM_ALERT_WINDOW`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE`, `POST_NOTIFICATIONS`; service exported=false with `specialUse` foreground type and its required subtype property; `allowBackup=false`, cleartext traffic disabled. **No RECORD_AUDIO, accessibility or notification-listener permission.**
- **Behaviour implemented in source:** explicit-button overlay permission Settings intent; Start disabled until granted; optional notification permission; user-invoked draggable bubble (`TYPE_APPLICATION_OVERLAY`) with × stop badge; tap toggles a compact overlay panel whose WebView loads `https://ek-pal.vercel.app` (JS + DOM storage, no JS bridge, file/content/geolocation/mixed content off, main-frame navigation restricted to that HTTPS host); loading/error/retry; header collapse/close/Stop; ongoing silent notification with Stop; clean removal of windows/WebView on stop; mic/geolocation requests denied so the text floor remains. No screen/notification reading, auto-tap, payment/UPI integration, analytics, accounts or cloud sync. It loads the currently live PWA, so **v2 habit memory/options appear in the overlay only after the v2 PWA is deployed**.
- **Not verified:** no emulator package or connected Android device was available (`adb devices` empty), so **install, launch, permission flows, bubble/panel rendering, drag/rotation, foreground-service lifecycle, keyboard/IME behaviour, WebView PWA loading, mic-denied state, error/retry, external links and hardware/gesture Back are all untested at runtime**. It is a local debug build, not signed for Play/release; the overlay sends interactions through the live PWA/API only when the user uses it. No live Sarvam/API calls were made while building/testing the companion.

**M4 live production — https://ek-pal.vercel.app/lab (deployed 27 December 2026, ~15:03 IST):**

- Routes: `GET /`, `/insights`, `/rules`, `/lab`, `/manifest.webmanifest` return 200 over HTTPS; the deployment manifest still registers `/api/voice` at 120 s and `/api/coach` + `/api/transcribe` at 60 s (Node.js 26.x, `iad1`). The footer link on the home screen opens `/lab`; the bottom nav does not include it.
- **Voice Lab batch:** 13 fixed cases ran sequentially in headless Chrome at 390×844 against production. **12/12 live cases returned HTTP 200** on the latest tier with `warnings: []` and valid WAV audio; the validation case was rejected locally as expected with HTTP 400 `INVALID_INPUT` after 299 ms (no audio, no upstream call). Route-reported latency for the 12 generated clips: **1,231 ms min / 2,139 ms median / 4,111 ms max**; the whole 13-case batch took 50 s. Per-case text, status, latency, request IDs, warnings and audio sizes are in `docs/evidence/voice-lab-2026-12-27.json`.
- **Audio checks:** all 12 generated WAVs loaded in the browser (`readyState 4`), with browser-reported durations from about **5.2 s to 37.5 s**. The first clip (`amount-numbers`, 11.36 s) played in headless Chrome (currentTime 1.563 s after roughly 1.6 s, no media error). This verifies decoding and playback, not pronunciation or quality: the agent did not listen to or rate the clips.
- **Coverage:** the exact **500-character** line was accepted (HTTP 200, a roughly 37.5 s WAV, 4,111 ms route latency). The **501-character** line was rejected before any upstream call with HTTP 400 `INVALID_INPUT` from the request schema (the route's `422 TEXT_TOO_LONG` only applies when `SARVAM_TTS_MAX_TEXT_CHARS` is configured below 500; that path is unit-tested with mocks). The `<happy>…</happy>` emotion-tag case and `[SIGH]` sound-tag case both returned 200 with no warnings; Hindi (3), Marathi (1) and Bengali (2) cases generated. Human listening for pronunciation and tag effect is still pending.
- **Local production build UI checks (`pnpm start --port 3100`, mocked `/api/voice` except for the validation case):** `/lab` had no horizontal overflow at 390 px or 320 px and axe reported 0 violations (one manual color-contrast review remains); the populated production state also had no overflow at 390 and 320 px, with 0 axe violations at 390 px. A mocked success displayed status, HTTP code, latency, request ID, warnings, audio bytes and a playable audio element; an upstream warnings array was displayed and carried into the summary; a 4/5 rating and notes persisted to `ekpal.lab.v1`; the preview reflected the rating, notes, warning and request ID; **Copy Markdown** reported success; the real local route rejected the 501-character case as expected with no audio or rating block; **Clear lab** removed `ekpal.lab.v1` and restored the “not run yet” preview; the home footer link navigated to `/lab`. The live 12-call batch above was run on production, not locally.
- **Console capture:** `[lab]` console entries for the production batch contained 12 generated lines with requestId, latencyMs, warnings and modelTier, plus one validation rejection; no audio, API key or model identifier was logged. The three earlier local mocked entries were separate from the production counts.
- **Secret scan:** production HTML and static JS/CSS for `/`, `/insights`, `/rules` and `/lab` (15 text assets, all 200), the local `.next/static` bundle, `public/`, the tracked worktree and git tree were scanned for 10 non-public values from `.env.local` and local preview notes. Zero hits; only the public `https://docs.sarvam.ai` link matched the preview-URL pattern in tracked docs/tests. Production HTML contains no `localhost`; the new docs, evidence, feedback draft and screenshots were checked for the registered email and preview identifiers (clean).
- **Live call budget:** 12 live Sarvam requests were used for the M4 Voice Lab batch (one per live case, no retries). No mocked UI path or test made a live call. Credit balance was not checked.

**M3 live production (earlier on 27 December 2026, IST — retained):**

- Routes: `GET /`, `/insights`, `/rules`, `/manifest.webmanifest` return 200 over HTTPS; the deployment manifest registers `/api/voice` at 120 s and `/api/coach` + `/api/transcribe` at 60 s (Node.js 26.x, `iad1`).
- **Marathi flow (headless Chrome, 390×844; language picked on `/rules`, then example `Swiggy ₹480`):** it was ~00:30 IST, so the rule engine chose `late_night_food` (10 minutes) — correct. `POST /api/coach` 200, `usedFallback: false`, language `mr`, confidence 0.95, Devanagari line; `POST /api/voice` 200, `audio/wav`, latest tier, `latencyMs` 3,744, `warnings: []`; clicking play showed “बोलत आहे…”. Start pause showed the 09:59 countdown and kept the payment button disabled; Skip produced the Marathi receipt and the jar showed ₹480 (10% of the ₹5,000 default goal), persisted after reload.
- **Bengali flow:** picked বাংলা on `/rules`, returned home and submitted `Swiggy 480`. `POST /api/coach` 200, `usedFallback: false`, language `bn`, kind `habit`, `late_night_food` 10-minute rule, confidence 0.95, Bengali coach line; `POST /api/voice` 200, latest tier, `latencyMs` 3,556, `warnings: []`; play showed “বলছি…”. Start pause locked payment (09:59); Skip produced the Bengali receipt; the jar showed ₹960 (19%), with records stored as `mr` and `bn`, persisted after reload.
- **Insights and weekly recap (Bengali):** `/insights` showed saved total ₹960, 2 paused, 2 skipped, 100% skip rate, top trigger “ফুড ডেলিভারি”, and the recap “গত 7 দিন: 2 বার থেমেছেন, 2 বার ছেড়েছেন, জারে ₹960 লেখা আছে। সবচেয়ে বেশি ছাড়া: ফুড ডেলিভারি।”. **Play recap** made one `/api/voice` request: 200, `audio/wav`, latest tier, `warnings: []`, `latencyMs` 2,738, and playback showed “বলছি…”.
- **Local production build (`pnpm start --port 3100`) in headless Chrome:** the language picker en → mr → bn updated every screen, the document language and stored state; 390 px and 320 px viewports had zero horizontal overflow on `/`, `/insights` and `/rules` (Marathi and Bengali included); goal validation rejected `50` with the translated message and saved `7500` as `goalPaise: 750000`; reset cleared records while keeping goal ₹7,500 and language `mr`; the empty insights state rendered; a seeded ledger showed the expected totals (₹2,580 saved, 4 paused, 3 skipped, 75% skip rate, top trigger, recap) in Bengali and Marathi; recap voice success, failure note and retry were verified with a mocked `/api/voice` only. Axe reported 0 violations on `/`, `/rules` and `/insights` (one manual color-contrast review remains, as before).
- **Secret scan:** production HTML and static JS/CSS for `/`, `/insights` and `/rules` (12 assets, all 200), the local `.next/static` bundle, `public/`, the tracked worktree, and the git tree were scanned for 10 non-public values from `.env.local` and the local preview notes (API key, TTS model ID, English/Hindi/Marathi/Bengali speaker IDs, preview docs URL). Zero hits; only the public `https://docs.sarvam.ai` link matched a preview-note URL pattern in tracked docs/tests.
- **Live call budget:** 5 live Sarvam API requests were used for M3 verification (Marathi coach + voice, Bengali coach + voice, Bengali recap voice), in addition to the 18 M2 requests on 26 December.

**Still not verified (human actions):** a physical phone over HTTPS with its real microphone, audible output on a phone, iOS Safari MediaRecorder, PWA "Add to Home Screen" install, a native-speaker review of the Marathi/Bengali copy and voices, and a human listening pass with 1–5 ratings for the 12 Voice Lab clips. The Tally feedback form has not been submitted, no demo video has been recorded, and the final entry has not been submitted. Copy, fields and short phone test scripts are in `docs/M2_LAUNCH_PACK.md`, `docs/M3_LAUNCH_PACK.md` and `docs/M4_LAUNCH_PACK.md`; the feedback draft is `docs/MODEL_FEEDBACK_DRAFT.md`.

**V2 human actions still pending:** (a) install `android/app/build/outputs/apk/debug/app-debug.apk` on a real Android phone (allow installing unknown apps), grant Draw over other apps only via the in-app button, start the bubble, test it over another app, and run `android/README.md`'s checklist — the overlay now loads the deployed v2 PWA; (b) review the new Hindi/Marathi/Bengali habit/suggestion copy with native speakers; (c) optional: decide whether guarded model-written suggestion phrasing is wanted later (the current build uses deterministic templates only).

**M2 verification (26 December 2026, IST — retained):** production English and Hindi live loops; WebM/Opus MediaRecorder and iOS-style fragmented AAC `.m4a` through `/api/transcribe`; missing amount → 422; real 60-second countdown lock/unlock and jar persistence; permission denied, manual stop, 25-second auto-stop, failure/retry and mocked pay-anyway sheet checks; secret scans clean. Details and exact numbers remain in git history and `docs/M2_LAUNCH_PACK.md`.

**Leaderboard:** a live-link update was submitted 26 December at ~22:22 IST (review takes about 3 hours; no reviews 12 AM–8 AM IST). Approval of that update and any stage change were not confirmed at this M4 handoff. The agent submitted nothing to the leaderboard for M3 or M4; follow-up fields are in `docs/M3_LAUNCH_PACK.md` and `docs/M4_LAUNCH_PACK.md` if the human wants the newer live build re-reviewed. The Tally feedback form, social-post link form, demo-video upload and final submission are also untouched by the agent.

## Final status and human steps

Engineering work is complete and live. **Deadline note:** the published final deadline was 12:00 AM IST on 30 December 2026 (29 December was the last full day). As of this final check on 30 December 2026 at ~19:05 IST, that deadline has passed. The agent cannot access the user's account or submit the final entry; re-check the official [hackathon page](https://www.sarvam.ai/year-end-hackathon), [FAQ](https://www.sarvam.ai/year-end-hackathon/faq) and Discord to confirm whether late submission is possible before assuming it is. Track choice and final submission remain human decisions.

Human steps that are still **not done or not verified** (see `docs/FINAL_SUBMISSION_DRAFT.md` for the current final-submission copy and checklist):

1. Run the phone pass on a real device (Chrome/Safari), including `/lab` listening, `/insights`, `/rules`, the four languages, and the v2 habit-memory / Other options / snooze controls.
2. Listen to the 12 Voice Lab clips, add ratings/notes in `/lab`, update `docs/MODEL_FEEDBACK_DRAFT.md` with the export, and submit the official Tally feedback form if still open.
3. Record the final 60–90 s demo following the updated `docs/DEMO_SCRIPT.md`, upload it, and replace `[DEMO_VIDEO_URL]` in the README and final-submission draft.
4. If time allows, install the local debug APK and complete [`android/README.md`](android/README.md)'s acceptance checklist. **The overlay is compiled and policy-tested but has not been device-tested; do not claim it works on a phone until it passes that check.** It now loads the live v2 PWA.
5. Publish any remaining post(s), check the leaderboard, choose the final track, and submit the final entry using `docs/FINAL_SUBMISSION_DRAFT.md` if the organizers still accept it. Send a `Shipped` update only after acceptance.

The v2 PWA is live at https://ek-pal.vercel.app; a real coach/voice run on a phone will call the live Sarvam APIs, so use remaining credits deliberately. No agent action is pending on the codebase.

Built for the **Sarvam Year-End Hackathon**.
