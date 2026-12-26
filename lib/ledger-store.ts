"use client";

import { useSyncExternalStore } from "react";
import {
  createInitialState,
  loadState,
  resetState,
  saveState,
  STORAGE_KEY,
} from "@/lib/storage";
import {
  DEFAULT_GOAL_PAISE,
  LedgerStateSchema,
  type Language,
  type LedgerState,
} from "@/lib/types";

/**
 * A tiny external store around localStorage. useSyncExternalStore gives us a
 * stable server snapshot (no hydration mismatch) and then the real local jar
 * after hydration, including cross-tab updates.
 */
const SERVER_SNAPSHOT: LedgerState = createInitialState();
let cache: LedgerState | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): LedgerState {
  if (cache === null) cache = loadState();
  return cache;
}

function getServerSnapshot(): LedgerState {
  return SERVER_SNAPSHOT;
}

function emit(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cache = loadState();
    emit();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function useLedgerState(): LedgerState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function commitLedgerState(next: LedgerState): void {
  cache = next;
  saveState(next);
  emit();
}

export function resetLedgerState(
  language: Language,
  keepGoalPaise: number = DEFAULT_GOAL_PAISE,
): LedgerState {
  const parsedGoal = LedgerStateSchema.shape.goalPaise.safeParse(keepGoalPaise);
  const fresh: LedgerState = {
    ...resetState(),
    language,
    goalPaise: parsedGoal.success ? parsedGoal.data : DEFAULT_GOAL_PAISE,
  };
  cache = fresh;
  saveState(fresh);
  emit();
  return fresh;
}
