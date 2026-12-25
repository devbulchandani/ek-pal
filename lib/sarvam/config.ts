export const SARVAM_BASE_URL = "https://api.sarvam.ai";
export const DEFAULT_CHAT_MODEL = "sarvam-105b-conversations";
export const DEFAULT_TTS_LANGUAGE = "en-IN";
export const DEFAULT_DICTATE_LANGUAGE = "en-IN";
export const DEFAULT_TTS_TIMEOUT_MS = 90_000;
export const MAX_TTS_TIMEOUT_MS = 110_000;
export const HARD_TTS_MAX_TEXT_CHARS = 500;

function envValue(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function getSarvamApiKey(): string | undefined {
  return envValue("SARVAM_API_KEY");
}

export function getChatModel(): string {
  return envValue("SARVAM_CHAT_MODEL") ?? DEFAULT_CHAT_MODEL;
}

/** Server-only. Never hardcode the preview model in tracked files. */
export function getTtsModel(): string | undefined {
  return envValue("SARVAM_TTS_MODEL");
}

export function getTtsFallbackModel(): string | undefined {
  return envValue("SARVAM_TTS_FALLBACK_MODEL");
}

/** Optional env override, kept safely inside the route's 120s duration. */
export function getTtsTimeoutMs(): number {
  const raw = envValue("SARVAM_TTS_TIMEOUT_MS");
  if (!raw) return DEFAULT_TTS_TIMEOUT_MS;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return DEFAULT_TTS_TIMEOUT_MS;
  return Math.min(MAX_TTS_TIMEOUT_MS, Math.max(5_000, parsed));
}

/** Never allow more than the preview model's 500-character request limit. */
export function getTtsMaxTextChars(): number {
  const raw = envValue("SARVAM_TTS_MAX_TEXT_CHARS");
  if (!raw) return HARD_TTS_MAX_TEXT_CHARS;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return HARD_TTS_MAX_TEXT_CHARS;
  return Math.min(HARD_TTS_MAX_TEXT_CHARS, Math.max(1, parsed));
}
