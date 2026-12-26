# M2 launch pack — live voice loop, remaining human steps, post #2

Status as of **26 December 2026, ~22:25 IST**. The app is live and tested from this Mac. At the user's explicit request, the agent submitted a second leaderboard update on 26 December at ~22:22 IST (pending review; section 3). A physical-phone pass, social post, feedback form, demo video, and final submission are still human actions. The agent has not posted, submitted the feedback form or final entry, or used any account other than the authorized Vercel deployment session and the requested leaderboard update.

> **Historical note (27 December 2026):** M3 has since shipped `/insights`, `/rules`, a weekly voice recap and Marathi/Bengali; see `docs/M3_LAUNCH_PACK.md` and the README verification section. The recording/format notes and the real-phone script here remain useful; post #2 drafts are kept for reference.

## 1. What is live

| Item | Value |
|---|---|
| Live URL | https://ek-pal.vercel.app |
| Host | Vercel project `ek-pal` (Next.js preset, Node.js 26.x, functions in `iad1`) |
| Repo | https://github.com/devbulchandani/ek-pal (public, `main`) |
| Deploy method | `vercel --prod` from this checkout; the project is **not Git-connected**, so a GitHub push does not redeploy by itself |
| Production env | every non-empty `SARVAM_*` value from local `.env.local`, but without printing the values, plus `NEXT_PUBLIC_APP_NAME=Ek Pal` and `NEXT_PUBLIC_APP_URL=https://ek-pal.vercel.app`; `SARVAM_TTS_FALLBACK_MODEL` is blank |
| Function timeouts (from the deployment manifest) | `/api/voice` 120 s; `/api/coach` 60 s; `/api/transcribe` 60 s |
| Local checks | `pnpm lint`, `pnpm typecheck`, `pnpm test` (96 tests), `pnpm build` pass |

Full evidence and host caveats are in the README's **Live deployment** and **Verification status** sections. Headline live checks on production:

- English, headless Chrome at 390×844 with Chrome's fake capture device playing a macOS `say` clip (a synthetic mic, not a phone): MediaRecorder WebM/Opus → `/api/transcribe` 200 → edited transcript → `/api/coach` 200 (`usedFallback: false`, 60 s pause) → `/api/voice` 200 (`warnings: []`, latest tier, `latencyMs` 3,615) → audio control enabled and clicked → Start pause locked Pay anyway → after the real 60 s it unlocked → Skip & save → receipt and jar ₹480 persisted after reload.
- Hindi, typed "स्विगी पे 480 का ऑर्डर": `/api/coach` 200 (`usedFallback: false`, Devanagari coach line). The first voice request stalled in the browser and the UI showed its text-only fallback. After Edit purchase and resubmit, `/api/voice` 200 (`warnings: []`, latest tier, `latencyMs` 3,323), play showed "बोल रहे हैं…", and Start → Skip produced the Hindi receipt with jar ₹960 / 2 paused, persisted after reload.
- iOS-style format: a fragmented AAC `.m4a` sent as multipart `audio/mp4` to production `/api/transcribe` returned 200 in 3.10 s. This is a format check, not an iPhone recording.
- Missing amount: `POST /api/coach` with `"Swiggy"` returned 422 `AMOUNT_MISSING` in 1.60 s; nothing was guessed.
- Secret scan: production HTML + its static JS/CSS assets, local `.next/static`, `public/`, the tracked tree, and git history had zero hits for the non-public env/preview values.
- 18 live API requests were made today across the local and production checks (4 were diagnostics or retries around the Hindi voice stall). No automated test or build makes live calls.

Still **not** verified: a real physical phone with its real microphone, audible output on a phone, iOS Safari MediaRecorder, PWA install, and real-phone performance. Do not describe the app as phone-tested until the script below is run.

## 2. Human actions, in order

1. **Run the phone test script** (section 5) on an Android phone in Chrome, and on an iPhone in Safari if available. Note anything broken before posting.
2. **Leaderboard update — submitted ~22:22 IST, pending review.** Wait for the ~3-hour review (no reviews 12 AM–8 AM IST), then check whether the public row shows the live link and moves from **Started** to **Building**. Do not resubmit unless something changes.
3. **Post #2** using one of the drafts in section 4. Then submit the post link through the separate **Add a social post** form with your registered email.
4. **Optionally connect Git** in Vercel (`vercel git connect` or the dashboard) so future pushes deploy automatically; until then, run `vercel --prod` after pushing. The project is already live, so this is convenience, not a blocker.
5. **M3 and beyond:** product feedback form (Tally), demo video, final track choice, final submission. Those are not part of M2 and were not submitted.

## 3. Leaderboard update — submitted 26 December 2026, ~22:22 IST (pending review)

