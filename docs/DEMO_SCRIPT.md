# Demo script — Ek Pal (final v2 cut)

Status as of **30 December 2026, ~19:05 IST**: script only. The agent has not recorded, edited, uploaded or submitted a demo video. Recording and uploading are human actions. The published final deadline (12:00 AM IST 30 December 2026) has passed; confirm with the organizers whether a late submission is accepted before assuming it is possible.

## Before you record

- Use **https://ek-pal.vercel.app** on a real phone in Chrome or Safari; an installed PWA is a nice bonus if you have already added it. Use a quiet room or the phone's built-in screen recorder with microphone.
- Do **not** show personal data. Use the example chips (`Swiggy ₹480` / `Medicines ₹650`) or a generic purchase. Turn on Do Not Disturb so no private notification banners appear.
- Never show `.env`, preview docs, voice IDs, the preview model identifier, API keys, or your registered email.
- Say **“Sarvam's latest TTS model”** for the voice. Say **“Sarvam 105B”** for reading the purchase and **“Sarvam Dictate”** for speech-to-text.
- Starting state: a fresh jar is fine; a warmer jar makes Insights richer. The **Other options** panel only appears when there is real local evidence (for example, a previous same-day Swiggy pause, a logged grocery check-in, or a spend that is at least 5% of your goal). To show it honestly, either do a real check-in/quick pause on camera or seed demo records before recording and **caption the seeded data as demo data**. Do not imply seeded data was live.
- Record extra at each step for clean cuts. Keep the phone in portrait, 1080p or higher, 30 fps. Do not set the phone's clock forward or fake a timer.

## Final video: target 75–90 seconds (hard cap 90 s)

| Time | Picture | Action / thing shown | Voiceover (or on-screen text) |
|---|---|---|---|
| 0:00–0:06 | Home hero + jar | Open the live app; let the hero and jar settle. | “UPI made paying instant. Ek Pal adds one calm pause before the next impulse buy.” |
| 0:06–0:14 | Home capture card | Tap **Swiggy ₹480**, then **Pause before you pay**. | “Say or type what you're about to buy. Voice is optional; text always works.” |
| 0:14–0:26 | Coach card + Other options | Show the reading, the rule, and ₹480. Tap play once audio is ready. Scroll to **Other options** if present and show the evidence-based card(s); tap one quick memory chip if useful. | “Sarvam 105B reads the purchase. A simple rule, not the model, decides the pause. The coach line stays on screen first, and Sarvam's latest TTS model speaks it when audio arrives. Other options come only from my own local check-ins and pause history — never invented orders or savings.” |
| 0:26–0:38 | Coach → timer → receipt → jar | Tap **Start the pause**; show the countdown locking Pay anyway. Tap **Skip & save ₹480** before the timer ends; show the receipt and coin animation into the jar. | “Pay anyway stays locked while the timer runs. If I skip, the amount goes into my jar — a commitment ledger, not a bank. The money never moves here.” |
| 0:38–0:50 | Insights + Habits & memory | Open **Insights**. Show saved total, goal progress, skip rate, top trigger and recap. Scroll to **Habits & memory**: the 7-day optional-spend summary, quick check-in chips, a logged item and **What Ek Pal remembers**. Optionally tap **Play recap**. | “Insights show what I didn't spend and my weekly recap. Ek Pal can also remember what I log — groceries, cooking at home — and keep that memory on my device, where I can forget it any time.” |
| 0:50–1:00 | Rules → language + Savings suggestions | Open **Rules**. Scroll to Language and pick **मराठी** or **বাংলা**, then show one native coach card if time allows. Scroll to **Savings suggestions** and show **Snooze 4 hours / Turn off suggestions**. | “English, Hindi, Marathi and Bengali work across the app. Suggestions are easy to pause or switch off, and voice is AI-generated — if voice fails, the text still works.” |
| 1:00–1:08 | Voice Lab (`/lab`) | Quick cut of the 13-case lab with the summary and one result (latency, warnings, request ID). No need to run it live in the video. | “A built-in Voice Lab tests the voice on amounts, Indian brands, native scripts and the 500-character limit, capturing latency, request IDs and warnings for feedback.” |
| 1:08–1:15 | Home or clean end card | Hold on the hero or the closing card. | “Ek Pal: one pause before you pay. Live at ek-pal.vercel.app. Not a bank or payment app; the jar is virtual.” |

