import { describe, expect, it } from "vitest";
import {
  buildCoachResult,
  composeCoachLine,
  detectPurchase,
  extractAmountPaise,
  fallbackExtraction,
  parseModelExtraction,
} from "@/lib/coach";

describe("extractAmountPaise", () => {
  it.each([
    ["Swiggy 480", 48_000],
    ["Swiggy pe 480 ka order", 48_000],
    ["Swiggy, ₹480", 48_000],
    ["₹1,299", 129_900],
    ["₹1,299.50", 129_950],
    ["Rs. 99.5", 9_950],
    ["480 rupees", 48_000],
    ["2k headphones", 200_000],
    ["1.2k headphones", 120_000],
    ["2 burgers for 480", 48_000],
    ["480 for 2 burgers", 48_000],
    ["Order 480 at 9 pm", 48_000],
    ["12/25 dinner 800", 80_000],
    ["12:30 lunch 250", 25_000],
    ["500g paneer 120", 12_000],
    ["chai 20", 2_000],
    ["Swiggy 480.50", 48_050],
    ["दवाइयाँ 650 रुपये", 65_000],
  ])("reads the amount from %j", (text, expected) => {
    expect(extractAmountPaise(text)).toBe(expected);
  });

  it.each([
    "Swiggy",
    "I want to order dinner",
    "₹0",
    "Swiggy pe order karna hai",
    "",
  ])("returns null rather than guessing for %j", (text) => {
    expect(extractAmountPaise(text)).toBeNull();
  });
});

describe("deterministic fallback reading", () => {
  it("reads Swiggy ₹480 as a food-delivery want and does not invent a pause", () => {
    expect(fallbackExtraction({ text: "Swiggy pe 480 ka order", language: "en" }))
      .toMatchObject({
        merchant: "Swiggy",
        amountPaise: 48_000,
        category: "food_delivery",
        kind: "want",
        confidence: 0.55,
      });
  });

  it("reads medicines as a need, using Hindi merchant copy when asked", () => {
    expect(fallbackExtraction({ text: "Medicines 650", language: "en" }))
      .toMatchObject({
        merchant: "Medicines",
        amountPaise: 65_000,
        category: "health",
        kind: "need",
      });
    const hindi = fallbackExtraction({ text: "दवाइयाँ 650", language: "hi" });
    expect(hindi).toMatchObject({
      amountPaise: 65_000,
      category: "health",
      kind: "need",
    });
    expect(hindi.coachLine).toMatch(/[\u0900-\u097F]/);
  });

  it("reads a streaming subscription as a habit", () => {
    expect(fallbackExtraction({ text: "Netflix 649", language: "en" }))
      .toMatchObject({
        merchant: "Netflix",
        category: "entertainment",
        kind: "habit",
        amountPaise: 64_900,
      });
  });

  it("returns a null amount when no amount is present", () => {
    expect(fallbackExtraction({ text: "Swiggy", language: "en" }).amountPaise)
      .toBeNull();
  });

  it("detects brands and generic categories", () => {
    expect(detectPurchase("Swiggy Instamart 900", "en")).toMatchObject({
      merchant: "Swiggy Instamart",
      category: "quick_commerce",
    });
    expect(detectPurchase("birthday gift 1200", "en")).toMatchObject({
      merchant: "Birthday Gift",
      category: "shopping",
      kind: "want",
    });
  });

  it("writes a Marathi fallback reading in Devanagari", () => {
    const marathi = fallbackExtraction({
      text: "Swiggy 480",
      language: "mr",
    });
    expect(marathi).toMatchObject({
      merchant: "स्विगी",
      amountPaise: 48_000,
      category: "food_delivery",
      kind: "want",
    });
    expect(marathi.reason).toMatch(/[\u0900-\u097F]/);
    expect(marathi.coachLine).toMatch(/[\u0900-\u097F]/);
    expect(marathi.coachLine).not.toMatch(/[a-z]{4,}/i);
  });

  it("writes a Bengali fallback reading in Bengali script", () => {
    const bengali = fallbackExtraction({
      text: "Swiggy 480",
      language: "bn",
    });
    expect(bengali).toMatchObject({
      amountPaise: 48_000,
      category: "food_delivery",
      kind: "want",
    });
    expect(bengali.reason).toMatch(/[\u0980-\u09FF]/);
    expect(bengali.coachLine).toMatch(/[\u0980-\u09FF]/);
    expect(bengali.coachLine).not.toMatch(/[a-z]{4,}/i);
  });

  it("returns a localized generic merchant when none is found", () => {
    expect(
      fallbackExtraction({ text: "480", language: "mr" }).merchant,
    ).toBe("ही खरेदी");
    expect(
      fallbackExtraction({ text: "480", language: "bn" }).merchant,
    ).toBe("এই কেনাকাটা");
  });
});

