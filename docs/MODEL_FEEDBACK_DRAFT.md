# Model feedback draft — Ek Pal Voice Lab

> **Draft only — not submitted by the agent.** This is for the human to listen, rate, edit if needed, and paste into the official product-feedback form: https://tally.so/r/EqK2bo. The agent has not opened or submitted that form and does not claim the feedback-form points until it is accepted.

**Model reference:** Sarvam's latest TTS model.
**Environment:** https://ek-pal.vercel.app/lab (production)
**Run:** 27 December 2026, ~15:04 IST · 13 fixed cases: 12 live TTS requests + 1 local request-validation case
**Evidence:** `docs/evidence/voice-lab-2026-12-27.json` · `docs/screenshots/lab.png` · `docs/screenshots/lab-case.png`

## What the human still needs to do

1. Open the live `/lab` on a phone or desktop in Chrome/Safari. The 13 recorded results from the agent's headless run are not in your browser (the lab stores results, ratings and notes in `localStorage` per browser). Click **Run untested (13)** once; that sends the 12 live cases and checks the 501-character case locally. Audio controls appear on each generated clip. Listen to all 12 clips and rate each 1–5 with notes in the lab (or edit the ratings below).
2. Use **Export feedback → Copy Markdown** in `/lab` to regenerate this draft with your listening ratings and notes.
3. Paste the result into the official Tally form. Edit for clarity and add anything you heard that is not in this draft. Replace or remove any internal wording that would not make sense to Sarvam.
4. Check before submitting: no preview model name/version, no voice IDs, no preview docs URL, no API key, no registered email in your pasted feedback or attached files.
5. Record the submission date/time and whether it was accepted.

Listening pass status: **not done** — ratings are intentionally "not rated". The technical run below does not judge pronunciation or emotional effect.

## Headline observations (technical run)

- **12 of 12 live cases returned HTTP 200** on the latest voice tier in one sequential run (50 s wall clock for the full 13-case batch). Every clip arrived as a playable WAV (12 audio elements, `readyState 4`); browser-reported durations ranged from about 5.2 s to 37.5 s.
- **No upstream warnings** were returned for any of the 12 live cases (`warnings: []`). The app now passes through upstream warnings instead of swallowing them.
- **Route-reported latency** for generated clips: **1,231 ms min / 2,139 ms median / 4,111 ms max**. The longest clip (the exact 500-character case) was 4,111 ms at the route and about 37.5 s of audio.
- **Both special directions were accepted without warnings**: the emotion-tagged `<happy>…</happy>` case and the sound-tagged `[SIGH]` case returned 200. Whether the tags changed the delivery as intended needs a human listen.
- **Native-script lines** were generated for Hindi (3 cases), Marathi (1) and Bengali (2); ₹ amounts and percentages were included in several cases. Script and number pronunciation need a human listen.
- **Boundary:** the exact **500-character** text was accepted (HTTP 200, WAV, no warnings). A **501-character** request was rejected before any upstream call with **HTTP 400 `INVALID_INPUT`** (request-schema cap). The route's separate `TEXT_TOO_LONG` 422 path applies only when the server is configured with a lower `SARVAM_TTS_MAX_TEXT_CHARS`; that path is covered by mocked unit tests, not by a live call.
- **No timeouts, 5xx, 429s or fallback-tier clips** occurred in this run. All 12 used the latest tier.
- **Audio was not listened to by the agent.** The agent checked that all 12 WAVs loaded in headless Chrome and that the first clip (`amount-numbers`, 11.36 s) played past 1.5 s; this is playback verification, not a quality rating.

## Other model/product notes from earlier milestones (optional; label clearly if included)

- **Dictate (separate from the preview voice):** a synthetic Hinglish clip was transcribed as “Swiggy Pay 480 rupees K Order.” (WebM) and “Swiggy Pay ₹480 K ORDER.” (M4A). Merchant and amount survived; “pe … ka” came back as “Pay … K”. The app keeps the transcript editable before analysis.
- **Earlier voice-fetch stall:** on 26 December, one Hindi voice fetch in headless Chrome stayed pending while the UI moved to its text-only fallback; a retry and a direct fetch of the same line returned 200. No stall occurred in the 27 December Voice Lab batch.
- **Tag usage in the app:** the normal coach line does not use emotion or sound tags; this lab run was the first live check of `<happy>` and `[SIGH]` in the preview voice.

