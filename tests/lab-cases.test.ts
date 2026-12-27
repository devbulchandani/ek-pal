import { describe, expect, it } from "vitest";
import {
  LAB_CASES,
  LIVE_LAB_CASES,
  type LabCase,
} from "@/lib/lab-cases";
import { MAX_TEXT_CHARS, LANGUAGES } from "@/lib/types";

function caseId(id: string): LabCase {
  const found = LAB_CASES.find((labCase) => labCase.id === id);
  if (!found) throw new Error(`Missing lab case: ${id}`);
  return found;
}

describe("Voice Lab cases", () => {
  it("keeps a complete 10–15 case plan: 12 live cases plus one local validation case", () => {
    expect(LAB_CASES.length).toBeGreaterThanOrEqual(10);
    expect(LAB_CASES.length).toBeLessThanOrEqual(15);
    expect(LAB_CASES).toHaveLength(13);
    expect(LIVE_LAB_CASES).toHaveLength(12);
    expect(LIVE_LAB_CASES).toEqual(
      LAB_CASES.filter((labCase) => labCase.expected === "audio"),
    );
  });

  it("uses unique, URL-safe case ids and valid fields", () => {
    const ids = LAB_CASES.map((labCase) => labCase.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const labCase of LAB_CASES) {
      expect(labCase.id).toMatch(/^[a-z0-9-]+$/);
      expect(labCase.title.trim().length).toBeGreaterThan(3);
      expect(labCase.focus.trim().length).toBeGreaterThan(3);
      expect(LANGUAGES).toContain(labCase.language);
      expect(labCase.text.trim().length).toBeGreaterThan(10);
    }
  });

  it("keeps every live TTS text at or under the 500-character limit", () => {
    for (const labCase of LIVE_LAB_CASES) {
      expect(labCase.expected).toBe("audio");
      expect(labCase.text.length).toBeLessThanOrEqual(MAX_TEXT_CHARS);
      expect(labCase.text.trim()).toBe(labCase.text);
    }
  });

  it("has an exact 500-character boundary case and a 501-character validation case", () => {
    const boundary = caseId("boundary-500");
    expect(boundary.expected).toBe("audio");
    expect(boundary.text).toHaveLength(500);
    expect(boundary.text.endsWith("clear mind.")).toBe(true);

    const overLimit = caseId("over-500-validation");
    expect(overLimit.expected).toBe("validation-error");
    expect(overLimit.expectedErrorCode).toBe("INVALID_INPUT");
    expect(overLimit.expectedHttpStatus).toBe(400);
    expect(overLimit.text).toHaveLength(501);
    expect(overLimit.text.startsWith(boundary.text)).toBe(true);
    expect(overLimit.note).toContain("no live voice call");
  });

  it("covers numbers, brands, native scripts, Hinglish mapping, tags and a two-sentence emotional line", () => {
    const ids = new Set(LAB_CASES.map((labCase) => labCase.id));
    for (const required of [
      "amount-numbers",
      "brand-names",
      "hindi-native",
      "hinglish-ui-hindi-audio",
      "emotion-tag-happy",
      "sound-tag-sigh",
      "two-sentence-emotional",
      "boundary-500",
      "over-500-validation",
    ]) {
      expect(ids.has(required)).toBe(true);
    }

    expect(caseId("amount-numbers").text).toContain("₹1,00,000");
    expect(caseId("brand-names").text).toContain("Swiggy");
    expect(caseId("brand-names").text).toContain("PhonePe");

    const nativeHindi = caseId("hindi-native");
    expect(nativeHindi.language).toBe("hi");
    expect(nativeHindi.text).toMatch(/[\u0900-\u097F]/);
    expect(nativeHindi.text).not.toMatch(/[a-z]{4,}/i);

    const hinglish = caseId("hinglish-ui-hindi-audio");
    expect(hinglish.language).toBe("hi");
    expect(hinglish.uiCopy).toContain("Ek pal ruko");
    expect(hinglish.text).toMatch(/[\u0900-\u097F]/);
    expect(hinglish.text).not.toMatch(/[a-z]{4,}/i);

    const emotion = caseId("emotion-tag-happy");
    expect(emotion.text).toContain("<happy>");
    expect(emotion.text).toContain("</happy>");

    const sound = caseId("sound-tag-sigh");
    expect(sound.text).toContain("[SIGH]");

    const emotional = caseId("two-sentence-emotional");
    expect(emotional.text.match(/[.!?](\s|$)/g)?.length).toBe(2);
  });

  it("covers all four app languages with native-script Marathi, Bengali and Hindi lines", () => {
    for (const language of LANGUAGES) {
      expect(
        LIVE_LAB_CASES.some(
          (labCase) =>
            labCase.language === language && labCase.expected === "audio",
        ),
      ).toBe(true);
    }
    expect(caseId("marathi-coach").text).toMatch(/[\u0900-\u097F]/);
    expect(caseId("bengali-coach").text).toMatch(/[\u0980-\u09FF]/);
    expect(caseId("bengali-recap").text).toMatch(/[\u0980-\u09FF]/);
    expect(caseId("hindi-goal-number").text).toContain("₹480");
  });
});