If you need a **60-second cut**: keep 0:00–0:38 (trim explanations), take 0:38–0:45 for Insights/Habits, then jump to the closing line. Do not cut the real Skip receipt or the honesty line. Do not spend time on the Android prototype unless it has actually been installed and tested on a phone; it is not device-verified.

On-screen closing card:

```text
Ek Pal — one pause before you pay.
Live: https://ek-pal.vercel.app
Code: https://github.com/devbulchandani/ek-pal
Not a bank or payment app. No UPI access. Jar is virtual. AI voice.
```

## 30–45 second raw clips (optional social posts / final B-roll)

1. **English loop, raw (35–45 s):** example chip → submit → coach line → audio plays → Start pause → Skip & save → receipt + jar update. Keep the UI and app voice audible.
2. **Habit memory + Other options, raw (30–45 s):** on Insights, tap a true check-in (e.g. **Bought vegetables/groceries**) or show a same-day repeat; then on Home submit `Swiggy 480` → coach → scroll to **Other options** → point at the evidence card → optionally tap **Snooze 4 hours** or **Turn off suggestions** and show the panel hiding while pause/skip remain. Caption seeded data if used.
3. **Second language, raw (30–45 s):** Rules → choose मराठी or বাংলা → Home → submit `Swiggy 480` → show native coach line → play it → Start pause → Skip & save → native receipt. Make sure that language's audio is audible.
4. **Voice Lab, raw (20–45 s, time-lapse/trim only):** `/lab` before running → one result card (latency, warnings, request ID, audio controls). If you show a full batch, note that the real batch took about 50 s; do not pretend it was instant. Static screenshots (`docs/screenshots/lab.png` / `lab-case.png`) are simpler for a post.

## What to say honestly

- “Tested in a mobile-sized headless browser on the production build for English, Hindi, Marathi and Bengali. A real-phone listening pass is the next step” — until you actually do the phone pass. After you do it, say what passed on which phone/browser.
- “Voice is AI-generated” — always note it. Text-first is deliberate: if voice is slow or fails, the coach text and pause controls remain.
- “12 live Voice Lab clips generated with no upstream warnings; median route latency about 2.1 s” — accurate for the 27 December run. Do not invent ratings or claim human listening that has not happened.
- V2 checks (habit memory, Other options, snooze/off, four languages, axe, 320/390 px) used **browser-mocked coach/voice responses**; say that if you mention them as verification. No live Sarvam call was made for v2 checks.
- Do not say the jar contains real savings, that Ek Pal touches UPI/banks, or that the Android overlay works on a phone. The APK is compiled and policy-tested only; it is not device-tested.

## Edit, upload and submit checklist

- [ ] Record raw clips (keep originals outside the public repo; do not commit recordings).
- [ ] Edit the 60–90 s final video; add captions for muted viewers; keep the app audio audible.
- [ ] Watch once with sound: no preview identifiers, voice IDs, keys, email, or personal notifications on screen; caption any seeded demo data.
- [ ] Upload to your preferred host (unlisted YouTube / Loom / Drive with view access). Copy the public view URL.
- [ ] Put the URL in `README.md` and `docs/FINAL_SUBMISSION_DRAFT.md` (replace `[DEMO_VIDEO_URL]`), and use it in the leaderboard **Update your project** form if the demo-video field is available.
- [ ] Re-check the official page, FAQ and Discord; confirm whether the published deadline has passed and whether late submission is possible. Submit the final entry on the official route; send the `Shipped` update only after acceptance.