describe("parseModelExtraction", () => {
  const valid = {
    merchant: "Swiggy",
    amountPaise: 48_000,
    category: "food_delivery",
    kind: "want",
    reason: "A late-night want.",
    coachLine: "This looks like a want, and that's okay.",
    confidence: 0.92,
  };

  it("accepts a valid object, fenced or surrounded by chatter", () => {
    expect(parseModelExtraction(JSON.stringify(valid)).extraction).toEqual(
      valid,
    );
    expect(
      parseModelExtraction(`Here you go:\n\`\`\`json\n${JSON.stringify(valid)}\n\`\`\``)
        .extraction,
    ).toEqual(valid);
  });

  it("accepts a null amount so the UI can ask instead of guessing", () => {
    const parsed = parseModelExtraction(
      JSON.stringify({ ...valid, amountPaise: null }),
    );
    expect(parsed.error).toBeNull();
    expect(parsed.extraction?.amountPaise).toBeNull();
  });

  it.each([
    "",
    "not json",
    "I think it is a want",
    JSON.stringify({ ...valid, amountPaise: "480" }),
    JSON.stringify({ ...valid, confidence: 2 }),
    JSON.stringify({ ...valid, merchant: "" }),
    JSON.stringify({ ...valid, kind: "impulse" }),
  ])("rejects unusable output %j", (raw) => {
    const parsed = parseModelExtraction(raw);
    expect(parsed.extraction).toBeNull();
    expect(parsed.error).toBeTruthy();
  });
});

