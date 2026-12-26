import type { Language } from "@/lib/types";

import {
  DEFAULT_DICTATE_LANGUAGE,
  DEFAULT_TTS_LANGUAGE,
} from "@/lib/sarvam/config";

function envValue(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

const LANGUAGE_CODES: Record<Language, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
  bn: "bn-IN",
};

/**
 * English is the only language whose code may be overridden by the generic
 * env setting. Every other UI language stays on its own native-script code so
 * Devanagari/Bengali coach lines are spoken in the matching language.
 */
export function ttsLanguageCode(language: Language): string {
  if (language === "en") {
    return envValue("SARVAM_TTS_LANGUAGE") ?? DEFAULT_TTS_LANGUAGE;
  }
  return LANGUAGE_CODES[language];
}

export function dictateLanguageCode(language: Language): string {
  if (language === "en") {
    return envValue("SARVAM_DICTATE_LANGUAGE") ?? DEFAULT_DICTATE_LANGUAGE;
  }
  return LANGUAGE_CODES[language];
}

/**
 * Speakers are optional overrides supplied through server-only env vars. If
 * unset, the request omits `speaker` and lets the configured model choose its
 * default instead of guessing a voice that may not belong to that model.
 */
export function speakerForLanguage(
  language: Language,
  tier: "latest" | "fallback",
): string | undefined {
  const suffix = language.toUpperCase();
  const specificName =
    tier === "latest"
      ? `SARVAM_TTS_SPEAKER_${suffix}`
      : `SARVAM_TTS_FALLBACK_SPEAKER_${suffix}`;
  const specific = envValue(specificName);
  if (specific) return specific;

  // SARVAM_TTS_SPEAKER is the English default for the latest model only.
  // Never assume an English voice is right for another language, and never
  // reuse the latest model's voice on the stable fallback model.
  if (tier === "latest" && language === "en") {
    return envValue("SARVAM_TTS_SPEAKER");
  }
  return undefined;
}
