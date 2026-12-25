import { describe, expect, it } from "vitest";
import { evaluateRules, isLateNight, RULE_LABELS } from "@/lib/rules";

const base = {
  amountPaise: 48_000,
  category: "food_delivery" as const,
  kind: "want" as const,
  localHour: 14,
};

describe("evaluateRules", () => {
  it("never pauses a need, even late at night for food delivery", () => {
    expect(
      evaluateRules({ ...base, kind: "need", localHour: 23 }),
    ).toEqual({
      pauseSeconds: 0,
      ruleId: "need",
      ruleLabel: RULE_LABELS.need,
    });
  });

  it("leaves wants and habits under ₹100 alone", () => {
    expect(evaluateRules({ ...base, amountPaise: 9_999 })).toMatchObject({
      pauseSeconds: 0,
      ruleId: "small_want",
    });
    expect(
      evaluateRules({ ...base, kind: "habit", amountPaise: 1 }),
    ).toMatchObject({ pauseSeconds: 0, ruleId: "small_want" });
  });

  it("sets a one-minute pause for ₹100–₹999 wants and habits", () => {
    expect(evaluateRules({ ...base, amountPaise: 10_000 })).toEqual({
      pauseSeconds: 60,
      ruleId: "pause_60",
      ruleLabel: RULE_LABELS.pause_60,
    });
    expect(
      evaluateRules({ ...base, kind: "habit", amountPaise: 99_999 }),
    ).toMatchObject({ pauseSeconds: 60, ruleId: "pause_60" });
  });

  it("sets a ten-minute pause for wants and habits of ₹1,000 or more", () => {
    expect(evaluateRules({ ...base, amountPaise: 100_000 })).toEqual({
      pauseSeconds: 600,
      ruleId: "pause_600",
      ruleLabel: RULE_LABELS.pause_600,
    });
    expect(
      evaluateRules({ ...base, kind: "habit", amountPaise: 1_000_000 }),
    ).toMatchObject({ pauseSeconds: 600, ruleId: "pause_600" });
  });

  it("gives late-night food delivery the longer ten-minute pause", () => {
    expect(evaluateRules({ ...base, localHour: 21 })).toEqual({
      pauseSeconds: 600,
      ruleId: "late_night_food",
      ruleLabel: RULE_LABELS.late_night_food,
    });
    expect(evaluateRules({ ...base, localHour: 0 })).toMatchObject({
      pauseSeconds: 600,
      ruleId: "late_night_food",
    });
    expect(evaluateRules({ ...base, localHour: 1 })).toMatchObject({
      pauseSeconds: 600,
      ruleId: "late_night_food",
    });
  });

  it("applies the longest pause when the late-night and amount rules both match", () => {
    expect(evaluateRules({ ...base, amountPaise: 80_000, localHour: 22 }))
      .toMatchObject({ pauseSeconds: 600, ruleId: "late_night_food" });
    expect(evaluateRules({ ...base, amountPaise: 150_000, localHour: 22 }))
      .toMatchObject({ pauseSeconds: 600, ruleId: "late_night_food" });
    // A tiny late-night food order still gets the longer rule.
    expect(evaluateRules({ ...base, amountPaise: 5_000, localHour: 22 }))
      .toMatchObject({ pauseSeconds: 600, ruleId: "late_night_food" });
  });

  it("does not apply the late-night rule at 02:00, 20:59, or to other categories", () => {
    expect(evaluateRules({ ...base, localHour: 2 })).toMatchObject({
      pauseSeconds: 60,
      ruleId: "pause_60",
    });
    expect(evaluateRules({ ...base, localHour: 20 })).toMatchObject({
      pauseSeconds: 60,
      ruleId: "pause_60",
    });
    expect(
      evaluateRules({ ...base, category: "shopping", localHour: 23 }),
    ).toMatchObject({ pauseSeconds: 60, ruleId: "pause_60" });
    expect(
      evaluateRules({
        ...base,
        amountPaise: 5_000,
        category: "shopping",
        localHour: 23,
      }),
    ).toMatchObject({ pauseSeconds: 0, ruleId: "small_want" });
  });

  it("matches the documented late-night window boundaries", () => {
    expect(isLateNight(20)).toBe(false);
    expect(isLateNight(21)).toBe(true);
    expect(isLateNight(0)).toBe(true);
    expect(isLateNight(1)).toBe(true);
    expect(isLateNight(2)).toBe(false);
  });

  it("rejects invalid amounts and local hours", () => {
    expect(() => evaluateRules({ ...base, amountPaise: -1 })).toThrow(
      RangeError,
    );
    expect(() => evaluateRules({ ...base, amountPaise: 10.5 })).toThrow(
      RangeError,
    );
    expect(() => evaluateRules({ ...base, localHour: 24 })).toThrow(
      RangeError,
    );
    expect(() => evaluateRules({ ...base, localHour: 12.5 })).toThrow(
      RangeError,
    );
  });
});
