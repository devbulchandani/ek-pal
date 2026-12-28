"use client";

import { useSyncExternalStore } from "react";
import {
  createInitialSuggestionPrefs,
  loadSuggestionPrefs,
  resumeSuggestionPrefs,
  saveSuggestionPrefs,
  snoozeSuggestionPrefs,
  SUGGESTION_PREFS_STORAGE_KEY,
  withSuggestionsEnabled,
  type SuggestionPrefs,
} from "@/lib/suggestion-prefs";

/**
 * localStorage-backed external store for optional suggestion controls.
 * Server snapshot is the default-on state; after hydration the on-device
 * preference loads. Changing a preference never touches the ledger or memory.
 */
const SERVER_SNAPSHOT: SuggestionPrefs = createInitialSuggestionPrefs();
let cache: SuggestionPrefs | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): SuggestionPrefs {
  if (cache === null) cache = loadSuggestionPrefs();
  return cache;
}

function getServerSnapshot(): SuggestionPrefs {
  return SERVER_SNAPSHOT;
}

function emit(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== SUGGESTION_PREFS_STORAGE_KEY) return;
    cache = loadSuggestionPrefs();
    emit();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function update(
  updater: (prefs: SuggestionPrefs) => SuggestionPrefs,
): SuggestionPrefs {
  const next = updater(getSnapshot());
  cache = next;
  saveSuggestionPrefs(next);
  emit();
  return next;
}

export function useSuggestionPrefs(): SuggestionPrefs {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setSuggestionsEnabled(enabled: boolean): SuggestionPrefs {
  return update((prefs) => withSuggestionsEnabled(prefs, enabled));
}

export function snoozeSuggestions(): SuggestionPrefs {
  return update((prefs) => snoozeSuggestionPrefs(prefs, Date.now()));
}

export function showSuggestionsNow(): SuggestionPrefs {
  return update(resumeSuggestionPrefs);
}
