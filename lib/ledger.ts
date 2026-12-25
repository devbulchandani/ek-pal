import type { PauseRecord } from "@/lib/types";

export interface LedgerSummary {
  savedPaise: number;
  paidAfterPausePaise: number;
  skippedCount: number;
  paidCount: number;
  expiredCount: number;
  /**
   * Events that actually had a pause timer. No-pause purchases are excluded
   * from the skip-rate denominator.
   */
  pausedCount: number;
  /** Integer percentage, 0–100. Zero when there is no paused event yet. */
  skipRatePct: number;
  /** Category with the most skipped paise. Ties break alphabetically. */
  topCategory: string | null;
  goalPaise: number;
  /** Integer percentage, capped at 100 for display. */
  goalProgressPct: number;
  remainingToGoalPaise: number;
}

/**
 * Pure ledger maths in integer paise. Only a finished "skipped" record adds to
 * the jar. Active, paid, and expired events never count as saved.
 */
export function summarizeLedger(
  records: readonly PauseRecord[],
  goalPaise: number,
): LedgerSummary {
  const safeGoal = Math.max(1, Math.trunc(goalPaise));
  const seen = new Set<string>();

  let savedPaise = 0;
  let paidAfterPausePaise = 0;
  let skippedCount = 0;
  let paidCount = 0;
  let expiredCount = 0;
  let pausedCount = 0;
  const skippedByCategory = new Map<string, number>();

  for (const record of records) {
    // A record counts once even if storage somehow contains a duplicate id.
    if (seen.has(record.id)) continue;
    seen.add(record.id);

    if (record.pauseSeconds > 0) pausedCount += 1;

    if (record.outcome === "skipped") {
      savedPaise += record.amountPaise;
      skippedCount += 1;
      skippedByCategory.set(
        record.category,
        (skippedByCategory.get(record.category) ?? 0) + record.amountPaise,
      );
    } else if (record.outcome === "paid") {
      paidCount += 1;
      if (record.pauseSeconds > 0) {
        paidAfterPausePaise += record.amountPaise;
      }
    } else {
      expiredCount += 1;
    }
  }

  const topCategory =
    [...skippedByCategory.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    )[0]?.[0] ?? null;

  return {
    savedPaise,
    paidAfterPausePaise,
    skippedCount,
    paidCount,
    expiredCount,
    pausedCount,
    skipRatePct:
      pausedCount === 0 ? 0 : Math.round((skippedCount / pausedCount) * 100),
    topCategory,
    goalPaise: safeGoal,
    goalProgressPct: Math.min(
      100,
      Math.round((savedPaise / safeGoal) * 100),
    ),
    remainingToGoalPaise: Math.max(0, safeGoal - savedPaise),
  };
}
