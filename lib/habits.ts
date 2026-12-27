import type { MemoryEvent, MemoryKind } from "@/lib/memory";
import type { PauseRecord, SpendKind } from "@/lib/types";

export const HABIT_WINDOW_DAYS = 7;
export const HABIT_WINDOW_MS = HABIT_WINDOW_DAYS * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
// The UI clock ticks once a minute and floors to the minute. An event created
// later in that same minute can be slightly ahead of nowMs; accept that skew
// so a freshly logged check-in appears immediately.
const CLOCK_TOLERANCE_MS = 60_000;
export const FOOD_CATEGORIES: readonly string[] = [
  "food_delivery",
  "cafe",
  "quick_commerce",
];

export interface HabitSummary {
  windowDays: number;
  optionalCount: number;
  optionalConsideredPaise: number;
  optionalSkippedCount: number;
  optionalSkippedPaise: number;
  optionalPaidPaise: number;
  topCategory: string | null;
  topCategoryCount: number;
  topMerchant: string | null;
  topMerchantCount: number;
  sameDayRepeat: { merchant: string; count: number } | null;
  groceriesToday: boolean;
  cookedToday: boolean;
  orderedOutTodayCount: number;
}

export interface PurchaseInput {
  merchant: string;
  amountPaise: number;
  category: string;
  kind: SpendKind;
  goalPaise: number;
}

export type PurchaseSuggestion =
  | {
      id: string;
      code: "repeatMerchant";
      merchant: string;
      count: number;
    }
  | { id: string; code: "alreadyOrdered"; count: number }
  | { id: string; code: "groceriesMeal" }
  | { id: string; code: "goalShare"; percent: number; goalPaise: number };

