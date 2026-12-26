import { describe, expect, it } from "vitest";
import {
  buildWeeklyRecap,
  RECENT_WINDOW_MS,
  summarizeRecentActivity,
} from "@/lib/insights";
import type { PauseRecord } from "@/lib/types";

const NOW = Date.UTC(2026, 11, 27, 6, 0, 0);

function record(overrides: Partial<PauseRecord> & { id: string }): PauseRecord {
  return {
    createdAt: new Date(NOW - 60_000).toISOString(),
    resolvedAt: new Date(NOW - 60_000).toISOString(),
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

describe("summarizeRecentActivity", () => {
  it("sums skips and pauses from the last 7 days only", () => {
    const records = [
      record({ id: "recent-skip-1", amountPaise: 48_000 }),
      record({
        id: "recent-skip-2",
        amountPaise: 120_000,
        category: "shopping",
        outcome: "skipped",
      }),
      record({
        id: "recent-paid",
        amountPaise: 90_000,
        outcome: "paid",
        pauseSeconds: 60,
      }),
      record({
        id: "recent-no-pause",
        amountPaise: 15_000,
        outcome: "paid",
        pauseSeconds: 0,
        ruleId: "small_want",
      }),
      record({
        id: "old-skip",
        amountPaise: 999_000,
        createdAt: new Date(NOW - RECENT_WINDOW_MS - 1).toISOString(),
        resolvedAt: new Date(NOW - RECENT_WINDOW_MS - 1).toISOString(),
      }),
    ];

    expect(summarizeRecentActivity(records, NOW)).toEqual({
      pausedCount: 3,
      skippedCount: 2,
      savedPaise: 168_000,
      topCategory: "shopping",
    });
  });

  it("counts a duplicate record id once and ignores future timestamps", () => {
    const dup = record({ id: "dup", amountPaise: 20_000 });
    const future = record({
      id: "future",
      createdAt: new Date(NOW + 60_000).toISOString(),
      resolvedAt: new Date(NOW + 60_000).toISOString(),
    });
    const result = summarizeRecentActivity([dup, dup, future], NOW);
    expect(result).toMatchObject({
      pausedCount: 1,
      skippedCount: 1,
      savedPaise: 20_000,
    });
  });

  it("breaks saved-amount ties by category name", () => {
    const result = summarizeRecentActivity(
      [
        record({ id: "a", category: "shopping", amountPaise: 10_000 }),
        record({ id: "b", category: "cafe", amountPaise: 10_000 }),
      ],
      NOW,
    );
    expect(result.topCategory).toBe("cafe");
  });

  it("returns an empty roll-up for no recent records", () => {
    expect(
      summarizeRecentActivity(
        [
          record({
            id: "old",
            createdAt: new Date(NOW - RECENT_WINDOW_MS - 5_000).toISOString(),
            resolvedAt: new Date(NOW - RECENT_WINDOW_MS - 5_000).toISOString(),
          }),
        ],
        NOW,
      ),
    ).toEqual({
      pausedCount: 0,
      skippedCount: 0,
      savedPaise: 0,
      topCategory: null,
    });
  });
});

describe("buildWeeklyRecap", () => {
  const activity = {
    pausedCount: 2,
    skippedCount: 1,
    savedPaise: 48_000,
    topCategory: "food_delivery" as const,
  };

  it("uses the empty copy when there was no pause in the window", () => {
    expect(
      buildWeeklyRecap("en", {
        pausedCount: 0,
        skippedCount: 0,
        savedPaise: 0,
        topCategory: null,
      }),
    ).toBe("No pauses in the last 7 days yet.");
  });

  it("builds the English recap with amount and top trigger", () => {
    const text = buildWeeklyRecap("en", activity);
    expect(text).toBe(
      "Last 7 days: 2 paused, 1 skipped, ₹480 marked in your jar. Most skipped: Food delivery.",
    );
    expect(text.length).toBeLessThanOrEqual(500);
  });

  it("builds native-script recaps for Hindi, Marathi and Bengali", () => {
    const hi = buildWeeklyRecap("hi", activity);
    expect(hi).toContain("पिछले 7 दिन: 2 बार रुके, 1 बार छोड़ा, जार में ₹480 दर्ज।");
    expect(hi).toContain("सबसे ज़्यादा छोड़ा: फ़ूड डिलीवरी।");

    const mr = buildWeeklyRecap("mr", activity);
    expect(mr).toContain("गेले 7 दिवस: 2 वेळा थांबले, 1 वेळा सोडले, जारमध्ये ₹480 नोंदले.");
    expect(mr).toContain("सर्वात जास्त सोडले: फूड डिलिव्हरी.");
    expect(mr).toMatch(/[\u0900-\u097F]/);

    const bn = buildWeeklyRecap("bn", activity);
    expect(bn).toContain("গত 7 দিন: 2 বার থেমেছেন, 1 বার ছেড়েছেন, জারে ₹480 লেখা আছে।");
    expect(bn).toContain("সবচেয়ে বেশি ছাড়া: ফুড ডেলিভারি।");
    expect(bn).toMatch(/[\u0980-\u09FF]/);

    for (const text of [hi, mr, bn]) {
      expect(text.length).toBeLessThanOrEqual(500);
    }
  });

  it("omits the top trigger when only paid-after-pause records exist", () => {
    const text = buildWeeklyRecap("en", {
      pausedCount: 1,
      skippedCount: 0,
      savedPaise: 0,
      topCategory: null,
    });
    expect(text).toBe(
      "Last 7 days: 1 paused, 0 skipped, ₹0 marked in your jar.",
    );
  });
});
