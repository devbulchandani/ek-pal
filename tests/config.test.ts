import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getTtsMaxTextChars,
  getTtsTimeoutMs,
  MAX_TTS_TIMEOUT_MS,
} from "@/lib/sarvam/config";
import {
  dictateLanguageCode,
  speakerForLanguage,
  ttsLanguageCode,
} from "@/lib/sarvam/voices";

const KEYS = [
  "SARVAM_TTS_TIMEOUT_MS",
  "SARVAM_TTS_MAX_TEXT_CHARS",
  "SARVAM_TTS_SPEAKER",
  "SARVAM_TTS_SPEAKER_EN",
  "SARVAM_TTS_SPEAKER_HI",
  "SARVAM_TTS_SPEAKER_MR",
  "SARVAM_TTS_SPEAKER_BN",
  "SARVAM_TTS_FALLBACK_SPEAKER_EN",
  "SARVAM_TTS_FALLBACK_SPEAKER_HI",
  "SARVAM_TTS_FALLBACK_SPEAKER_MR",
  "SARVAM_TTS_FALLBACK_SPEAKER_BN",
  "SARVAM_TTS_LANGUAGE",
  "SARVAM_DICTATE_LANGUAGE",
] as const;

beforeEach(() => {
  for (const key of KEYS) vi.stubEnv(key, "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("voice env configuration", () => {
  it("defaults to a 90-second timeout and a 500-character ceiling", () => {
    expect(getTtsTimeoutMs()).toBe(90_000);
    expect(getTtsMaxTextChars()).toBe(500);
  });

  it("reads tuning env vars and clamps them safely", () => {
    vi.stubEnv("SARVAM_TTS_TIMEOUT_MS", "30000");
    expect(getTtsTimeoutMs()).toBe(30_000);
    vi.stubEnv("SARVAM_TTS_TIMEOUT_MS", "1000");
    expect(getTtsTimeoutMs()).toBe(5_000);
    vi.stubEnv("SARVAM_TTS_TIMEOUT_MS", "999999");
    expect(getTtsTimeoutMs()).toBe(MAX_TTS_TIMEOUT_MS);
    vi.stubEnv("SARVAM_TTS_TIMEOUT_MS", "not-a-number");
    expect(getTtsTimeoutMs()).toBe(90_000);

    vi.stubEnv("SARVAM_TTS_MAX_TEXT_CHARS", "120");
    expect(getTtsMaxTextChars()).toBe(120);
    vi.stubEnv("SARVAM_TTS_MAX_TEXT_CHARS", "9000");
    expect(getTtsMaxTextChars()).toBe(500);
    vi.stubEnv("SARVAM_TTS_MAX_TEXT_CHARS", "0");
    expect(getTtsMaxTextChars()).toBe(1);
    vi.stubEnv("SARVAM_TTS_MAX_TEXT_CHARS", "NaN");
    expect(getTtsMaxTextChars()).toBe(500);
  });

  it("applies generic and per-language speaker precedence", () => {
    expect(speakerForLanguage("en", "latest")).toBeUndefined();
    vi.stubEnv("SARVAM_TTS_SPEAKER", "generic-default");
    expect(speakerForLanguage("en", "latest")).toBe("generic-default");
    // The generic default is an English voice and must never leak onto other
    // languages or onto the stable fallback model.
    expect(speakerForLanguage("hi", "latest")).toBeUndefined();
    expect(speakerForLanguage("mr", "latest")).toBeUndefined();
    expect(speakerForLanguage("bn", "latest")).toBeUndefined();

    vi.stubEnv("SARVAM_TTS_SPEAKER_EN", "english-specific");
    vi.stubEnv("SARVAM_TTS_SPEAKER_HI", "hindi-specific");
    vi.stubEnv("SARVAM_TTS_SPEAKER_MR", "marathi-specific");
    vi.stubEnv("SARVAM_TTS_SPEAKER_BN", "bengali-specific");
    expect(speakerForLanguage("en", "latest")).toBe("english-specific");
    expect(speakerForLanguage("hi", "latest")).toBe("hindi-specific");
    expect(speakerForLanguage("mr", "latest")).toBe("marathi-specific");
    expect(speakerForLanguage("bn", "latest")).toBe("bengali-specific");

    // Fallback models use different speaker names, so the generic latest
    // speaker is never forced onto them.
    expect(speakerForLanguage("en", "fallback")).toBeUndefined();
    vi.stubEnv("SARVAM_TTS_FALLBACK_SPEAKER_EN", "fallback-specific");
    expect(speakerForLanguage("en", "fallback")).toBe("fallback-specific");
    expect(speakerForLanguage("mr", "fallback")).toBeUndefined();
    vi.stubEnv("SARVAM_TTS_FALLBACK_SPEAKER_MR", "fallback-mr");
    expect(speakerForLanguage("mr", "fallback")).toBe("fallback-mr");
  });

  it("uses env language defaults for English and keeps native codes for other languages", () => {
    expect(ttsLanguageCode("en")).toBe("en-IN");
    expect(ttsLanguageCode("hi")).toBe("hi-IN");
    expect(ttsLanguageCode("mr")).toBe("mr-IN");
    expect(ttsLanguageCode("bn")).toBe("bn-IN");
    expect(dictateLanguageCode("en")).toBe("en-IN");
    expect(dictateLanguageCode("hi")).toBe("hi-IN");
    expect(dictateLanguageCode("mr")).toBe("mr-IN");
    expect(dictateLanguageCode("bn")).toBe("bn-IN");

    vi.stubEnv("SARVAM_TTS_LANGUAGE", "hi-IN");
    vi.stubEnv("SARVAM_DICTATE_LANGUAGE", "hi-IN");
    expect(ttsLanguageCode("en")).toBe("hi-IN");
    expect(ttsLanguageCode("hi")).toBe("hi-IN");
    expect(ttsLanguageCode("mr")).toBe("mr-IN");
    expect(ttsLanguageCode("bn")).toBe("bn-IN");
    expect(dictateLanguageCode("en")).toBe("hi-IN");
  });
});
