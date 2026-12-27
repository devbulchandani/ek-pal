import { describe, expect, it } from "vitest";
import {
  buildPurchaseSuggestions,
  HABIT_WINDOW_MS,
  hasMemoryKindToday,
  isSameLocalDay,
  localDayKey,
  memoryKindsToday,
  summarizeHabits,
  type PurchaseInput,
} from "@/lib/habits";
import type { MemoryEvent, MemoryKind } from "@/lib/memory";
import type {
  Category,
  Outcome,
  PauseRecord,
  SpendKind,
} from "@/lib/types";

const NOW = new Date(2026, 11, 27, 16, 0, 0).getTime();

function at(day: number, hour: number, minute = 0): string {
  return new Date(2026, 11, day, hour, minute, 0).toISOString();
}

function record(
  id: string,
  overrides: Partial<PauseRecord> = {},
): PauseRecord {
  return {
    id,
    createdAt: at(27, 10),
    resolvedAt: at(27, 10),
    merchant: "Swiggy",
    amountPaise: 48_000,
    category: "food_delivery",
    kind: "want",
    reason: "A want.",
    ruleId: "pause_60",
    pauseSeconds: 60,
    outcome: "skipped",
    source: "text",
    language: "en",
    ...overrides,
  };
}

function memory(
  id: string,
  kind: MemoryKind,
  occurredAt: string,
  note?: string,
): MemoryEvent {
  return {
    id,
    kind,
    occurredAt,
    ...(note ? { note } : {}),
  };
}

const basePurchase: PurchaseInput = {
  merchant: "Swiggy",
  amountPaise: 48_000,
  category: "food_delivery",
  kind: "want",
  goalPaise: 500_000,
};

const sampleRecords: PauseRecord[] = [
  record("rec-today-1", {
    createdAt: at(27, 10),
    resolvedAt: at(27, 10),
    amountPaise: 48_000,
  }),
  record("rec-today-2", {
    createdAt: at(27, 14),
    resolvedAt: at(27, 14),
    amountPaise: 48_000,
    outcome: "paid",
  }),
  record("rec-yesterday", {
    createdAt: at(26, 13),
    resolvedAt: at(26, 13),
    merchant: "Myntra",
    amountPaise: 120_000,
    category: "shopping",
    pauseSeconds: 600,
  }),
  record("rec-three-days", {
    createdAt: at(24, 12),
    resolvedAt: at(24, 12),
    amountPaise: 20_000,
  }),
  record("rec-old", {
    createdAt: at(19, 12),
    resolvedAt: at(19, 12),
    amountPaise: 50_000,
  }),
  record("rec-need", {
    createdAt: at(25, 12),
    resolvedAt: at(25, 12),
    merchant: "Medicines",
    amountPaise: 65_000,
    category: "health",
    kind: "need",
    outcome: "paid",
    pauseSeconds: 0,
    ruleId: "need",
  }),
  record("rec-expired", {
    createdAt: at(26, 18),
    resolvedAt: at(26, 18),
    amountPaise: 30_000,
    outcome: "expired",
  }),
  record("rec-future", {
    createdAt: at(27, 18),
    resolvedAt: at(27, 18),
    amountPaise: 30_000,
  }),
  record("rec-today-1", {
    createdAt: at(27, 10),
    resolvedAt: at(27, 10),
    amountPaise: 48_000,
  }),
];

const sampleMemory: MemoryEvent[] = [
  memory("mem-groceries", "groceries", at(27, 9)),
  memory("mem-cooked", "home_cooked", at(27, 12, 30)),
  memory("mem-ordered", "ordered_out", at(27, 13)),
  memory("mem-note", "note", at(27, 13, 30), "paneer at home"),
  memory("mem-yesterday", "groceries", at(26, 9)),
];