At the user's explicit request, the agent submitted the live **Update your project** form. The endpoint returned HTTP 200 with `{"ok":true}`, and the page confirmed: *"We've got your update. Review takes about 3 hours, with no reviews from 12 AM to 8 AM IST. Once it's approved, your points will show on the leaderboard."* The form still has no progress-stage or free-text field. Submitted values for reference (do not resubmit unless something changes):

| Field | Submitted value |
|---|---|
| Registered email | The user's registered Luma email (provided by the user for the form; keep it out of the repo, docs, and screenshots) |
| Your name | Dev Bulchandani |
| Team name (optional) | Blank (solo) |
| Discord username | devbulchandani |
| GitHub repo (public) | https://github.com/devbulchandani/ek-pal |
| Live link (optional) | https://ek-pal.vercel.app |
| Demo video (optional) | Blank (not recorded yet) |
| Which Sarvam products did you use? | Select **Sarvam 105B**, **Bulbul** (TTS) and **Dictate** |

The last confirmed public row before this submission was **#806 Dev Bulchandani, `@devbulchandani`, Started, 83 points, 1-day streak, 0 posts** (26 December, 14:39 IST). Approval was pending at ~22:25 IST. After approval, check whether the live link appears and whether the stage moves from **Started** to **Building**. Do not claim the stage change before it is visible on the public row.

If a future form adds a narrative or stage field, this is the accurate copy:

```text
Stage: Building
Project: Ek Pal (एक पल) — one calm pause before UPI impulse spending
Progress: Ek Pal is live at https://ek-pal.vercel.app. The full loop works in English and Hindi: optional mic capture → Dictate transcript → editable purchase → Sarvam 105B reading → deterministic pause rule → Sarvam's latest TTS model speaks a coach line → Skip & save in the local jar / Pay anyway after the countdown → Pause Receipt.
Verified live on production in headless Chrome on a Mac with a synthetic mic (WebM/Opus MediaRecorder and an M4A audio/mp4 fixture for the iOS format). A real physical-phone listening and PWA install pass is still pending. 96 mocked tests, lint, typecheck, and production build pass.
Repo: https://github.com/devbulchandani/ek-pal
Live link: https://ek-pal.vercel.app
```

## 4. Post #2 copy (human posts; leave the live URL in)

Public wording for voice is exactly **“Sarvam's latest TTS model.”** Do not add the preview model name/version, voice IDs, preview docs link, API keys, or the registered email. Attach a real screenshot of the live app if the platform allows it (the home screen, a Hindi coach card, or a Pause Receipt work well).

