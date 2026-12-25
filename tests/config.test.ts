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
  "SARVAM_TTS_FALLBACK_SPEAKER_EN",
  "SARVAM_TTS_FALLBACK_SPEAKER_HI",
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
    expect(speakerForLanguage("hi", "latest")).toBe("generic-default");

    vi.stubEnv("SARVAM_TTS_SPEAKER_EN", "english-specific");
    vi.stubEnv("SARVAM_TTS_SPEAKER_HI", "hindi-specific");
    expect(speakerForLanguage("en", "latest")).toBe("english-specific");
    expect(speakerForLanguage("hi", "latest")).toBe("hindi-specific");

    // Fallback models use different speaker names, so the generic latest
    // speaker is never forced onto them.
    expect(speakerForLanguage("en", "fallback")).toBeUndefined();
    vi.stubEnv("SARVAM_TTS_FALLBACK_SPEAKER_EN", "fallback-specific");
    expect(speakerForLanguage("en", "fallback")).toBe("fallback-specific");
  });

  it("uses env language defaults for English and keeps Hindi on hi-IN", () => {
    expect(ttsLanguageCode("en")).toBe("en-IN");
    expect(ttsLanguageCode("hi")).toBe("hi-IN");
    expect(dictateLanguageCode("en")).toBe("en-IN");

    vi.stubEnv("SARVAM_TTS_LANGUAGE", "hi-IN");
    vi.stubEnv("SARVAM_DICTATE_LANGUAGE", "hi-IN");
    expect(ttsLanguageCode("en")).toBe("hi-IN");
    expect(ttsLanguageCode("hi")).toBe("hi-IN");
    expect(dictateLanguageCode("en")).toBe("hi-IN");
  });
});
