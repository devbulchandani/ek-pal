import { describe, expect, it } from "vitest";
import type { StorageLike } from "@/lib/storage";
import {
  createInitialSuggestionPrefs,
  formatSnoozeTime,
  isSuggestionSuppressed,
  loadSuggestionPrefs,
  resumeSuggestionPrefs,
  saveSuggestionPrefs,
  snoozeSuggestionPrefs,
  SUGGESTION_PREFS_STORAGE_KEY,
  SUGGESTION_SNOOZE_MS,
  withSuggestionsEnabled,
  type SuggestionPrefs,
} from "@/lib/suggestion-prefs";

const NOW = new Date(2026, 11, 28, 13, 0, 0).getTime();

class MemoryStorage implements StorageLike {
  private readonly map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}

describe("suggestion preferences", () => {
  it("defaults to on with no snooze", () => {
    expect(createInitialSuggestionPrefs()).toEqual({
      version: 1,
      enabled: true,
      snoozedUntil: null,
    });
  });

  it("loads defaults for missing, corrupt or invalid storage", () => {
    const storage = new MemoryStorage();
    expect(loadSuggestionPrefs(storage)).toEqual(createInitialSuggestionPrefs());

    storage.setItem(SUGGESTION_PREFS_STORAGE_KEY, "{bad json");
    expect(loadSuggestionPrefs(storage)).toEqual(createInitialSuggestionPrefs());

    storage.setItem(
      SUGGESTION_PREFS_STORAGE_KEY,
      JSON.stringify({ version: 2, enabled: false }),
    );
    expect(loadSuggestionPrefs(storage)).toEqual(createInitialSuggestionPrefs());

    // Older/partial v1 data gets the safe defaults via Zod.
    storage.setItem(
      SUGGESTION_PREFS_STORAGE_KEY,
      JSON.stringify({ version: 1 }),
    );
    expect(loadSuggestionPrefs(storage)).toEqual(createInitialSuggestionPrefs());
    expect(loadSuggestionPrefs(null)).toEqual(createInitialSuggestionPrefs());
  });

  it("round-trips preferences and survives blocked storage", () => {
    const storage = new MemoryStorage();
    const prefs: SuggestionPrefs = {
      version: 1,
      enabled: false,
      snoozedUntil: null,
    };
    expect(saveSuggestionPrefs(prefs, storage)).toBe(true);
    expect(loadSuggestionPrefs(storage)).toEqual(prefs);

    const broken: StorageLike = {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
      removeItem() {
        throw new Error("blocked");
      },
    };
    expect(loadSuggestionPrefs(broken)).toEqual(createInitialSuggestionPrefs());
    expect(saveSuggestionPrefs(prefs, broken)).toBe(false);
  });

  it("suppresses suggestions when off or inside an active snooze", () => {
    const prefs = createInitialSuggestionPrefs();
    expect(isSuggestionSuppressed(prefs, NOW)).toBe(false);
    expect(isSuggestionSuppressed(withSuggestionsEnabled(prefs, false), NOW)).toBe(
      true,
    );

    const snoozed = snoozeSuggestionPrefs(prefs, NOW);
    expect(snoozed.snoozedUntil).toBe(
      new Date(NOW + SUGGESTION_SNOOZE_MS).toISOString(),
    );
    expect(isSuggestionSuppressed(snoozed, NOW)).toBe(true);
    expect(
      isSuggestionSuppressed(snoozed, NOW + SUGGESTION_SNOOZE_MS - 1),
    ).toBe(true);
    expect(isSuggestionSuppressed(snoozed, NOW + SUGGESTION_SNOOZE_MS)).toBe(
      false,
    );
    expect(
      isSuggestionSuppressed({ ...snoozed, snoozedUntil: "not-a-date" }, NOW),
    ).toBe(false);
  });

  it("extends snooze and clears it on resume or re-enable", () => {
    const base = createInitialSuggestionPrefs();
    const snoozed = snoozeSuggestionPrefs(base, NOW);
    const later = snoozeSuggestionPrefs(snoozed, NOW + 60_000);
    expect(later.snoozedUntil).toBe(
      new Date(NOW + 60_000 + SUGGESTION_SNOOZE_MS).toISOString(),
    );
    expect(resumeSuggestionPrefs(later)).toEqual({
      version: 1,
      enabled: true,
      snoozedUntil: null,
    });

    const disabled = withSuggestionsEnabled(snoozed, false);
    expect(disabled.enabled).toBe(false);
    expect(isSuggestionSuppressed(disabled, NOW)).toBe(true);
    expect(withSuggestionsEnabled(disabled, true)).toEqual({
      version: 1,
      enabled: true,
      snoozedUntil: null,
    });
  });

  it("formats snooze times and tolerates missing or invalid dates", () => {
    const iso = new Date(NOW + SUGGESTION_SNOOZE_MS).toISOString();
    expect(formatSnoozeTime(iso, "en")).not.toBe("");
    expect(formatSnoozeTime(iso, "hi")).not.toBe("");
    expect(formatSnoozeTime(null, "en")).toBe("");
    expect(formatSnoozeTime("not-a-date", "en")).toBe("");
  });
});
