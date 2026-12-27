"use client";

import { useSyncExternalStore } from "react";
import {
  clearLabState,
  createInitialLabState,
  LAB_STORAGE_KEY,
  loadLabState,
  saveLabState,
  withLabRating,
  withLabResult,
  type LabRating,
  type LabResult,
  type LabState,
} from "@/lib/lab";

/**
 * localStorage-backed external store for the Voice Lab. The server snapshot
 * is empty (stable), so there is no hydration mismatch; after mount the lab
 * shows whatever results and ratings this browser kept.
 */
const SERVER_SNAPSHOT: LabState = createInitialLabState();
let cache: LabState | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): LabState {
  if (cache === null) cache = loadLabState();
  return cache;
}

function getServerSnapshot(): LabState {
  return SERVER_SNAPSHOT;
}

function emit(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== LAB_STORAGE_KEY) return;
    cache = loadLabState();
    emit();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function update(updater: (state: LabState) => LabState): LabState {
  const next = updater(getSnapshot());
  cache = next;
  saveLabState(next);
  emit();
  return next;
}

export function useLabState(): LabState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function recordLabResult(result: LabResult): LabState {
  return update((state) => withLabResult(state, result));
}

export function rateLabCase(
  caseId: string,
  patch: Partial<LabRating>,
): LabState {
  return update((state) => withLabRating(state, caseId, patch));
}

export function resetLabState(): LabState {
  clearLabState();
  cache = createInitialLabState();
  emit();
  return cache;
}