## Auto-generated Voice Lab export

_This section is reproduced verbatim from the lab's “Feedback draft preview” after the live run. Ratings are not filled yet._

---

# Voice Lab feedback — Sarvam's latest TTS model

Generated: 27 Dec 2026, 3:04 pm IST
App: Ek Pal Voice Lab (`/lab`)
Model reference: Sarvam's latest TTS model (preview access; model and voice identifiers omitted)
Status: 13 of 13 cases checked · 12 clips generated · 1 expected validation rejection(s) · 0 unexpected failure(s) · 0 warning(s)

Latency is the route-reported figure for generated clips. Ratings are a 1–5 human listening score; “not rated” means the clip still needs a listen.

## Summary

| Metric | Value |
|---|---|
| Cases checked | 13 / 13 (12 live cases + 1 local validation case) |
| Live cases attempted | 12 / 12 |
| Clips generated | 12 |
| Unexpected failures | 0 |
| Expected validation rejections | 1 |
| Warnings reported | 0 |
| Latency (min / median / max) | 1,231 ms / 2,139 ms / 4,111 ms |
| Ratings | not rated yet (human listening pass pending) |

## Case results

### 01. Amounts and percentages

- **Case ID:** `amount-numbers`
- **Focus:** Amount + number pronunciation
- **Language:** English (en-IN)
- **Expected:** live audio
- **Characters in text:** 102
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 3,058 ms
- **Request ID:** `20261227_020fcdf8-7b66-4879-8a05-9f3d161ecc56`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 489 KB WAV (5,01,020 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
Your ₹480 order is about 10% of your ₹5,000 goal. A ₹1,00,000 purchase would take a much longer pause.
```

### 02. Indian brand names

- **Case ID:** `brand-names`
- **Focus:** Brand names
- **Language:** English (en-IN)
- **Expected:** live audio
- **Characters in text:** 102
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 1,873 ms
- **Request ID:** `20261227_b5bd0a0f-cd36-4d6b-acc7-a711e1aeaefd`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 365 KB WAV (3,74,012 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
Swiggy, Zomato, Blinkit, Myntra and PhonePe are all one tap away. Take a breath before the next order.
```

### 03. Native-script Hindi

- **Case ID:** `hindi-native`
- **Focus:** Native-script Hindi
- **Language:** Hindi (hi-IN)
- **Expected:** live audio
- **Characters in text:** 86
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 2,232 ms
- **Request ID:** `20261227_1c8dcebc-a1c3-433a-8337-149a1695bc6e`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 248 KB WAV (2,54,060 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
आप आराम से इस खर्च के बारे में सोच सकते हैं। यह एक चाहत है, और इसमें कोई गलती नहीं है।
```

### 04. Hinglish UI, Hindi audio

- **Case ID:** `hinglish-ui-hindi-audio`
- **Focus:** Hinglish UI mapped to Hindi audio
- **Language:** Hindi (hi-IN)
- **Expected:** live audio
- **UI copy under test:** “Ek pal ruko, phir soch ke kharche karo.”
- **Characters in text:** 85
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 1,231 ms
- **Request ID:** `20261227_f102a490-6b58-4aa6-8866-5fde96e30c1d`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 283 KB WAV (2,89,340 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
एक पल रुकिए, फिर सोचकर खर्च कीजिए। यह खरीद आपकी ज़रूरत से ज़्यादा इच्छा जैसी लगती है।
```

### 05. Emotion tag: happy

- **Case ID:** `emotion-tag-happy`
- **Focus:** One emotion tag
- **Language:** English (en-IN)
- **Expected:** live audio
- **Characters in text:** 89
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 1,635 ms
- **Request ID:** `20261227_ed14987d-1d4a-4ae5-bdc9-22f5e82cdb08`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 335 KB WAV (3,43,142 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
<happy>You paused before paying and kept ₹480 for your goal.</happy> That is a quiet win.
```

### 06. Sound tag: sigh

- **Case ID:** `sound-tag-sigh`
- **Focus:** One sound tag
- **Language:** English (en-IN)
- **Expected:** live audio
- **Characters in text:** 80
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 1,286 ms
- **Request ID:** `20261227_839aaee6-96d9-473e-8f7d-04a20115cc1c`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 224 KB WAV (2,29,364 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
[SIGH] That delivery order can wait a minute. Take a slow breath before you pay.
```

### 07. Two-sentence emotional line

- **Case ID:** `two-sentence-emotional`
- **Focus:** Two-sentence emotional line
- **Language:** English (en-IN)
- **Expected:** live audio
- **Characters in text:** 85
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 3,037 ms
- **Request ID:** `20261227_dac4ea33-25a8-4b30-9c52-a12eb4b7c841`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 283 KB WAV (2,89,340 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
It's okay to want nice things. You are not bad with money, you just needed one pause.
```

### 08. Exactly 500 characters

- **Case ID:** `boundary-500`
- **Focus:** 500-character boundary
- **Language:** English (en-IN)
- **Expected:** live audio
- **Characters in text:** 500
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 4,111 ms
- **Request ID:** `20261227_e25b6f4e-c32d-46b7-b9ec-065781b51a2b`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 1,613 KB WAV (16,52,030 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
A calm pause before you pay is a small act of care. Ask yourself one simple question: is this a need, a want, or just a habit? If it is a want, you can still choose it. You are not saying no to yourself; you are giving yourself a moment to decide. The jar is no punishment. It is a record of the times you paused, and that is worth more than any single order. You can begin again tomorrow. Nothing here is a race now. You are allowed to slow down. If you still want it, you can pay with a clear mind.
```

### 09. Marathi coach line

- **Case ID:** `marathi-coach`
- **Focus:** Marathi with ₹ and percentages
- **Language:** Marathi (mr-IN)
- **Expected:** live audio
- **Characters in text:** 157
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 2,981 ms
- **Request ID:** `20261227_77f14fa4-dd56-4938-9445-b33c7e54b42b`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 617 KB WAV (6,31,556 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
तुमच्या निवडीचा आदर करत, हा क्षण शांतपणे अनुभवा. रात्री उशिराच्या जेवणासाठी तुम्ही 10 मिनिटांचा पल ठरवला आहे; ₹480 तुमच्या ₹5,000 लक्ष्याच्या सुमारे 10% आहे.
```

### 10. Bengali coach line

- **Case ID:** `bengali-coach`
- **Focus:** Bengali with ₹ and percentages
- **Language:** Bengali (bn-IN)
- **Expected:** live audio
- **Characters in text:** 155
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 3,180 ms
- **Request ID:** `20261227_25e3612f-38e8-438a-9a6c-9efe5af47192`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 689 KB WAV (7,05,644 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
একটু শান্ত হয়ে ভাবুন, এই খরচটি আপনার কাছে কতটা জরুরি। রাতের খাবারের অর্ডারের জন্য আপনি 10 মিনিটের বিরতি ঠিক করেছেন; ₹480 আপনার ₹5,000 লক্ষ্যের প্রায় 10%।
```

### 11. Hindi goal impact

- **Case ID:** `hindi-goal-number`
- **Focus:** Hindi amounts and percentages
- **Language:** Hindi (hi-IN)
- **Expected:** live audio
- **Characters in text:** 87
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 1,663 ms
- **Request ID:** `20261227_43cf9e7c-ea41-4662-8e31-a9d74b1b891f`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 341 KB WAV (3,49,316 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
यह खरीद ₹480 की है, जो आपके ₹5,000 के लक्ष्य का लगभग 10% है। थोड़ा रुकिए, फिर तय कीजिए।
```

### 12. Bengali weekly recap

- **Case ID:** `bengali-recap`
- **Focus:** Bengali recap copy
- **Language:** Bengali (bn-IN)
- **Expected:** live audio
- **Characters in text:** 94
- **Result:** Audio generated
- **HTTP status:** 200 · **Latency:** 2,046 ms
- **Request ID:** `20261227_1fdbf9bc-1c8c-47cf-a1b8-b81883be1b7c`
- **Warnings:** none
- **Voice tier:** latest
- **Audio:** 438 KB WAV (4,48,100 bytes)
- **Rating:** not rated
- **Listening notes:** —
- **Text sent:**

```text
গত 7 দিন: 2 বার থেমেছেন, 2 বার ছেড়েছেন, জারে ₹960 লেখা আছে। সবচেয়ে বেশি ছাড়া: ফুড ডেলিভারি।
```

### 13. Over the limit: 501 characters

- **Case ID:** `over-500-validation`
- **Focus:** Over-limit rejection
- **Language:** English (en-IN)
- **Expected:** local rejection (INVALID_INPUT)
- **Note:** Expected: rejected by /api/voice before any upstream request, with HTTP 400 and INVALID_INPUT (the 500-character request schema cap). This case uses no live voice call.
- **Characters in text:** 501
- **Result:** Rejected locally as expected
- **HTTP status:** 400 · **Latency:** 299 ms
- **Request ID:** not returned
- **Warnings:** none
- **Error:** `INVALID_INPUT` — Check the "text" field and try again.
- **Rating:** not applicable (local validation case)
- **Text sent:**

```text
A calm pause before you pay is a small act of care. Ask yourself one simple question: is this a need, a want, or just a habit? If it is a want, you can still choose it. You are not saying no to yourself; you are giving yourself a moment to decide. The jar is no punishment. It is a record of the times you paused, and that is worth more than any single order. You can begin again tomorrow. Nothing here is a race now. You are allowed to slow down. If you still want it, you can pay with a clear mind.!
```

## Auto-captured failures and warnings

- No unexpected failures or upstream warnings were recorded.

Only public-safe fields are exported: case text, status, HTTP code, latency, request ID, warnings, rating and notes. Audio bytes, voice IDs and the model identifier stay out of this draft.

---

## Suggested questions for the Sarvam team

- Are `<happy>` and `[SIGH]` meant to work in every supported language, or only in English? We only tested them in English.
- Any guidance for Indian brand names and ₹ amounts (for example “₹1,00,000”, “PhonePe”, “Myntra”)? A human listen will tell us whether these were spoken clearly.
- Should we expect `warnings` for a valid but ignored tag? Our tagged cases returned no warnings; if a tag was silently ignored, we would not know from the response.
- Is roughly 1.2–4.1 s route latency for 5–37 s clips in line with expectations? The 500-character English text produced a clip of about 37.5 s; is sentence-level chunking preferred for long pauses?
- What is the best way to report a bad pronunciation or a tag that did not take effect — request ID + text + timestamp, or a different format?

## Human rating sheet (optional quick view)

| # | Case | Language | Rating (1–5) | Notes |
|---|---|---|---|---|
| 01 | Amounts and percentages | English | _pending_ | |
| 02 | Indian brand names | English | _pending_ | |
| 03 | Native-script Hindi | Hindi | _pending_ | |
| 04 | Hinglish UI, Hindi audio | Hindi | _pending_ | |
| 05 | Emotion tag: happy | English | _pending_ | |
| 06 | Sound tag: sigh | English | _pending_ | |
| 07 | Two-sentence emotional line | English | _pending_ | |
| 08 | Exactly 500 characters | English | _pending_ | |
| 09 | Marathi coach line | Marathi | _pending_ | |
| 10 | Bengali coach line | Bengali | _pending_ | |
| 11 | Hindi goal impact | Hindi | _pending_ | |
| 12 | Bengali weekly recap | Bengali | _pending_ | |

(Validation case 13 is not rated.)

Private-preview hygiene reminder: do not add the preview model name/version, voice IDs, preview documentation URL, API key, or your registered email to this document or to the Tally submission.
