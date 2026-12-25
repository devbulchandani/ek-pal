import {
  DEFAULT_GOAL_PAISE,
  LedgerStateSchema,
  type LedgerState,
  type PauseRecord,
} from "@/lib/types";

export const STORAGE_KEY = "ekpal.v1";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createInitialState(): LedgerState {
  return {
    version: 1,
    records: [],
    goalPaise: DEFAULT_GOAL_PAISE,
    language: "en",
  };
}

function browserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Local-first, versioned storage. Corrupt or unknown-version data falls back
 * to a clean jar rather than crashing the pause flow.
 */
export function loadState(storage: StorageLike | null = browserStorage()): LedgerState {
  if (!storage) return createInitialState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed: unknown = JSON.parse(raw);
    const validated = LedgerStateSchema.safeParse(parsed);
    return validated.success ? validated.data : createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveState(
  state: LedgerState,
  storage: StorageLike | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function resetState(
  storage: StorageLike | null = browserStorage(),
): LedgerState {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    // A blocked storage API should not stop someone from starting fresh.
  }
  return createInitialState();
}

export function appendRecord(
  state: LedgerState,
  record: PauseRecord,
): LedgerState {
  return {
    ...state,
    records: [...state.records, record].slice(-2000),
  };
}