**X / Twitter (266 characters before X's URL shortening):**

```text
Day 2 of #SarvamYearEndHackathon: Ek Pal is now live — one calm pause before an impulse UPI spend. Say or type a purchase; Sarvam 105B reads it, Sarvam's latest TTS model speaks a calm note, then you choose. Try it: https://ek-pal.vercel.app @SarvamAI @SarvamForDevs
```

**LinkedIn (also usable on Threads / Facebook):**

```text
Day 2 of #SarvamYearEndHackathon — Ek Pal (एक पल) is now live: https://ek-pal.vercel.app

UPI is instant. Ek Pal adds one calm pause before an impulse purchase. Say or type what you're about to buy, like “Swiggy 480”. Sarvam 105B reads the purchase, a simple deterministic rule sets the pause, and Sarvam's latest TTS model speaks a short coach line. Skip and the amount is marked in a virtual jar; pay anyway after the pause and it's logged without judgement. English and Hindi.

The jar is a commitment ledger, not a bank account. No UPI access, no real payments, no login, no database, no analytics. Voice is optional: if the mic or the voice service is unavailable, the text loop still works.

Built with Next.js, TypeScript, and Sarvam 105B, Dictate and TTS. It is deployed on Vercel; the production build is verified in a mobile-sized browser with a synthetic microphone, and a real-phone listening pass is next.
Repo: https://github.com/devbulchandani/ek-pal

Try it: https://ek-pal.vercel.app

@SarvamAI @SarvamForDevs #SarvamYearEndHackathon
```

**Instagram (caption; put the link in bio):**

```text
Day 2 of #SarvamYearEndHackathon — Ek Pal (एक पल) is live at the link in bio.

One calm pause before an impulse UPI spend. Say or type “Swiggy 480”: Sarvam 105B reads it, a simple rule sets the pause, and Sarvam's latest TTS model speaks a short coach line. Skip and the amount lands in a virtual jar; pay anyway after the pause and it's logged without judgement.

The jar is a commitment ledger, not a bank account. No UPI access, no real payments, no login. Voice is optional; the text loop always works. English + Hindi.

Built solo with Next.js and Sarvam 105B, Dictate and TTS. A real-phone listening pass is next.

@SarvamAI @SarvamForDevs #SarvamYearEndHackathon
```

The post link goes into the separate **Add a social post** form with the registered Luma email. Only submit a post that has actually been published.

## 5. Real-phone test script (pending)

Run this after the Vercel deployment is live (it is now). Use the phone on cellular data if possible. A screen recording is useful for the demo video.

1. Open **https://ek-pal.vercel.app** in Chrome on Android (and Safari on iPhone if available). Confirm the padlock/HTTPS, the home screen renders at the phone width without sideways scrolling, and the browser menu offers **Add to Home screen / Install app**. Install it and open from the icon; confirm it opens standalone.
2. Tap **Speak**, allow microphone access, and say “Swiggy pe 480 ka order”. Stop after 2–4 seconds. Wait for the transcript. Confirm it appears in the editable text box and that you can type in it. If the amount is missing from the transcript, edit it in. Do not expect a guessed amount.
3. Tap **Pause before you pay**. Confirm the coach text appears immediately (before or without audio), the rule says a 1-minute pause, and the amount is ₹480. Tap **Hear the pause** and listen: audio may take a few seconds; if it fails, the text note and buttons must still work.
4. Tap **Start the 1-minute pause**. Confirm **Pay anyway** is disabled and shows a countdown while **Skip & save ₹480** stays available. Wait for 00:00 and confirm **Pay anyway** unlocks; tap it, confirm the sheet says Ek Pal will not open a UPI app, tap **Yes, I'll pay**, and confirm the paid-after-pause receipt appears and the jar does not grow.
5. Repeat with a second ₹480 want. Start the pause, tap **Skip & save ₹480** immediately, confirm the saved receipt and jar reaches **₹960**; reload the page and confirm jar + counts persist.
6. Switch to **हिंदी**, enter “स्विगी पे 480 का ऑर्डर”, and submit. Confirm the coach line is in Devanagari, the Hindi voice plays after a tap, and starting + skipping updates the jar with the Hindi receipt.
7. Deny microphone permission in the browser's site settings, tap **Speak**, and confirm the message says permission is off and the text field still accepts and submits a purchase. Also try a purchase with no amount ("Swiggy only") and confirm it asks for the amount rather than guessing.
8. Note the phone, OS/browser versions, network, whether speech was transcribed cleanly, whether audio was audible, and any errors. Only after this passes should the build be called phone-verified.

## 6. Live-voice observations for the feedback draft (M4 input)

These are from real calls on 26 December; they are observations, not claims beyond this list. No preview identifiers are recorded here.

- English coach lines varied across calls, e.g. “You might enjoy savoring this meal slowly and mindfully when it arrives. You set a 1-minute pause; ₹480 is about 10% of your ₹5,000 goal.” and “You might enjoy taking a moment to check if you're truly hungry before placing the order. You set a 1-minute pause; ₹480 is about 10% of your ₹5,000 goal.” Both were in English script, warm, and around two sentences.
- Hindi coach lines were Devanagari, e.g. “कोई बात नहीं, आप अपनी सुविधा और बजट के अनुसार सोच-समझकर निर्णय ले सकते हैं। आपने 1 मिनट का पल तय किया है; ₹480 आपके ₹5,000 लक्ष्य का लगभग 10% है।” The Hindi TTS request used the separate Hindi voice configured on the server; playback worked in the local production build and on the retried production run.
- Dictate cleaned the synthetic Hinglish clip to **“Swiggy Pay 480 rupees K Order.”** (WebM) and **“Swiggy Pay ₹480 K ORDER.”** (M4A). Merchant and amount survived; “pe … ka” was Romanised as “Pay … K”. The UI lets the user edit before analysis; worth mentioning as a Hinglish code-mix quality note in the feedback draft.
- Route-reported voice latencies on 26 December: local production build 2,302 ms (English) and 4,058 ms (Hindi); Vercel production 3,615 ms (English), 3,323 ms (Hindi retry), 2,856 ms (Hindi curl) and 2,810 ms (Hindi direct browser fetch). Every successful response reported `warnings: []` and the latest model tier. The stalled first Hindi fetch was followed by a successful direct fetch and a successful retry; no root cause was established.
- No stable fallback TTS model is configured (`SARVAM_TTS_FALLBACK_MODEL` is blank), so a failed voice request returns a typed error and the UI shows text only. Do not claim fallback-model behaviour was live-tested.

## 7. Do not publish

- The preview TTS model identifier or version, voice IDs, or preview docs URL.
- API keys or `.env.local` / `.env.example` values.
- The registered Luma email, or any screenshot showing it.
- "We saved your money", "bank", "auto-save", "blocks UPI", or "phone-verified" before the phone test actually passes.
