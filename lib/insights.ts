import { categoryLabel, formatINR, translate } from "@/lib/i18n";
import {
  MAX_TEXT_CHARS,
  type Category,
  type Language,
  type PauseRecord,
} from "@/lib/types";

export const RECENT_WINDOW_DAYS = 7;
export const RECENT_WINDOW_MS = RECENT_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export interface RecentActivity {
  /** Records in the window that actually had a pause timer (any outcome). */
  pausedCount: number;
  /** Finished skips in the window. */
  skippedCount: number;
  /** Paise marked in the jar by skips in the window. */
  savedPaise: number;
  /** Category with the most skipped paise in the window; ties alphabetical. */
  topCategory: Category | null;
}

/**
 * Pure last-7-days roll-up in integer paise. Mirrors the main ledger rules:
 * duplicate ids count once and only finished skips add to the jar.
 */
export function summarizeRecentActivity(
  records: readonly PauseRecord[],
  nowMs: number,
): RecentActivity {
  const sinceMs = nowMs - RECENT_WINDOW_MS;
  const seen = new Set<string>();
  const skippedByCategory = new Map<Category, number>();
  let pausedCount = 0;
  let skippedCount = 0;
  let savedPaise = 0;

  for (const record of records) {
    if (seen.has(record.id)) continue;
    seen.add(record.id);

    const resolvedMs = Date.parse(record.resolvedAt ?? record.createdAt);
    if (!Number.isFinite(resolvedMs)) continue;
    if (resolvedMs < sinceMs || resolvedMs > nowMs) continue;

    if (record.pauseSeconds > 0) pausedCount += 1;
    if (record.outcome === "skipped") {
      skippedCount += 1;
      savedPaise += record.amountPaise;
      skippedByCategory.set(
        record.category,
        (skippedByCategory.get(record.category) ?? 0) + record.amountPaise,
      );
    }
  }

  const topCategory =
    [...skippedByCategory.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    )[0]?.[0] ?? null;

  return { pausedCount, skippedCount, savedPaise, topCategory };
}

/**
 * Builds the short spoken/tappable weekly recap in the selected language.
 * Always ≤500 characters so it fits one TTS request.
 */
export function buildWeeklyRecap(
  language: Language,
  recent: RecentActivity,
): string {
  if (recent.pausedCount === 0) {
    return translate(language, "insightsRecapEmpty");
  }
  let text = translate(language, "insightsRecapSentence", {
    paused: recent.pausedCount,
    skipped: recent.skippedCount,
    amount: formatINR(recent.savedPaise),
  });
  if (recent.topCategory) {
    text = `${text} ${translate(language, "insightsRecapTopTrigger", {
      category: categoryLabel(language, recent.topCategory),
    })}`;
  }
  return text.length <= MAX_TEXT_CHARS
    ? text
    : text.slice(0, MAX_TEXT_CHARS).trimEnd();
}
