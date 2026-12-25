#!/usr/bin/env node
/**
 * Manual, credit-conscious live smoke test. Not imported by the app or tests.
 *
 *   pnpm smoke        (runs: node scripts/smoke-sarvam.mjs --live)
 *
 * At most three upstream calls, one each:
 *   1. Sarvam 105B chat completion (JSON extraction)
 *   2. Sarvam's latest TTS model, configured only through SARVAM_TTS_MODEL
 *   3. Dictate, using the TTS clip when available (otherwise a silent 0.5s WAV)
 *
 * It never prints the API key or TTS model identifier.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const LIVE = process.argv.includes("--live");
const BASE_URL = "https://api.sarvam.ai";
const ENV_PATH = resolve(process.cwd(), ".env.local");
const CATEGORIES = [
  "food_delivery",
  "quick_commerce",
  "cafe",
  "groceries",
  "shopping",
  "entertainment",
  "travel",
  "health",
  "bills",
  "other",
];
const KINDS = ["need", "want", "habit"];

function loadEnvLocal() {
  let raw = "";
  try {
    raw = readFileSync(ENV_PATH, "utf8");
  } catch {
    return;
  }
  for (const line of raw.split(/\r?\n/)) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!match) continue;
    const [, name, rawValue] = match;
    if (!name || process.env[name] !== undefined) continue;
    let value = rawValue ?? "";
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[name] = value.trim();
  }
}

function silentWav(seconds = 0.5) {
  const sampleRate = 8000;
  const sampleCount = Math.floor(sampleRate * seconds);
  const dataSize = sampleCount * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write("RIFF", 0, "ascii");
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8, "ascii");
  buffer.write("fmt ", 12, "ascii");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36, "ascii");
  buffer.writeUInt32LE(dataSize, 40);
  return buffer;
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function requestId(response, body) {
  return (
    response.headers.get("x-request-id") ??
    body?.request_id ??
    body?.error?.request_id ??
    null
  );
}

async function run() {
  if (!LIVE) {
    console.log(
      "Manual live smoke is intentionally opt-in. Run `pnpm smoke` when your key is in .env.local. No calls made.",
    );
    return 0;
  }

  loadEnvLocal();
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    console.error(
      "SARVAM_API_KEY is missing in .env.local. No live calls were made.",
    );
    return 2;
  }

  const chatModel =
    process.env.SARVAM_CHAT_MODEL?.trim() || "sarvam-105b-conversations";
  const ttsModel = process.env.SARVAM_TTS_MODEL?.trim();
  const ttsLanguage = process.env.SARVAM_TTS_LANGUAGE?.trim() || "en-IN";
  const dictateLanguage =
    process.env.SARVAM_DICTATE_LANGUAGE?.trim() || "en-IN";
  const parsedTtsTimeout = Number.parseInt(
    process.env.SARVAM_TTS_TIMEOUT_MS?.trim() || "90000",
    10,
  );
  const ttsTimeoutMs = Number.isFinite(parsedTtsTimeout)
    ? Math.min(110_000, Math.max(5_000, parsedTtsTimeout))
    : 90_000;
  const failures = [];
  let audioBuffer = null;

  // 1) Sarvam 105B — exactly one completion.
  {
    const started = Date.now();
    try {
      const response = await fetch(`${BASE_URL}/v2/chat/completions`, {
        method: "POST",
        headers: {
          "api-subscription-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: chatModel,
          temperature: 0.2,
          max_tokens: 350,
          messages: [
            {
              role: "system",
              content:
                `You are the reading layer for Ek Pal. Return ONLY one JSON object with keys merchant, amountPaise, category, kind, reason, coachLine, confidence. amountPaise is integer paise or null; never guess. category is one of ${CATEGORIES.join(", ")}. kind is need, want or habit. Do not compute a pause length.`,
            },
            {
              role: "user",
              content: JSON.stringify({
                purchase: "Swiggy pe 480 ka order",
                uiLanguage: "English",
                localHour: 14,
                goalRupees: 5000,
              }),
            },
          ],
        }),
        signal: AbortSignal.timeout(25_000),
      });
      const body = await readJson(response);
      const id = requestId(response, body);
      const latency = Date.now() - started;
      if (!response.ok) {
        console.log(
          `chat: FAILED — HTTP ${response.status} in ${latency}ms (requestId=${id ?? "none"})`,
        );
        failures.push("chat");
      } else {
        const content = body?.choices?.[0]?.message?.content;
        let parsed = null;
        if (typeof content === "string") {
          const start = content.indexOf("{");
          const end = content.lastIndexOf("}");
          if (start >= 0 && end > start) {
            try {
              parsed = JSON.parse(content.slice(start, end + 1));
            } catch {
              parsed = null;
            }
          }
        }
        const validShape =
          parsed !== null &&
          typeof parsed === "object" &&
          typeof parsed.merchant === "string" &&
          parsed.merchant.trim().length > 0 &&
          (parsed.amountPaise === null ||
            (Number.isInteger(parsed.amountPaise) && parsed.amountPaise > 0)) &&
          CATEGORIES.includes(parsed.category) &&
          KINDS.includes(parsed.kind) &&
          typeof parsed.reason === "string" &&
          parsed.reason.trim().length > 0 &&
          typeof parsed.coachLine === "string" &&
          parsed.coachLine.trim().length > 0 &&
          typeof parsed.confidence === "number" &&
          parsed.confidence >= 0 &&
          parsed.confidence <= 1;
        if (!parsed || !validShape) {
          console.log(
            `chat: HTTP 200 in ${latency}ms but the reply did not match the expected JSON shape (requestId=${id ?? "none"})`,
          );
          failures.push("chat");
        } else {
          console.log(
            `chat: OK in ${latency}ms (requestId=${id ?? "none"}) — merchant=${String(parsed.merchant)}, amountPaise=${String(parsed.amountPaise)}, category=${String(parsed.category)}, kind=${String(parsed.kind)}`,
          );
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.name : "error";
      console.log(`chat: FAILED — ${message} after ${Date.now() - started}ms`);
      failures.push("chat");
    }
  }

  // 2) TTS — exactly one request to the env-configured latest model.
  if (!ttsModel) {
    console.log(
      "tts: SKIPPED — SARVAM_TTS_MODEL is empty in .env.local. No TTS call made.",
    );
  } else {
    const started = Date.now();
    try {
      const payload = {
        text: "Ek Pal. Take one small pause before you pay.",
        language_code: ttsLanguage,
        model: ttsModel,
      };
      const speaker =
        process.env.SARVAM_TTS_SPEAKER_EN?.trim() ||
        process.env.SARVAM_TTS_SPEAKER?.trim();
      if (speaker) payload.speaker = speaker;

      const response = await fetch(`${BASE_URL}/text-to-speech`, {
        method: "POST",
        headers: {
          "api-subscription-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(ttsTimeoutMs),
      });
      const body = await readJson(response);
      const id = requestId(response, body);
      const latency = Date.now() - started;
      const base64 = body?.audios?.[0];
      if (!response.ok || typeof base64 !== "string" || base64.length === 0) {
        console.log(
          `tts: FAILED — ${response.ok ? "missing audio" : `HTTP ${response.status}`} in ${latency}ms (requestId=${id ?? "none"})`,
        );
        failures.push("tts");
      } else {
        audioBuffer = Buffer.from(base64, "base64");
        const outputPath = "/tmp/ekpal-smoke-voice.wav";
        writeFileSync(outputPath, audioBuffer);
        console.log(
          `tts: OK in ${latency}ms (requestId=${id ?? "none"}) — ${audioBuffer.length} bytes of audio written to ${outputPath} (ignored temp file; not part of the app)`,
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.name : "error";
      console.log(`tts: FAILED — ${message} after ${Date.now() - started}ms`);
      failures.push("tts");
    }
  }

  // 3) Dictate — exactly one clip request.
  {
    const started = Date.now();
    const usingTtsAudio = Boolean(audioBuffer && audioBuffer.length > 44);
    const clip = audioBuffer ?? silentWav();
    try {
      const form = new FormData();
      form.append("file", new Blob([clip], { type: "audio/wav" }), "smoke.wav");
      form.append("language_code", dictateLanguage);
      form.append("mode", "codemix");
      form.append(
        "vocabulary",
        JSON.stringify([{ word: "Swiggy", sounds_like: ["swiggy"] }]),
      );

      const response = await fetch(`${BASE_URL}/v2/dictate`, {
        method: "POST",
        headers: { "api-subscription-key": apiKey },
        body: form,
        signal: AbortSignal.timeout(60_000),
      });
      const body = await readJson(response);
      const id = requestId(response, body);
      const latency = Date.now() - started;
      if (!response.ok) {
        console.log(
          `dictate: FAILED — HTTP ${response.status} in ${latency}ms (requestId=${id ?? "none"})`,
        );
        failures.push("dictate");
      } else {
        const text = typeof body?.text === "string" ? body.text.trim() : "";
        console.log(
          `dictate: OK in ${latency}ms (requestId=${id ?? "none"}) using ${usingTtsAudio ? "the TTS clip" : "a 0.5s silent WAV"} — text=${text ? JSON.stringify(text.slice(0, 200)) : "(empty; endpoint reachable)"}`,
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.name : "error";
      console.log(
        `dictate: FAILED — ${message} after ${Date.now() - started}ms`,
      );
      failures.push("dictate");
    }
  }

  console.log(
    failures.length === 0
      ? "Smoke finished: every attempted call succeeded. No calls were retried."
      : `Smoke finished with failures: ${failures.join(", ")}. No calls were retried.`,
  );
  return failures.length === 0 ? 0 : 1;
}

process.exitCode = await run();
