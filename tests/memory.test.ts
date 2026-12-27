import { describe, expect, it } from "vitest";
import {
  clearMemoryStorage,
  createInitialMemoryState,
  createMemoryEvent,
  formatMemoryWhen,
  loadMemoryState,
  MEMORY_MAX_EVENTS,
  MEMORY_RETENTION_DAYS,
  MEMORY_RETENTION_MS,
  MEMORY_STORAGE_KEY,
  memoryEventLabel,
  memoryKindLabel,
  pruneMemoryEvents,
  saveMemoryState,
  sortMemoryEvents,
  withMemoryEvent,
  withoutMemoryEvent,
  type MemoryEvent,
  type MemoryState,
} from "@/lib/memory";
import type { StorageLike } from "@/lib/storage";

const NOW = new Date(2026, 11, 27, 15, 0, 0).getTime();
const DAY_MS = 24 * 60 * 60 * 1000;

function event(
  id: string,
  kind: MemoryEvent["kind"],
  occurredAt: number,
  note?: string,
): MemoryEvent {
  return {
    id,
    kind,
    occurredAt: new Date(occurredAt).toISOString(),
    ...(note ? { note } : {}),
  };
}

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

describe("memory event creation", () => {
  it("creates quick events without notes and validates note events", () => {
    const groceries = createMemoryEvent(
      { kind: "groceries" },
      NOW,
      "mem-0001",
    );
    expect(groceries).toEqual({
      id: "mem-0001",
      kind: "groceries",
      occurredAt: new Date(NOW).toISOString(),
    });

    expect(
      createMemoryEvent(
        { kind: "note", note: "  paneer and rotis at home  " },
        NOW,
        "mem-0002",
      ),
    ).toMatchObject({ kind: "note", note: "paneer and rotis at home" });

    expect(
      createMemoryEvent({ kind: "note", note: "   " }, NOW, "mem-0003"),
    ).toBeNull();
    expect(
      createMemoryEvent({ kind: "note" }, NOW, "mem-0004"),
    ).toBeNull();
    expect(
      createMemoryEvent(
        { kind: "note", note: "x".repeat(161) },
        NOW,
        "mem-0005",
      ),
    ).toBeNull();
    expect(createMemoryEvent({ kind: "groceries" }, NOW, "short")).toBeNull();
  });

  it("adds events newest-first, removes old ones beyond retention and caps the list", () => {
    const old = event("mem-old", "groceries", NOW - MEMORY_RETENTION_MS - 1);
    const recent = event("mem-recent", "home_cooked", NOW - DAY_MS);
    const events = withMemoryEvent(
      [old, recent],
      { kind: "ordered_out" },
      NOW,
      "mem-new1",
    );
    expect(events.map((item) => item.id)).toEqual(["mem-new1", "mem-recent"]);

    const events2 = withoutMemoryEvent(events, "mem-new1");
    expect(events2.map((item) => item.id)).toEqual(["mem-recent"]);

    // A 90-day-old event is still in the boundary window.
    const boundary = event(
      "mem-boundary",
      "groceries",
      NOW - MEMORY_RETENTION_DAYS * DAY_MS,
    );
    expect(pruneMemoryEvents([boundary], NOW)).toHaveLength(1);
  });

  it("caps stored memory at 200 events", () => {
    const many = Array.from({ length: MEMORY_MAX_EVENTS + 10 }, (_, index) =>
      event(`mem-${String(index).padStart(4, "0")}`, "groceries", NOW - index * 1000),
    );
    const pruned = pruneMemoryEvents(many, NOW);
    expect(pruned).toHaveLength(MEMORY_MAX_EVENTS);
    expect(pruned[0]?.id).toBe("mem-0000");
  });

  it("sorts newest first and tolerates invalid timestamps", () => {
    const sorted = sortMemoryEvents([
      event("mem-b", "groceries", NOW - 1000),
      { id: "mem-bad", kind: "note", occurredAt: "not-a-date", note: "x" },
      event("mem-a", "home_cooked", NOW),
    ]);
    expect(sorted.map((item) => item.id)).toEqual(["mem-a", "mem-b", "mem-bad"]);
  });
});

describe("memory persistence", () => {
  it("round-trips memory state and handles missing, corrupt or invalid data", () => {
    const storage = new MemoryStorage();
    const state: MemoryState = {
      version: 1,
      events: [
        event("mem-0001", "groceries", NOW),
        event("mem-0002", "note", NOW - 1000, "dal and rice at home"),
      ],
    };
    expect(saveMemoryState(state, storage)).toBe(true);
    expect(storage.getItem(MEMORY_STORAGE_KEY)).toBeTruthy();
    expect(loadMemoryState(storage)).toEqual(state);

    expect(loadMemoryState(new MemoryStorage())).toEqual(
      createInitialMemoryState(),
    );
    storage.setItem(MEMORY_STORAGE_KEY, "{not json");
    expect(loadMemoryState(storage)).toEqual(createInitialMemoryState());
    storage.setItem(
      MEMORY_STORAGE_KEY,
      JSON.stringify({ version: 2, events: [] }),
    );
    expect(loadMemoryState(storage)).toEqual(createInitialMemoryState());
    storage.setItem(
      MEMORY_STORAGE_KEY,
      JSON.stringify({ version: 1, events: [{ id: "bad" }] }),
    );
    expect(loadMemoryState(storage)).toEqual(createInitialMemoryState());
    expect(loadMemoryState(null)).toEqual(createInitialMemoryState());
  });

  it("clears storage and survives a blocked storage API", () => {
    const storage = new MemoryStorage();
    saveMemoryState({ version: 1, events: [] }, storage);
    clearMemoryStorage(storage);
    expect(storage.getItem(MEMORY_STORAGE_KEY)).toBeNull();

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
    expect(loadMemoryState(broken)).toEqual(createInitialMemoryState());
    expect(saveMemoryState(createInitialMemoryState(), broken)).toBe(false);
    expect(() => clearMemoryStorage(broken)).not.toThrow();
  });
});

describe("memory labels and dates", () => {
  it("labels quick events and uses the note text for note events", () => {
    expect(memoryKindLabel("en", "groceries")).toBe(
      "Bought vegetables/groceries",
    );
    expect(memoryKindLabel("hi", "home_cooked")).toMatch(/[\u0900-\u097F]/);
    expect(memoryKindLabel("mr", "ordered_out")).toMatch(/[\u0900-\u097F]/);
    expect(memoryKindLabel("bn", "skipped_delivery")).toMatch(/[\u0980-\u09FF]/);
    expect(memoryEventLabel("en", event("mem-1", "groceries", NOW))).toBe(
      "Bought vegetables/groceries",
    );
    expect(
      memoryEventLabel(
        "en",
        event("mem-2", "note", NOW, "paneer at home"),
      ),
    ).toBe("paneer at home");
    expect(memoryEventLabel("en", event("mem-3", "note", NOW))).toBe("Note");
  });

  it("formats remembered timestamps and handles an invalid date", () => {
    expect(formatMemoryWhen(new Date(NOW).toISOString(), "en")).not.toBe("");
    expect(formatMemoryWhen("not-a-date", "en")).toBe("");
  });
});
