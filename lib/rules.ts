import type { Category, SpendKind } from "@/lib/types";

export const RULE_IDS = [
  "need",
  "small_want",
  "pause_60",
  "pause_600",
  "late_night_food",
] as const;
export type RuleId = (typeof RULE_IDS)[number];

export interface RuleInput {
  amountPaise: number;
  category: Category;
  kind: SpendKind;
  /** Local wall-clock hour, 0–23. */
  localHour: number;
}

export interface RuleResult {
  pauseSeconds: number;
  ruleId: RuleId;
  ruleLabel: string;
}

export const RULE_LABELS: Record<RuleId, string> = {
  need: "A need — no pause",
  small_want: "A small want under ₹100 — no pause",
  pause_60: "A want or habit between ₹100 and ₹999 — 1-minute pause",
  pause_600: "A want or habit of ₹1,000 or more — 10-minute pause",
  late_night_food: "Late-night food delivery — 10-minute pause",
};

const SMALL_WANT_LIMIT_PAISE = 10_000;
const LARGE_WANT_LIMIT_PAISE = 100_000;
const ONE_MINUTE = 60;
const TEN_MINUTES = 600;

export function isLateNight(localHour: number): boolean {
  return localHour >= 21 || localHour < 2;
}

/**
 * Deterministic rule engine. If more than one rule applies to a want/habit,
 * the longest pause wins. A need always exits without a pause; "It was a need"
 * is the user's explicit override of any other classification.
 */
export function evaluateRules(input: RuleInput): RuleResult {
  const { amountPaise, category, kind, localHour } = input;

  if (!Number.isSafeInteger(amountPaise) || amountPaise < 0) {
    throw new RangeError("amountPaise must be a non-negative safe integer");
  }
  if (!Number.isInteger(localHour) || localHour < 0 || localHour > 23) {
    throw new RangeError("localHour must be an integer from 0 to 23");
  }

  if (kind === "need") {
    return { pauseSeconds: 0, ruleId: "need", ruleLabel: RULE_LABELS.need };
  }

  const candidates: RuleResult[] = [];

  // Add the more specific late-night rule first so it wins a tie on duration.
  if (category === "food_delivery" && isLateNight(localHour)) {
    candidates.push({
      pauseSeconds: TEN_MINUTES,
      ruleId: "late_night_food",
      ruleLabel: RULE_LABELS.late_night_food,
    });
  }

  if (amountPaise < SMALL_WANT_LIMIT_PAISE) {
    candidates.push({
      pauseSeconds: 0,
      ruleId: "small_want",
      ruleLabel: RULE_LABELS.small_want,
    });
  } else if (amountPaise < LARGE_WANT_LIMIT_PAISE) {
    candidates.push({
      pauseSeconds: ONE_MINUTE,
      ruleId: "pause_60",
      ruleLabel: RULE_LABELS.pause_60,
    });
  } else {
    candidates.push({
      pauseSeconds: TEN_MINUTES,
      ruleId: "pause_600",
      ruleLabel: RULE_LABELS.pause_600,
    });
  }

  const winner = candidates.reduce((best, candidate) =>
    candidate.pauseSeconds > best.pauseSeconds ? candidate : best,
  );

  return winner;
}