export function localDayKey(ts: number): string {
  const date = new Date(ts);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function isSameLocalDay(aMs: number, bMs: number): boolean {
  if (!Number.isFinite(aMs) || !Number.isFinite(bMs)) return false;
  return localDayKey(aMs) === localDayKey(bMs);
}

function recordTime(record: PauseRecord): number {
  return Date.parse(record.resolvedAt ?? record.createdAt);
}

function eventTime(event: MemoryEvent): number {
  return Date.parse(event.occurredAt);
}

function isOptionalKind(kind: SpendKind): boolean {
  return kind === "want" || kind === "habit";
}

function isFinished(record: PauseRecord): boolean {
  return record.outcome === "skipped" || record.outcome === "paid";
}

function merchantKey(merchant: string): string {
  return merchant.trim().toLowerCase();
}

function cleanMerchant(merchant: string): string {
  return merchant.trim();
}

function inWindow(ts: number, nowMs: number): boolean {
  return (
    Number.isFinite(ts) &&
    ts <= nowMs + CLOCK_TOLERANCE_MS &&
    nowMs - ts <= HABIT_WINDOW_MS
  );
}

function dedupeRecords(records: readonly PauseRecord[]): PauseRecord[] {
  const seen = new Set<string>();
  return records.filter((record) => {
    if (seen.has(record.id)) return false;
    seen.add(record.id);
    return true;
  });
}

/** Memory kinds logged on the same local calendar day as now. */
export function memoryKindsToday(
  events: readonly MemoryEvent[],
  nowMs: number,
): MemoryKind[] {
  if (!Number.isFinite(nowMs) || nowMs <= 0) return [];
  const kinds: MemoryKind[] = [];
  for (const event of events) {
    const ts = eventTime(event);
    if (
      Number.isFinite(ts) &&
      ts <= nowMs + CLOCK_TOLERANCE_MS &&
      isSameLocalDay(ts, nowMs)
    ) {
      if (!kinds.includes(event.kind)) kinds.push(event.kind);
    }
  }
  return kinds;
}

export function hasMemoryKindToday(
  events: readonly MemoryEvent[],
  kind: MemoryKind,
  nowMs: number,
): boolean {
  if (!Number.isFinite(nowMs) || nowMs <= 0) return false;
  return events.some((event) => {
    const ts = eventTime(event);
    return (
      event.kind === kind &&
      Number.isFinite(ts) &&
      ts <= nowMs + CLOCK_TOLERANCE_MS &&
      isSameLocalDay(ts, nowMs)
    );
  });
}

function orderedOutMemoryToday(
  events: readonly MemoryEvent[],
  nowMs: number,
): number {
  if (!Number.isFinite(nowMs) || nowMs <= 0) return 0;
  return events.filter((event) => {
    const ts = eventTime(event);
    return (
      event.kind === "ordered_out" &&
      Number.isFinite(ts) &&
      ts <= nowMs + CLOCK_TOLERANCE_MS &&
      isSameLocalDay(ts, nowMs)
    );
  }).length;
}

/**
 * Roll up optional spending, repeat-day habits and logged context for the UI.
 * Only wants/habits with a finished outcome count as optional spends; future
 * timestamps are ignored; duplicates count once.
 */
export function summarizeHabits(
  records: readonly PauseRecord[],
  memoryEvents: readonly MemoryEvent[],
  nowMs: number,
): HabitSummary {
  const unique = dedupeRecords(records);
  let optionalCount = 0;
  let optionalConsideredPaise = 0;
  let optionalSkippedCount = 0;
  let optionalSkippedPaise = 0;
  let optionalPaidPaise = 0;
  let paidOptionalToday = 0;

  const categoryStats = new Map<string, { count: number; amount: number }>();
  const merchantStats = new Map<string, { name: string; count: number; amount: number }>();
  const dayMerchantStats = new Map<
    string,
    { name: string; count: number; lastTs: number }
  >();

  for (const record of unique) {
    if (!isFinished(record)) continue;
    const ts = recordTime(record);
    if (!Number.isFinite(ts) || ts > nowMs + CLOCK_TOLERANCE_MS) continue;
    if (!isOptionalKind(record.kind)) continue;

    if (record.outcome === "paid" && isSameLocalDay(ts, nowMs)) {
      paidOptionalToday += 1;
    }
    if (!inWindow(ts, nowMs)) continue;

    optionalCount += 1;
    optionalConsideredPaise += record.amountPaise;
    if (record.outcome === "skipped") {
      optionalSkippedCount += 1;
      optionalSkippedPaise += record.amountPaise;
    } else {
      optionalPaidPaise += record.amountPaise;
    }

    const category = categoryStats.get(record.category) ?? {
      count: 0,
      amount: 0,
    };
    category.count += 1;
    category.amount += record.amountPaise;
    categoryStats.set(record.category, category);

    const key = merchantKey(record.merchant);
    const merchant = merchantStats.get(key) ?? {
      name: cleanMerchant(record.merchant),
      count: 0,
      amount: 0,
    };
    merchant.count += 1;
    merchant.amount += record.amountPaise;
    merchantStats.set(key, merchant);

    const dayKey = `${key}|${localDayKey(ts)}`;
    const dayMerchant = dayMerchantStats.get(dayKey) ?? {
      name: cleanMerchant(record.merchant),
      count: 0,
      lastTs: ts,
    };
    dayMerchant.count += 1;
    dayMerchant.lastTs = Math.max(dayMerchant.lastTs, ts);
    dayMerchantStats.set(dayKey, dayMerchant);
  }

  const topCategory =
    [...categoryStats.entries()].sort(
      (a, b) =>
        b[1].amount - a[1].amount ||
        b[1].count - a[1].count ||
        a[0].localeCompare(b[0]),
    )[0] ?? null;

  const topMerchant =
    [...merchantStats.entries()].sort(
      (a, b) =>
        b[1].count - a[1].count ||
        b[1].amount - a[1].amount ||
        a[0].localeCompare(b[0]),
    )[0] ?? null;

  const repeat =
    [...dayMerchantStats.values()]
      .filter((entry) => entry.count >= 2)
      .sort(
        (a, b) =>
          b.count - a.count ||
          b.lastTs - a.lastTs ||
          a.name.localeCompare(b.name),
      )[0] ?? null;

  return {
    windowDays: HABIT_WINDOW_DAYS,
    optionalCount,
    optionalConsideredPaise,
    optionalSkippedCount,
    optionalSkippedPaise,
    optionalPaidPaise,
    topCategory: topCategory?.[0] ?? null,
    topCategoryCount: topCategory?.[1].count ?? 0,
    topMerchant: topMerchant?.[1].name ?? null,
    topMerchantCount: topMerchant?.[1].count ?? 0,
    sameDayRepeat: repeat ? { merchant: repeat.name, count: repeat.count } : null,
    groceriesToday: hasMemoryKindToday(memoryEvents, "groceries", nowMs),
    cookedToday: hasMemoryKindToday(memoryEvents, "home_cooked", nowMs),
    orderedOutTodayCount:
      orderedOutMemoryToday(memoryEvents, nowMs) + paidOptionalToday,
  };
}

/**
 * Options to offer in the coach flow, using only observable Ek Pal records and
 * the user's own memory check-ins. Returns no nudges for needs.
 */
export function buildPurchaseSuggestions(args: {
  purchase: PurchaseInput;
  records: readonly PauseRecord[];
  memoryEvents: readonly MemoryEvent[];
  nowMs: number;
}): PurchaseSuggestion[] {
  const { purchase, records, memoryEvents, nowMs } = args;
  if (purchase.kind === "need") return [];
  if (!Number.isFinite(nowMs) || nowMs <= 0) return [];

  const key = merchantKey(purchase.merchant);
  let sameMerchantPrevious = 0;
  let paidOptionalToday = 0;

  for (const record of dedupeRecords(records)) {
    if (!isFinished(record)) continue;
    const ts = recordTime(record);
    if (!Number.isFinite(ts) || ts > nowMs + CLOCK_TOLERANCE_MS) continue;
    if (
      key.length > 0 &&
      isOptionalKind(record.kind) &&
      merchantKey(record.merchant) === key &&
      isSameLocalDay(ts, nowMs)
    ) {
      sameMerchantPrevious += 1;
    }
    if (
      isOptionalKind(record.kind) &&
      record.outcome === "paid" &&
      isSameLocalDay(ts, nowMs)
    ) {
      paidOptionalToday += 1;
    }
  }

  const suggestions: PurchaseSuggestion[] = [];

  if (sameMerchantPrevious >= 1) {
    suggestions.push({
      id: "repeat-merchant",
      code: "repeatMerchant",
      merchant: cleanMerchant(purchase.merchant),
      count: sameMerchantPrevious + 1,
    });
  }

  const alreadyOrderedCount =
    orderedOutMemoryToday(memoryEvents, nowMs) + paidOptionalToday;
  if (alreadyOrderedCount >= 1) {
    suggestions.push({
      id: "already-ordered",
      code: "alreadyOrdered",
      count: alreadyOrderedCount,
    });
  }

  if (
    hasMemoryKindToday(memoryEvents, "groceries", nowMs) &&
    FOOD_CATEGORIES.includes(purchase.category)
  ) {
    suggestions.push({ id: "groceries-meal", code: "groceriesMeal" });
  }

  if (purchase.goalPaise > 0 && purchase.amountPaise > 0) {
    const percent = Math.round(
      (purchase.amountPaise / purchase.goalPaise) * 100,
    );
    if (percent >= 5) {
      suggestions.push({
        id: "goal-share",
        code: "goalShare",
        percent,
        goalPaise: purchase.goalPaise,
      });
    }
  }

  return suggestions.slice(0, 3);
}

/** Exposed for tests: day-window boundary in milliseconds. */
export const HABIT_DAY_MS = DAY_MS;