describe("local-day helpers and memory context", () => {
  it("compares local calendar days and rejects invalid timestamps", () => {
    expect(localDayKey(NOW)).toBe("2026-12-27");
    expect(isSameLocalDay(new Date(2026, 11, 27, 0, 1).getTime(), NOW)).toBe(
      true,
    );
    expect(
      isSameLocalDay(new Date(2026, 11, 26, 23, 59).getTime(), NOW),
    ).toBe(false);
    expect(isSameLocalDay(Number.NaN, NOW)).toBe(false);
  });

  it("lists only memory kinds logged today", () => {
    expect(memoryKindsToday(sampleMemory, NOW)).toEqual([
      "groceries",
      "home_cooked",
      "ordered_out",
      "note",
    ]);
    expect(hasMemoryKindToday(sampleMemory, "groceries", NOW)).toBe(true);
    expect(hasMemoryKindToday(sampleMemory, "skipped_delivery", NOW)).toBe(false);
    expect(memoryKindsToday(sampleMemory, 0)).toEqual([]);

    // A check-in created later in the same minute as the floored UI clock is
    // still today; a far-future timestamp is not.
    expect(
      memoryKindsToday(
        [memory("mem-later", "groceries", new Date(NOW + 30_000).toISOString())],
        NOW,
      ),
    ).toEqual(["groceries"]);
    expect(
      memoryKindsToday(
        [memory("mem-too-far", "groceries", new Date(NOW + 120_000).toISOString())],
        NOW,
      ),
    ).toEqual([]);
  });
});

describe("summarizeHabits", () => {
  it("rolls up optional spends, habits and remembered context for the last 7 days", () => {
    expect(summarizeHabits(sampleRecords, sampleMemory, NOW)).toEqual({
      windowDays: 7,
      optionalCount: 4,
      optionalConsideredPaise: 236_000,
      optionalSkippedCount: 3,
      optionalSkippedPaise: 188_000,
      optionalPaidPaise: 48_000,
      topCategory: "shopping",
      topCategoryCount: 1,
      topMerchant: "Swiggy",
      topMerchantCount: 3,
      sameDayRepeat: { merchant: "Swiggy", count: 2 },
      groceriesToday: true,
      cookedToday: true,
      orderedOutTodayCount: 2,
    });
  });

  it("returns an empty summary cleanly", () => {
    expect(summarizeHabits([], [], NOW)).toEqual({
      windowDays: 7,
      optionalCount: 0,
      optionalConsideredPaise: 0,
      optionalSkippedCount: 0,
      optionalSkippedPaise: 0,
      optionalPaidPaise: 0,
      topCategory: null,
      topCategoryCount: 0,
      topMerchant: null,
      topMerchantCount: 0,
      sameDayRepeat: null,
      groceriesToday: false,
      cookedToday: false,
      orderedOutTodayCount: 0,
    });
  });

  it("uses the rolling 7-day boundary inclusive of exactly 7 days", () => {
    const inside = record("rec-inside", {
      createdAt: new Date(NOW - HABIT_WINDOW_MS).toISOString(),
      resolvedAt: new Date(NOW - HABIT_WINDOW_MS).toISOString(),
      amountPaise: 20_000,
      kind: "habit",
      category: "cafe",
    });
    const outside = record("rec-outside", {
      createdAt: new Date(NOW - HABIT_WINDOW_MS - 1).toISOString(),
      resolvedAt: new Date(NOW - HABIT_WINDOW_MS - 1).toISOString(),
      amountPaise: 50_000,
      category: "cafe",
    });
    const summary = summarizeHabits([inside, outside], [], NOW);
    expect(summary.optionalCount).toBe(1);
    expect(summary.optionalConsideredPaise).toBe(20_000);
    expect(summary.topCategory).toBe("cafe");
  });

  it("does not invent a same-day repeat from different days", () => {
    const summary = summarizeHabits(
      [
        record("rec-y1", {
          createdAt: at(26, 13),
          resolvedAt: at(26, 13),
        }),
        record("rec-t1", {
          createdAt: at(27, 13),
          resolvedAt: at(27, 13),
        }),
      ],
      [],
      NOW,
    );
    expect(summary.sameDayRepeat).toBeNull();
    expect(summary.topMerchant).toBe("Swiggy");
    expect(summary.topMerchantCount).toBe(2);
  });
});

