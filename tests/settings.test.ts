import { describe, expect, it } from "vitest";
import { goalInputValue, parseGoalInput } from "@/lib/settings";
import { MAX_GOAL_PAISE } from "@/lib/types";

describe("parseGoalInput", () => {
  it.each([
    ["5000", 500_000],
    ["₹5,000", 500_000],
    ["Rs 2500", 250_000],
    ["1,00,000", 10_000_000],
    ["100", 10_000],
    ["100000000", MAX_GOAL_PAISE],
    ["  7500  ", 750_000],
  ])("parses %j into %d paise", (raw, expected) => {
    expect(parseGoalInput(raw)).toEqual({ ok: true, goalPaise: expected });
  });

  it.each([
    ["", "empty"],
    ["   ", "empty"],
    ["99", "range"],
    ["0", "range"],
    ["100000001", "range"],
    ["12.5", "invalid"],
    ["1e5", "invalid"],
    ["-500", "invalid"],
    ["abc", "invalid"],
    ["₹", "empty"],
    ["1234567890123", "invalid"],
  ])("rejects %j with %s", (raw, reason) => {
    expect(parseGoalInput(raw)).toEqual({ ok: false, reason });
  });
});

describe("goalInputValue", () => {
  it("shows a goal in whole rupees for the text input", () => {
    expect(goalInputValue(500_000)).toBe("5000");
    expect(goalInputValue(100_000_000)).toBe("1000000");
    expect(goalInputValue(10_000)).toBe("100");
  });
});
