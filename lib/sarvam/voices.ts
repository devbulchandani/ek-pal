import type { Language } from "@/lib/types";

import {
  DEFAULT_DICTATE_LANGUAGE,
  DEFAULT_TTS_LANGUAGE,
} from "@/lib/sarvam/config";

function envValue(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

/**
 * English/default requests use the env-configured language code; Hindi UI
 * requests stay on hi-IN so native-script coach lines are spoken as Hindi.
 */
export function ttsLanguageCode(language: Language): string {
  if (language === "hi") return "hi-IN";
  return envValue("SARVAM_TTS_LANGUAGE") ?? DEFAULT_TTS_LANGUAGE;
}

export function dictateLanguageCode(language: Language): string {
  if (language === "hi") return "hi-IN";
  return envValue("SARVAM_DICTATE_LANGUAGE") ?? DEFAULT_DICTATE_LANGUAGE;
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
  const suffix = language === "hi" ? "HI" : "EN";
  const specificName =
    tier === "latest"
      ? `SARVAM_TTS_SPEAKER_${suffix}`
      : `SARVAM_TTS_FALLBACK_SPEAKER_${suffix}`;
  const specific = envValue(specificName);
  if (specific) return specific;

  // SARVAM_TTS_SPEAKER is the default voice for the latest model only. The
  // stable fallback has different valid speaker names, so it is not reused there.
  if (tier === "latest") return envValue("SARVAM_TTS_SPEAKER");
  return undefined;
}