describe("buildPurchaseSuggestions", () => {
  it("flags a repeated same-day merchant, already-logged optional orders and groceries", () => {
    const suggestions = buildPurchaseSuggestions({
      purchase: basePurchase,
      records: [
        record("rec-today-1", {
          createdAt: at(27, 10),
          resolvedAt: at(27, 10),
        }),
        record("rec-today-2", {
          createdAt: at(27, 14),
          resolvedAt: at(27, 14),
          outcome: "paid",
        }),
      ],
      memoryEvents: [
        memory("mem-groceries", "groceries", at(27, 9)),
        memory("mem-ordered", "ordered_out", at(27, 13)),
      ],
      nowMs: NOW,
    });

    // Ordered: repeat, already-ordered, groceries. Goal-share is the 4th and is
    // intentionally capped so the panel stays a few clear options.
    expect(suggestions).toEqual([
      {
        id: "repeat-merchant",
        code: "repeatMerchant",
        merchant: "Swiggy",
        count: 3,
      },
      { id: "already-ordered", code: "alreadyOrdered", count: 2 },
      { id: "groceries-meal", code: "groceriesMeal" },
    ]);
  });

  it("offers a goal-share note for a 10% spend when there is no pattern yet", () => {
    expect(
      buildPurchaseSuggestions({
        purchase: basePurchase,
        records: [],
        memoryEvents: [],
        nowMs: NOW,
      }),
    ).toEqual([
      {
        id: "goal-share",
        code: "goalShare",
        percent: 10,
        goalPaise: 500_000,
      },
    ]);
  });

  it("offers no nudges for needs, even when patterns and groceries exist", () => {
    expect(
      buildPurchaseSuggestions({
        purchase: { ...basePurchase, kind: "need" as SpendKind },
        records: sampleRecords,
        memoryEvents: sampleMemory,
        nowMs: NOW,
      }),
    ).toEqual([]);
  });

  it("only attaches a groceries alternative to food-type categories", () => {
    const groceries = [memory("mem-groceries", "groceries", at(27, 9))];
    const shoppingPurchase: PurchaseInput = {
      ...basePurchase,
      merchant: "Myntra",
      amountPaise: 60_000,
      category: "shopping" as Category,
    };
    expect(
      buildPurchaseSuggestions({
        purchase: shoppingPurchase,
        records: [],
        memoryEvents: groceries,
        nowMs: NOW,
      }),
    ).toEqual([
      {
        id: "goal-share",
        code: "goalShare",
        percent: 12,
        goalPaise: 500_000,
      },
    ]);

    const cafePurchase: PurchaseInput = {
      ...basePurchase,
      merchant: "Cafe",
      amountPaise: 60_000,
      category: "cafe",
    };
    expect(
      buildPurchaseSuggestions({
        purchase: cafePurchase,
        records: [],
        memoryEvents: groceries,
        nowMs: NOW,
      }).map((suggestion) => suggestion.code),
    ).toEqual(["groceriesMeal", "goalShare"]);
  });

  it("omits a goal-share note below 5% and ignores yesterday for same-day repeats", () => {
    expect(
      buildPurchaseSuggestions({
        purchase: { ...basePurchase, amountPaise: 20_000 },
        records: [],
        memoryEvents: [],
        nowMs: NOW,
      }),
    ).toEqual([]);

    const nextDay = new Date(2026, 11, 28, 0, 5, 0).getTime();
    expect(
      buildPurchaseSuggestions({
        purchase: { ...basePurchase, amountPaise: 20_000 },
        records: [
          record("rec-late", {
            createdAt: at(27, 23, 55),
            resolvedAt: at(27, 23, 55),
            outcome: "paid" as Outcome,
          }),
        ],
        memoryEvents: [],
        nowMs: nextDay,
      }),
    ).toEqual([]);
  });

  it("ignores expired, need and duplicate previous records", () => {
    const suggestions = buildPurchaseSuggestions({
      purchase: { ...basePurchase, amountPaise: 20_000 },
      records: [
        record("rec-expired", {
          outcome: "expired",
          createdAt: at(27, 10),
          resolvedAt: at(27, 10),
        }),
        record("rec-need", {
          kind: "need",
          outcome: "paid",
          createdAt: at(27, 11),
          resolvedAt: at(27, 11),
          merchant: "Swiggy",
        }),
        record("rec-skip", {
          createdAt: at(27, 12),
          resolvedAt: at(27, 12),
        }),
        record("rec-skip", {
          createdAt: at(27, 12),
          resolvedAt: at(27, 12),
        }),
      ],
      memoryEvents: [],
      nowMs: NOW,
    });
    expect(suggestions).toEqual([
      {
        id: "repeat-merchant",
        code: "repeatMerchant",
        merchant: "Swiggy",
        count: 2,
      },
    ]);
  });
});
