import { describe, expect, it } from "vitest";
import { summarizeLedger } from "@/lib/ledger";
import type { PauseRecord } from "@/lib/types";

let nextId = 0;

function record(overrides: Partial<PauseRecord> = {}): PauseRecord {
  nextId += 1;
  return {
    id: `record-${nextId}`,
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
    ...overrides,
  };
}

describe("summarizeLedger", () => {
  it("returns a zeroed summary for an empty jar", () => {
    expect(summarizeLedger([], 500_000)).toEqual({
      savedPaise: 0,
      paidAfterPausePaise: 0,
      skippedCount: 0,
      paidCount: 0,
      expiredCount: 0,
      pausedCount: 0,
      skipRatePct: 0,
      topCategory: null,
      goalPaise: 500_000,
      goalProgressPct: 0,
      remainingToGoalPaise: 500_000,
    });
  });

  it("adds only skipped records to the jar and counts each record once", () => {
    const skipped = record({ id: "same-id", amountPaise: 48_000 });
    const duplicate = record({ id: "same-id", amountPaise: 48_000 });
    const summary = summarizeLedger([skipped, duplicate], 500_000);

    expect(summary.savedPaise).toBe(48_000);
    expect(summary.skippedCount).toBe(1);
    expect(summary.pausedCount).toBe(1);
    expect(summary.skipRatePct).toBe(100);
  });

  it("keeps paid-after-pause money out of the saved total", () => {
    const summary = summarizeLedger(
      [
        record({ amountPaise: 48_000, outcome: "paid" }),
        record({ amountPaise: 100_000, outcome: "skipped", category: "shopping" }),
      ],
      500_000,
    );

    expect(summary.savedPaise).toBe(100_000);
    expect(summary.paidAfterPausePaise).toBe(48_000);
    expect(summary.skippedCount).toBe(1);
    expect(summary.paidCount).toBe(1);
    expect(summary.pausedCount).toBe(2);
    expect(summary.skipRatePct).toBe(50);
    expect(summary.goalProgressPct).toBe(20);
    expect(summary.remainingToGoalPaise).toBe(400_000);
  });

  it("does not count an active/expired pause or a no-pause purchase as saved", () => {
    const summary = summarizeLedger(
      [
        record({ outcome: "expired", pauseSeconds: 600, amountPaise: 70_000 }),
        record({ outcome: "paid", pauseSeconds: 0, amountPaise: 20_000 }),
        record({ outcome: "skipped", pauseSeconds: 0, amountPaise: 15_000 }),
      ],
      500_000,
    );

    expect(summary.savedPaise).toBe(15_000);
    expect(summary.paidAfterPausePaise).toBe(0);
    expect(summary.expiredCount).toBe(1);
    expect(summary.paidCount).toBe(1);
    // The no-pause records stay out of the pause-rate denominator.
    expect(summary.pausedCount).toBe(1);
    expect(summary.skipRatePct).toBe(100);
  });

  it("rounds the skip rate to a whole percentage", () => {
    const summary = summarizeLedger(
      [
        record({ outcome: "skipped" }),
        record({ outcome: "skipped" }),
        record({ outcome: "paid" }),
      ],
      500_000,
    );
    expect(summary.skipRatePct).toBe(67);
  });

  it("chooses the top skipped category by paise, with an alphabetical tie-break", () => {
    const summary = summarizeLedger(
      [
        record({ category: "shopping", amountPaise: 30_000 }),
        record({ category: "food_delivery", amountPaise: 20_000 }),
        record({ category: "entertainment", amountPaise: 30_000 }),
      ],
      500_000,
    );
    // shopping and entertainment tie on paise; entertainment sorts first.
    expect(summary.topCategory).toBe("entertainment");
    const paidSummary = summarizeLedger(
      [record({ category: "travel", outcome: "paid", amountPaise: 90_000 })],
      500_000,
    );
    expect(paidSummary.topCategory).toBeNull();
  });

  it("caps visible goal progress at 100% while keeping the exact saved total", () => {
    const summary = summarizeLedger(
      [record({ amountPaise: 6_00_000 })],
      500_000,
    );
    expect(summary.savedPaise).toBe(600_000);
    expect(summary.goalProgressPct).toBe(100);
    expect(summary.remainingToGoalPaise).toBe(0);
  });
});
