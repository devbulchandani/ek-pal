import { MAX_GOAL_PAISE } from "@/lib/types";

/** Matches the storage schema's minimum goal (₹100). */
export const MIN_GOAL_PAISE = 10_000;

export type GoalParseResult =
  | { ok: true; goalPaise: number }
  | { ok: false; reason: "empty" | "invalid" | "range" };

/**
 * Parses a whole-rupee goal typed by the user into integer paise without
 * floating-point currency. Commas, spaces, a leading ₹ and "Rs" are tolerated.
 */
export function parseGoalInput(raw: string): GoalParseResult {
  const cleaned = raw
    .trim()
    .replace(/^(?:₹|rs\.?|inr)\s*/i, "")
    .replace(/[,\s]/g, "");
  if (!cleaned) return { ok: false, reason: "empty" };
  if (!/^\d{1,12}$/.test(cleaned)) return { ok: false, reason: "invalid" };

  const rupees = Number.parseInt(cleaned, 10);
  const paise = rupees * 100;
  if (
    !Number.isSafeInteger(paise) ||
    paise < MIN_GOAL_PAISE ||
    paise > MAX_GOAL_PAISE
  ) {
    return { ok: false, reason: "range" };
  }
  return { ok: true, goalPaise: paise };
}

/** Whole-rupee display value for the goal input, e.g. 500_000 → "5000". */
export function goalInputValue(goalPaise: number): string {
  return String(Math.max(0, Math.round(goalPaise / 100)));
}
