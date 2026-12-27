# Demo script — Ek Pal

Status as of **27 December 2026, ~15:10 IST**: script only. The agent has not recorded, edited, uploaded or submitted a demo video. Recording is a human action on a real phone (see the phone notes below).

## Before you record

- Use **https://ek-pal.vercel.app** on a real phone in Chrome or Safari; an installed PWA is a nice bonus if you have already added it. Use a quiet room or the phone's built-in screen recorder with microphone.
- Do **not** show personal data. Use the example chips (`Swiggy ₹480` / `Medicines ₹650`) or a generic purchase. Turn on Do Not Disturb so no private notification banners appear.
- Never show `.env`, preview docs, voice IDs, the preview model identifier, API keys, or your registered email.
- Say **“Sarvam's latest TTS model”** for the voice. Say **“Sarvam 105B”** for reading the purchase and **“Sarvam Dictate”** for speech-to-text.
- Starting state: a fresh jar is fine; a warmer jar makes Insights richer. You can perform a couple of real skips before recording (or use the normal pause flow on camera first). Do not seed data and imply it was live; if you show seeded demo data, caption it as demo data.
- Record a little extra at each step so you can cut cleanly. Keep the phone in portrait, 1080p or higher, 30 fps. Do not set the phone's clock forward or fake a timer.

## Final video: target 75–90 seconds (hard cap 90 s)

| Time | Picture | Action / thing shown | Voiceover (or on-screen text) |
|---|---|---|---|
| 0:00–0:07 | Home hero + jar | Open the live app; let the hero and jar settle. | “UPI made paying instant. Ek Pal adds one calm pause before the next impulse buy.” |
| 0:07–0:17 | Home capture card | Tap the example **Swiggy ₹480**, then **Pause before you pay**. | “Say or type what you're about to buy. I'll type it while the mic is optional.” |
| 0:17–0:32 | Coach card | Show the reading, the rule, and the ₹480 amount; tap play on the coach line once audio is ready; show the speaking state. | “Sarvam 105B reads the purchase. A simple rule, not the model, decides the pause. The coach line stays on screen first, and Sarvam's latest TTS model speaks it when the audio arrives.” |
| 0:32–0:47 | Coach → timer → receipt | Tap **Start the pause**; show the countdown and that Pay anyway is locked. Tap **Skip & save ₹480** before the timer ends; show the receipt and coin animation into the jar. | “Pay anyway stays locked while the timer runs. If you skip, the amount goes into your jar — a commitment ledger, not a bank. The money never moves here.” |
| 0:47–1:02 | Insights | Open **Insights** from the bottom bar; show saved total, goal progress, paused/skipped, skip rate, top trigger and the seven-day recap. Tap **Play recap**. | “Insights show what you didn't spend, your goal progress, skip rate, the trigger you skip most, and a weekly recap you can hear.” |
| 1:02–1:14 | Rules → Marathi/Bengali → home coach | Open **Rules**, scroll to Language, pick **मराठी** (or বাংলা); return home and show the native interface / one native coach card. | “English, Hindi, Marathi and Bengali work across the interface and the coach. Voice is AI-generated; if it fails, the text still works.” |
| 1:14–1:24 | Voice Lab (`/lab`) | Quick cut of the 13-case lab with the summary and one result (latency, warnings, request ID); no need to run it live in the video. | “A built-in Voice Lab tests the preview voice on amounts, brands, native scripts, tags and the 500-character boundary, and captures latency, request IDs and warnings for feedback.” |
| 1:24–1:30 | Home or closure card | Hold on the hero or a clean end card: **Ek Pal — one pause before you pay.** | “Ek Pal: pause before you pay. Live at ek-pal.vercel.app. Not a bank or payment app; your jar stays on your phone.” |

If you need a 60-second cut: keep 0:00–0:47, trim the capture and Coach explanations by half, then 0:47–0:59 shows Insights + the closing line. Do not cut the real Skip receipt or the honesty line.

On-screen closing card:

```text
Ek Pal — one pause before you pay.
Live: https://ek-pal.vercel.app
Code: https://github.com/devbulchandani/ek-pal
Not a bank or payment app. No UPI access. Jar is virtual. AI voice.
```

## 30–45 second raw clips (optional social posts / final B-roll)

1. **English loop, raw (35–45 s):** example chip → submit → coach line → audio plays → Start the pause → Skip & save → receipt + jar update. Keep the ambient UI sounds; no voiceover needed beyond the app's voice.
2. **Second language, raw (30–45 s):** Rules → choose मराठी or বাংলা → home → submit `Swiggy ₹480` (or `Swiggy 480`) → show native coach line → play it → Start the pause → Skip & save → native receipt. Make sure the chosen language's audio is audible.
3. **Voice Lab, raw (20–45 s, time-lapse/trim only):** `/lab` before running → one result card (latency, warnings, request ID, audio controls). If you show a full batch, note that the real batch took about 50 s; do not pretend it was instant. A screenshot (`docs/screenshots/lab.png` / `lab-case.png`) is simpler for a static post.

## What to say honestly

- “Tested in a mobile-sized headless browser on the production build for English, Hindi, Marathi and Bengali. A real-phone listening pass is the next step” — until you actually do the phone pass. After you do it, say what passed on which phone/browser.
- “Voice is AI-generated” — always note it. Text-first is deliberate: if voice is slow or fails, the coach text and pause controls remain.
- “12 live Voice Lab clips generated with no upstream warnings; median route latency about 2.1 s” — accurate for the 27 December run. Do not invent ratings or claim human listening that has not happened.
- Do not say the jar contains real savings or that Ek Pal touches UPI/banks.

## Edit, upload and submit checklist

- [ ] Record raw clips (keep originals outside the public repo; do not commit recordings).
- [ ] Edit the 60–90 s final video; add captions for muted viewers; keep the app audio audible.
- [ ] Watch once with sound: no preview identifiers, voice IDs, keys, email, or personal notifications on screen.
- [ ] Upload to your preferred host (unlisted YouTube / Loom / Drive with view access). Copy the public view URL.
- [ ] Put the URL in `README.md` and `docs/FINAL_SUBMISSION_DRAFT.md` (replace `[DEMO_VIDEO_URL]`), and use it in the leaderboard **Update your project** form if the demo-video field is available.
- [ ] Submit the final entry on the official route after re-checking the page, FAQ and Discord; then send the `Shipped` update if available.
