import { describe, expect, it } from "vitest";
import {
  appendRecord,
  createInitialState,
  loadState,
  resetState,
  saveState,
  STORAGE_KEY,
  type StorageLike,
} from "@/lib/storage";
import type { PauseRecord } from "@/lib/types";

class MemoryStorage implements StorageLike {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }
}

const sampleRecord: PauseRecord = {
  id: "9f9b8f8e-1b0b-4d18-9e1d-1a2b3c4d5e6f",
  createdAt: "2026-12-25T09:00:00.000Z",
  merchant: "Swiggy",
  amountPaise: 48_000,
  category: "food_delivery",
  kind: "want",
  reason: "A want.",
  ruleId: "pause_60",
  pauseSeconds: 60,
  outcome: "skipped",
  resolvedAt: "2026-12-25T09:01:00.000Z",
  source: "text",
  language: "en",
};

describe("local-first storage", () => {
  it("starts with an empty ₹5,000 jar in English", () => {
    expect(createInitialState()).toEqual({
      version: 1,
      records: [],
      goalPaise: 500_000,
      language: "en",
    });
  });

  it("round-trips a validated state under the versioned key", () => {
    const storage = new MemoryStorage();
    const state = { ...createInitialState(), language: "hi" as const };
    const withRecord = appendRecord(state, sampleRecord);
    expect(saveState(withRecord, storage)).toBe(true);
    expect(storage.getItem(STORAGE_KEY)).toContain('"version":1');
    expect(loadState(storage)).toEqual(withRecord);
  });

  it.each([
    "not json",
    "{}",
    JSON.stringify({ version: 2, records: [], goalPaise: 500_000, language: "en" }),
    JSON.stringify({
      version: 1,
      records: [{ ...sampleRecord, amountPaise: 48_000.5 }],
      goalPaise: 500_000,
      language: "en",
    }),
    JSON.stringify({
      version: 1,
      records: [{ ...sampleRecord, outcome: "maybe" }],
      goalPaise: 500_000,
      language: "en",
    }),
    JSON.stringify({ version: 1, records: [], goalPaise: -1, language: "en" }),
  ])("falls back to a clean jar for corrupt or unknown data: %s", (raw) => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, raw);
    expect(loadState(storage)).toEqual(createInitialState());
  });

  it("returns defaults when storage is unavailable or throws", () => {
    expect(loadState(null)).toEqual(createInitialState());
    const throwing: StorageLike = {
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
    expect(loadState(throwing)).toEqual(createInitialState());
    expect(saveState(createInitialState(), throwing)).toBe(false);
    expect(resetState(throwing)).toEqual(createInitialState());
  });

  it("removes the stored state on reset", () => {
    const storage = new MemoryStorage();
    saveState(appendRecord(createInitialState(), sampleRecord), storage);
    expect(resetState(storage)).toEqual(createInitialState());
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("appends records without mutating the previous state", () => {
    const initial = createInitialState();
    const next = appendRecord(initial, sampleRecord);
    expect(initial.records).toHaveLength(0);
    expect(next.records).toHaveLength(1);
    expect(next.records[0]).toEqual(sampleRecord);
  });
});
