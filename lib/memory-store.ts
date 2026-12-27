"use client";

import { useSyncExternalStore } from "react";
import {
  clearMemoryStorage,
  createInitialMemoryState,
  loadMemoryState,
  MEMORY_STORAGE_KEY,
  saveMemoryState,
  withMemoryEvent,
  withoutMemoryEvent,
  type MemoryEventInput,
  type MemoryKind,
  type MemoryState,
} from "@/lib/memory";

/**
 * localStorage-backed external store for the user's explicit habit memory.
 * Server snapshot is empty; after hydration the real on-device memory loads.
 */
const SERVER_SNAPSHOT: MemoryState = createInitialMemoryState();
let cache: MemoryState | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): MemoryState {
  if (cache === null) cache = loadMemoryState();
  return cache;
}

function getServerSnapshot(): MemoryState {
  return SERVER_SNAPSHOT;
}

function emit(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== MEMORY_STORAGE_KEY) return;
    cache = loadMemoryState();
    emit();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function update(updater: (state: MemoryState) => MemoryState): MemoryState {
  const next = updater(getSnapshot());
  cache = next;
  saveMemoryState(next);
  emit();
  return next;
}

export function useMemoryState(): MemoryState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function addMemory(kind: MemoryKind, note?: string): MemoryState {
  const input: MemoryEventInput = note === undefined ? { kind } : { kind, note };
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `memory-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return update((state) => ({
    version: 1,
    events: withMemoryEvent(state.events, input, Date.now(), id),
  }));
}

export function forgetMemory(id: string): MemoryState {
  return update((state) => ({
    version: 1,
    events: withoutMemoryEvent(state.events, id),
  }));
}

export function clearMemory(): MemoryState {
  clearMemoryStorage();
  cache = createInitialMemoryState();
  emit();
  return cache;
}
