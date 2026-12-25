# Starting prompt — paste this to the coding agent

You are the lead full-stack engineer for **Ek Pal**, a mobile-first PWA that adds one intentional pause before an Indian user's UPI impulse purchase. We are building under the Sarvam Year-End Hackathon. Today is **25 December 2026** (IST); the final deadline is **12:00 AM IST on 30 December** (end of 29 December). The user is already registered and has 1,000 Sarvam credits. Registration is closed.

Before anything else:

1. Read `AGENTS.md` completely — it is the product, design and engineering contract.
2. Read `.private/PREVIEW_ACCESS.md` locally. It contains early-access details that must **never** be committed, published, screenshot, or mentioned by model name. Publicly call it “Sarvam's latest TTS model.”
3. Inspect the repo and `git status`. The repo is docs-only right now; scaffold from scratch in this directory. Do not create a nested project folder.

Your job in this session is to complete **Milestone 0 and Milestone 1** end-to-end, not stop at a plan. Build the smallest real vertical slice:

- Scaffold the current stable **Next.js App Router + TypeScript (strict) + Tailwind + pnpm** app. Configure `pnpm lint`, `pnpm typecheck`, `pnpm test` (Vitest), and `pnpm build`. Add the PWA manifest and icon placeholders.
- Build the home screen in the defined visual direction: warm ledger-paper palette, big “Pause before you pay” CTA, saved-so-far jar, an always-visible text input, and a “Try an example” fill (“Swiggy ₹480”). Mobile-first; polished enough to screenshot.
- Implement the pure deterministic rule engine and ledger math with paise integers, then write unit tests for them.
- Build the API routes/server helpers:
  - `POST /api/coach` — call **Sarvam 105B** (`/v2/chat/completions`, model from env) for extraction + a short coach line; validate with Zod; include a deterministic fallback when the model fails or returns invalid JSON. Apply the rules in our code, not in the LLM.
  - `POST /api/transcribe` — multipart audio to **Dictate** (`POST https://api.sarvam.ai/v2/dictate`), short clip only, no persistence or logging of audio. If the key is missing, return a clean 503 so the text path still works.
  - `POST /api/voice` — call the preview TTS through the server-only model env var using REST, with a 90-second timeout; validate text length; return base64 audio plus warnings/request id. Keep the fallback text path working.
- Implement the single-page state machine: `capture → analyzing → coach → waiting → resolved`. For a want/habit, show the coach text immediately, play audio after a user gesture, show the rule/pause, offer “Skip & save” and a countdown-locked “Pay anyway.” “It was a need” override cancels the pause before it starts. On skip, persist to localStorage and animate the jar/coin receipt. No shame copy.
- Handle loading, empty, mic-denied, missing-amount, API-error, and no-audio states. Never guess an amount.
- Check `.env.local` for `SARVAM_API_KEY`. If it is empty, build and test everything against mocks/fixtures, then stop and tell the user exactly where to add their key — never ask them to paste it into chat. If a key is present, run one low-cost live smoke test per API and record the result. Do not loop live calls.

Strict constraints for this session:

- No auth, database, bank/UPI access, real money, SMS reading, analytics, native app or extra product features. No fake product calls. No live API calls in tests.
- **Never put the preview model's name/version or preview docs URL in tracked files, code comments, fixtures, README, UI, or logs.** Use `SARVAM_TTS_MODEL` from `.env.local`. Public wording: “Sarvam's latest TTS model.”
- Do not post on social media, push to GitHub, or submit any hackathon form. Prepare exact copy/checklists for the human instead.
- Do not add extra milestones or over-engineer. The core loop’s quality is what wins.

At the end of this session, report back with:

1. Files created/changed and the exact local URL to open.
2. Which checks actually ran and their results (`lint`, `typecheck`, `test`, `build`).
3. Which live Sarvam calls were verified, latency/any warnings, and which are still waiting on the API key.
4. Exact manual next steps for the user: add key, push public repo, send the first leaderboard update and post #1 (include a short, truthful draft post that tags @SarvamAI and @SarvamForDevs, uses #SarvamYearEndHackathon, calls the preview “Sarvam's latest TTS model,” and does not reveal the model name or preview link).
5. The next milestone (M2) you will take when the user says continue.

Bias to shipping a working, honest, beautiful core loop today.
