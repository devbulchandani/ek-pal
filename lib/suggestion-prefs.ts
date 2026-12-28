import { z } from "zod";
import { languageLocale } from "@/lib/i18n";
import type { StorageLike } from "@/lib/storage";
import type { Language } from "@/lib/types";

export const SUGGESTION_PREFS_STORAGE_KEY = "ekpal.prefs.v1";
export const SUGGESTION_SNOOZE_MS = 4 * 60 * 60 * 1000;

/**
 * Local-only controls for optional savings suggestions. Kept separate from
 * ekpal.memory.v1 so "Forget all memory" does not silently switch suggestions
 * back on, and Reset jar never touches these preferences.
 */
export const SuggestionPrefsSchema = z.object({
  version: z.literal(1),
  enabled: z.boolean().default(true),
  snoozedUntil: z.iso.datetime().nullable().default(null),
});
export type SuggestionPrefs = z.infer<typeof SuggestionPrefsSchema>;

export function createInitialSuggestionPrefs(): SuggestionPrefs {
  return { version: 1, enabled: true, snoozedUntil: null };
}

function browserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadSuggestionPrefs(
  storage: StorageLike | null = browserStorage(),
): SuggestionPrefs {
  if (!storage) return createInitialSuggestionPrefs();
  try {
    const raw = storage.getItem(SUGGESTION_PREFS_STORAGE_KEY);
    if (!raw) return createInitialSuggestionPrefs();
    const validated = SuggestionPrefsSchema.safeParse(JSON.parse(raw));
    if (!validated.success) return createInitialSuggestionPrefs();
    return validated.data;
  } catch {
    return createInitialSuggestionPrefs();
  }
}

export function saveSuggestionPrefs(
  prefs: SuggestionPrefs,
  storage: StorageLike | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(SUGGESTION_PREFS_STORAGE_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}

/** True while suggestions are switched off or inside an active snooze. */
export function isSuggestionSuppressed(
  prefs: SuggestionPrefs,
  nowMs: number,
): boolean {
  if (!prefs.enabled) return true;
  if (!prefs.snoozedUntil) return false;
  const until = Date.parse(prefs.snoozedUntil);
  return Number.isFinite(until) && until > nowMs;
}

export function snoozeSuggestionPrefs(
  prefs: SuggestionPrefs,
  nowMs: number,
): SuggestionPrefs {
  return {
    ...prefs,
    snoozedUntil: new Date(nowMs + SUGGESTION_SNOOZE_MS).toISOString(),
  };
}

export function resumeSuggestionPrefs(
  prefs: SuggestionPrefs,
): SuggestionPrefs {
  return { ...prefs, snoozedUntil: null };
}

export function withSuggestionsEnabled(
  prefs: SuggestionPrefs,
  enabled: boolean,
): SuggestionPrefs {
  return {
    ...prefs,
    enabled,
    snoozedUntil: enabled ? null : prefs.snoozedUntil,
  };
}

export function formatSnoozeTime(
  snoozedUntil: string | null,
  language: Language,
): string {
  if (!snoozedUntil) return "";
  const date = new Date(snoozedUntil);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(languageLocale(language), {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  } catch {
    return date.toLocaleTimeString();
  }
}
