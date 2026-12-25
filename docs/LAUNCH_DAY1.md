# Day 1 launch checklist and copy

This is for the human. The agent has not posted, pushed, submitted, or touched any account.

## 1. Verify locally before posting

- [ ] Open `http://localhost:3000` (not `127.0.0.1`) and confirm the home screen + jar render.
- [ ] Type `Swiggy 480`, press **Pause before you pay**, and confirm the coach line appears immediately.
- [ ] Confirm the rule says 1-minute pause and the goal line says about 10% of the ₹5,000 goal.
- [ ] Press **Start the 1-minute pause**, confirm **Pay anyway** is locked and counts down, then confirm **Skip & save ₹480** updates the jar and shows the Pause Receipt.
- [ ] Refresh and confirm the jar still shows ₹480 and the receipt count is 1 paused / 1 skipped.
- [ ] Try **Medicines 650** and confirm it resolves as a need with no pause and the jar does not change.
- [ ] Try **It was a need** on a want before starting the timer, and confirm the pause is cancelled.
- [ ] Switch to हिंदी, run an example, and confirm the coach line is in Devanagari.
- [ ] If a microphone is available, test **Speak**, and test denying permission — the text input must stay usable.

## 2. Add server secrets locally (never paste them into chat or commit them)

The ignored `.env.local` has been created with the env shape already in place and secrets left blank. In your editor, open:

`/Users/devbulchandani/ek pal/.env.local`

Fill:

```dotenv
SARVAM_API_KEY=your_server_key_from_indus
SARVAM_TTS_MODEL=the_preview_model_id_from_your_local_preview_access_notes
SARVAM_TTS_SPEAKER=the_default_voice_from_your_local_preview_access_notes
SARVAM_TTS_LANGUAGE=en-IN
SARVAM_CHAT_MODEL=sarvam-105b-conversations
SARVAM_DICTATE_LANGUAGE=en-IN
SARVAM_TTS_TIMEOUT_MS=90000
SARVAM_TTS_MAX_TEXT_CHARS=500
SARVAM_TTS_FALLBACK_MODEL=
```

Optional, if your preview access notes name per-language speakers or a stable fallback model:

```dotenv
SARVAM_TTS_SPEAKER_EN=
SARVAM_TTS_SPEAKER_HI=
SARVAM_TTS_FALLBACK_MODEL=
SARVAM_TTS_FALLBACK_SPEAKER_EN=
SARVAM_TTS_FALLBACK_SPEAKER_HI=
```

`NEXT_PUBLIC_APP_NAME=Ek Pal` and `NEXT_PUBLIC_APP_URL=http://localhost:3000` are public metadata values. Before deploying, change `NEXT_PUBLIC_APP_URL` to the production HTTPS origin. The language env values apply to English/default requests; Hindi UI requests use `hi-IN`.

Do not put any of these values in a tracked file, screenshot, post, or terminal recording. `.env.local` is ignored by git.

## 3. Run the one-shot live smoke

Restart `pnpm dev` after editing `.env.local` (or let it reload). Then:

```bash
pnpm smoke
```

This makes at most three live calls, once each: one 105B chat call, one call to Sarvam's latest TTS model, and one Dictate call. It prints latencies, request IDs, and warnings only. Do not loop it.

Record what actually happened. If any call fails, leave the UI honest (it falls back to text/local reading) and fix the env or upstream issue before claiming that part works.

Only after the smoke passes and you have heard the default audio path work should you use wording like “spoken with Sarvam's latest TTS model”. Until then, say “wired” rather than “verified”.

## 4. Push a public repository (manual)

- [ ] Create a public GitHub repository (for example `ek-pal`) from the GitHub UI/CLI on your account. Do not ask the agent to use your GitHub account.
- [ ] Check `git status` and `git log` locally.
- [ ] Add the remote and push `main`.
- [ ] In the GitHub UI, verify `.env.local`, `.private/`, audio files, and secrets are not in the repo. The `.gitignore` already excludes them.
- [ ] Copy the public repo URL into the two places below marked `<PUBLIC_REPO_URL>`.

## 5. Send the first leaderboard update (manual, use your registered Luma email)

Use the organiser's leaderboard update form/link from your registration email or Discord. The agent cannot access it. Send one of these honest versions:

**Use this only after the repo is public and the live smoke has passed:**

```text
Stage: Building
Email: [your registered Luma email — do not put it in the repo]
Project: Ek Pal (एक पल) — one calm pause before UPI impulse spending
Progress: Built the first working slice: text + optional voice capture, Sarvam 105B reading with deterministic fallback, simple pause rules, and a spoken coach using Sarvam's latest TTS model. Local savings jar and pause receipts work on mobile. Public live link and production phone test are next.
Sarvam products wired: Sarvam 105B chat completions, Sarvam's latest TTS model, Dictate.
Repo: <PUBLIC_REPO_URL>
Live link: coming in the next milestone
```

**Use this if you have not yet added keys or run live smoke:**

```text
Stage: Started
Email: [your registered Luma email — do not put it in the repo]
Project: Ek Pal (एक पल) — one calm pause before UPI impulse spending
Progress: Core loop is built and unit-tested locally against mocks: purchase input, deterministic pause rules, local savings jar, and receipts. Sarvam 105B, Dictate, and Sarvam's latest TTS model are wired in the server routes; live verification is next.
Repo: <PUBLIC_REPO_URL>
```

## 6. First post (manual) — one of these, not both

Use this after the live smoke passes. Keep the exact handles and hashtag.

**X / Twitter (under 280 characters):**

```text
Day 1 of #SarvamYearEndHackathon: I'm building Ek Pal — one calm pause before too-fast UPI spending. Say or type a purchase, get a gentle rule-based pause, and hear a short note via Sarvam's latest TTS model. Core loop is running locally; live link next. @SarvamAI @SarvamForDevs
```

**LinkedIn / Instagram:**

```text
Day 1 of #SarvamYearEndHackathon

I'm building Ek Pal (एक पल): a tiny pause button before an impulsive UPI purchase. No blocked payments, no shame — just one deliberate moment before you pay.

Say or type what you're buying. Sarvam 105B reads the purchase, a simple rule sets the pause, and Sarvam's latest TTS model can speak a calm coach line. Skip and the amount lands in a local “future me” jar; pay after the pause and Ek Pal logs it without judgement.

The core loop is running locally today. Next: public link, real phone test, and the live voice smoke. The jar is a commitment ledger, not a bank account.

@SarvamAI @SarvamForDevs #SarvamYearEndHackathon
```

If you have not run live smoke yet, replace “and hear a short note via Sarvam's latest TTS model” with “with a spoken coach wired for Sarvam's latest TTS model” and do not claim you heard it. Never name the preview model or share a preview link.

## 7. Never include in public

- The preview model's identifier, version, endpoint details, or preview docs URL.
- Any screenshot or terminal output showing `.env.local`, API keys, or model identifiers.
- “We saved your money”, “bank”, “auto-save”, “blocks UPI”, or any claim of real money movement.
- Claims that a live call works before it has actually succeeded.
- Your registered email inside tracked files or screenshots.

## 8. After M0 + M1 (what comes next)

- Deploy to Vercel (or equivalent Node host) with server-only env vars; verify on a real phone over HTTPS.
- Run the live voice loop on the deployed URL and record real latency, warnings, request IDs, and fallbacks.
- Then proceed with M2 in `AGENTS.md`, and re-check the official hackathon page/FAQ and Discord before final submission.