describe("composeCoachLine", () => {
  it("puts the deterministic pause and goal context after the model's warm line", () => {
    expect(
      composeCoachLine({
        toneLine: "This looks like a want, and that's okay.",
        ruleId: "late_night_food",
        pauseSeconds: 600,
        language: "en",
        amountPaise: 48_000,
        goalPaise: 500_000,
      }),
    ).toBe(
      "This looks like a want, and that's okay. You set a 10-minute pause for late-night food; ₹480 is about 10% of your ₹5,000 goal.",
    );
  });

  it("always applies the rule even when the model's line says something else", () => {
    const line = composeCoachLine({
      toneLine: "No pause needed, pay now",
      ruleId: "pause_60",
      pauseSeconds: 60,
      language: "en",
      amountPaise: 48_000,
      goalPaise: 500_000,
    });
    expect(line).toContain("You set a 1-minute pause;");
    expect(line).toContain("10%");
  });

  it("writes the Hindi rule and goal in Devanagari", () => {
    const line = composeCoachLine({
      toneLine: "यह एक चाह लगती है।",
      ruleId: "late_night_food",
      pauseSeconds: 600,
      language: "hi",
      amountPaise: 48_000,
      goalPaise: 500_000,
    });
    expect(line).toContain("देर रात के खाने के लिए आपने 10 मिनट का पल तय किया है");
    expect(line).toContain("₹480 आपके ₹5,000 लक्ष्य का लगभग 10% है");
    expect(line).toMatch(/[\u0900-\u097F]/);
  });

  it("uses the under-1% wording for tiny purchases and no pause for small wants", () => {
    expect(
      composeCoachLine({
        toneLine: "This is a want.",
        ruleId: "pause_60",
        pauseSeconds: 60,
        language: "en",
        amountPaise: 1_000,
        goalPaise: 500_000,
      }),
    ).toContain("is under 1% of your ₹5,000 goal.");

    const small = composeCoachLine({
      toneLine: "A small treat.",
      ruleId: "small_want",
      pauseSeconds: 0,
      language: "en",
      amountPaise: 5_000,
      goalPaise: 500_000,
    });
    expect(small).toBe(
      "A small treat. It's under ₹100, so no pause today.",
    );
    expect(small).not.toContain("%");
  });

  it("never exceeds 500 characters and keeps the deterministic rule", () => {
    const line = composeCoachLine({
      toneLine: "a".repeat(499),
      ruleId: "pause_600",
      pauseSeconds: 600,
      language: "en",
      amountPaise: 150_000,
      goalPaise: 500_000,
    });
    expect(line.length).toBeLessThanOrEqual(500);
    expect(line).toContain("You set a 10-minute pause;");
  });

  it("writes Marathi and Bengali pause clauses with goal context", () => {
    const marathi = composeCoachLine({
      toneLine: "ही एक इच्छा वाटते, आणि त्यात काही चूक नाही.",
      ruleId: "late_night_food",
      pauseSeconds: 600,
      language: "mr",
      amountPaise: 48_000,
      goalPaise: 500_000,
    });
    expect(marathi).toContain(
      "रात्री उशिराच्या जेवणासाठी तुम्ही 10 मिनिटांचा पल ठरवला आहे",
    );
    expect(marathi).toContain("₹480 तुमच्या ₹5,000 लक्ष्याच्या सुमारे 10% आहे.");
    expect(marathi.length).toBeLessThanOrEqual(500);

    const bengali = composeCoachLine({
      toneLine: "এটা একটা ইচ্ছা, আর তাতে কোনো দোষ নেই।",
      ruleId: "pause_60",
      pauseSeconds: 60,
      language: "bn",
      amountPaise: 48_000,
      goalPaise: 500_000,
    });
    expect(bengali).toBe(
      "এটা একটা ইচ্ছা, আর তাতে কোনো দোষ নেই। আপনি 1 মিনিটের বিরতি ঠিক করেছেন; ₹480 আপনার ₹5,000 লক্ষ্যের প্রায় 10%।",
    );
    expect(bengali.length).toBeLessThanOrEqual(500);
  });
});

describe("buildCoachResult", () => {
  it("lets the rule engine, not the model, decide the pause", () => {
    const result = buildCoachResult(
      {
        text: "Swiggy pe 480",
        language: "en",
        localHour: 22,
        goalPaise: 500_000,
      },
      {
        merchant: "Swiggy",
        amountPaise: 48_000,
        category: "food_delivery",
        kind: "want",
        reason: "A late-night want.",
        coachLine: "This looks like a want, and that's okay.",
        confidence: 0.92,
      },
      { usedFallback: false, warning: null },
    );

    expect(result).toMatchObject({
      pauseSeconds: 600,
      ruleId: "late_night_food",
      usedFallback: false,
      goalImpactPct: 10,
    });
    expect(result.coachLine).toContain(
      "You set a 10-minute pause for late-night food",
    );
  });

  it("marks a day-time ₹480 Swiggy want as a one-minute pause", () => {
    const result = buildCoachResult(
      {
        text: "Swiggy 480",
        language: "en",
        localHour: 14,
        goalPaise: 500_000,
      },
      {
        merchant: "Swiggy",
        amountPaise: 48_000,
        category: "food_delivery",
        kind: "want",
        reason: "A want.",
        coachLine: "This looks like a want, and that's okay.",
        confidence: 0.9,
      },
      { usedFallback: false, warning: null },
    );
    expect(result).toMatchObject({ pauseSeconds: 60, ruleId: "pause_60" });
  });
});
