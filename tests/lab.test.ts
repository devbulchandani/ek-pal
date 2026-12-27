import { describe, expect, it } from "vitest";
import { LAB_CASES } from "@/lib/lab-cases";
import {
  LAB_STORAGE_KEY,
  buildLabExportJson,
  buildLabFeedbackMarkdown,
  clearLabState,
  createInitialLabState,
  formatLabMs,
  formatLabTimestamp,
  labLanguageLabel,
  labResultStatusLabel,
  loadLabState,
  saveLabState,
  summarizeLabState,
  withLabRating,
  withLabResult,
  type LabResult,
  type LabState,
} from "@/lib/lab";
import type { StorageLike } from "@/lib/storage";

const NOW_MS = Date.UTC(2026, 11, 27, 9, 30, 0); // 15:00 IST

function result(
  caseId: string,
  overrides: Partial<LabResult> = {},
): LabResult {
  return {
    caseId,
    ranAt: "2026-12-27T09:20:00.000Z",
    status: "generated",
    httpStatus: 200,
    latencyMs: 3_000,
    requestId: `req-${caseId}`,
    warnings: [],
    modelTier: "latest",
    audioBytes: 240_000,
    errorCode: null,
    errorMessage: null,
    ...overrides,
  };
}

function sampleState(): LabState {
  let state = createInitialLabState();
  state = withLabResult(
    state,
    result("amount-numbers", { latencyMs: 2_500, requestId: "req-amount-numbers" }),
  );
  state = withLabResult(
    state,
    result("boundary-500", {
      latencyMs: 5_400,
      requestId: "req-boundary-500",
      warnings: ["Part of the audio could not be quality-checked."],
    }),
  );
  state = withLabResult(
    state,
    result("over-500-validation", {
      status: "rejected",
      httpStatus: 400,
      latencyMs: 12,
      requestId: null,
      audioBytes: null,
      modelTier: null,
      errorCode: "INVALID_INPUT",
      errorMessage: 'Check the "text" field and try again.',
    }),
  );
  state = withLabResult(
    state,
    result("brand-names", {
      status: "failed",
      httpStatus: 502,
      latencyMs: 1_000,
      requestId: null,
      audioBytes: null,
      modelTier: null,
      errorCode: "VOICE_FAILED",
      errorMessage: "Could not generate the voice.",
    }),
  );
  state = withLabRating(state, "amount-numbers", {
    score: 4,
    notes: "Clear numbers.\nSlight pause before ₹5,000.",
  });
  state = withLabRating(state, "boundary-500", { score: 5 });
  return state;
}

class MemoryStorage implements StorageLike {
  private readonly map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}

describe("lab state helpers", () => {
  it("starts empty with version 1", () => {
    expect(createInitialLabState()).toEqual({
      version: 1,
      results: {},
      ratings: {},
    });
  });

  it("stores results by case id and replaces only that case on a re-run", () => {
    let state = createInitialLabState();
    state = withLabResult(state, result("amount-numbers"));
    state = withLabResult(
      state,
      result("brand-names", { requestId: "req-brand-1" }),
    );
    state = withLabResult(
      state,
      result("brand-names", { requestId: "req-brand-2", latencyMs: 4_100 }),
    );
    expect(Object.keys(state.results)).toHaveLength(2);
    expect(state.results["brand-names"]).toMatchObject({
      requestId: "req-brand-2",
      latencyMs: 4_100,
    });
  });

  it("merges rating patches, allows clearing a score, and rejects invalid ratings", () => {
    let state = withLabRating(createInitialLabState(), "amount-numbers", {
      score: 4,
    });
    state = withLabRating(state, "amount-numbers", {
      notes: "Good pacing.",
    });
    expect(state.ratings["amount-numbers"]).toEqual({
      score: 4,
      notes: "Good pacing.",
    });
    state = withLabRating(state, "amount-numbers", { score: null });
    expect(state.ratings["amount-numbers"]).toEqual({
      score: null,
      notes: "Good pacing.",
    });
    state = withLabRating(state, "amount-numbers", { score: 9 });
    expect(state.ratings["amount-numbers"]).toEqual({
      score: null,
      notes: "",
    });
  });
});

describe("lab persistence", () => {
  it("round-trips state through storage", () => {
    const storage = new MemoryStorage();
    const state = sampleState();
    expect(saveLabState(state, storage)).toBe(true);
    expect(storage.getItem(LAB_STORAGE_KEY)).toBeTruthy();
    expect(loadLabState(storage)).toEqual(state);
  });

  it("falls back to an empty lab for missing, corrupt or invalid stored data", () => {
    const storage = new MemoryStorage();
    expect(loadLabState(storage)).toEqual(createInitialLabState());

    storage.setItem(LAB_STORAGE_KEY, "{not json");
    expect(loadLabState(storage)).toEqual(createInitialLabState());

    storage.setItem(
      LAB_STORAGE_KEY,
      JSON.stringify({ version: 2, results: {}, ratings: {} }),
    );
    expect(loadLabState(storage)).toEqual(createInitialLabState());

    storage.setItem(
      LAB_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        results: { bad: { caseId: "bad", status: "mystery" } },
        ratings: {},
      }),
    );
    expect(loadLabState(storage)).toEqual(createInitialLabState());
    expect(loadLabState(null)).toEqual(createInitialLabState());
  });

  it("clears saved lab data and tolerates storage failures", () => {
    const storage = new MemoryStorage();
    saveLabState(sampleState(), storage);
    clearLabState(storage);
    expect(storage.getItem(LAB_STORAGE_KEY)).toBeNull();

    const broken: StorageLike = {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
      removeItem() {
        throw new Error("blocked");
      },
    };
    expect(loadLabState(broken)).toEqual(createInitialLabState());
    expect(saveLabState(sampleState(), broken)).toBe(false);
    expect(() => clearLabState(broken)).not.toThrow();
  });
});

describe("summarizeLabState", () => {
  it("counts checked, generated, rejected, failed, warnings and ratings", () => {
    const summary = summarizeLabState(sampleState());
    expect(summary).toEqual({
      totalCases: 13,
      liveCases: 12,
      checkedCases: 4,
      pendingCases: 9,
      liveAttempts: 3,
      generatedCount: 2,
      rejectedCount: 1,
      failureCount: 1,
      warningCount: 1,
      ratedCount: 2,
      averageRating: 4.5,
      latencyMinMs: 2_500,
      latencyMedianMs: 3_950,
      latencyMaxMs: 5_400,
    });
  });

  it("reports an empty summary cleanly", () => {
    expect(summarizeLabState(createInitialLabState())).toMatchObject({
      checkedCases: 0,
      generatedCount: 0,
      failureCount: 0,
      warningCount: 0,
      ratedCount: 0,
      averageRating: null,
      latencyMinMs: null,
      latencyMedianMs: null,
      latencyMaxMs: null,
    });
  });

  it("computes a single-clip median and ignores validation rejections for latency", () => {
    const state = withLabResult(
      createInitialLabState(),
      result("hindi-native", { latencyMs: 2_345 }),
    );
    expect(summarizeLabState(state)).toMatchObject({
      latencyMinMs: 2_345,
      latencyMedianMs: 2_345,
      latencyMaxMs: 2_345,
      ratedCount: 0,
      averageRating: null,
    });
  });
});

describe("lab labels and formatting", () => {
  it("formats milliseconds, timestamps and language labels", () => {
    expect(formatLabMs(null)).toBe("—");
    expect(formatLabMs(3_744)).toBe("3,744 ms");
    expect(formatLabTimestamp(0)).toBe("not stamped yet");
    expect(formatLabTimestamp(NOW_MS)).toMatch(/^27 Dec 2026, .* IST$/);
    expect(labLanguageLabel("en")).toBe("English (en-IN)");
    expect(labLanguageLabel("hi")).toBe("Hindi (hi-IN)");
    expect(labLanguageLabel("mr")).toBe("Marathi (mr-IN)");
    expect(labLanguageLabel("bn")).toBe("Bengali (bn-IN)");
    expect(labResultStatusLabel(result("x"))).toBe("Audio generated");
    expect(
      labResultStatusLabel(result("x", { status: "rejected" })),
    ).toBe("Rejected locally as expected");
    expect(labResultStatusLabel(result("x", { status: "failed" }))).toBe(
      "Failed",
    );
  });
});

describe("buildLabFeedbackMarkdown", () => {
  const markdown = buildLabFeedbackMarkdown(sampleState(), NOW_MS);

  it("renders the public-safe title, timestamp and summary", () => {
    expect(markdown).toContain(
      "# Voice Lab feedback — Sarvam's latest TTS model",
    );
    expect(markdown).toMatch(/Generated: 27 Dec 2026, .* IST/);
    expect(markdown).toContain(
      "Status: 4 of 13 cases checked · 2 clips generated · 1 expected validation rejection(s) · 1 unexpected failure(s) · 1 warning(s)",
    );
    expect(markdown).toContain(
      "| Latency (min / median / max) | 2,500 ms / 3,950 ms / 5,400 ms |",
    );
    expect(markdown).toContain(
      "| Ratings | 2 of 2 clips rated, average 4.5/5 |",
    );
  });

  it("includes request IDs, warnings, ratings and multi-line notes per case", () => {
    expect(markdown).toContain("### 01. Amounts and percentages");
    expect(markdown).toContain(
      "- **Request ID:** `req-amount-numbers`",
    );
    expect(markdown).toContain("- **Rating:** 4/5");
    expect(markdown).toContain(
      "- **Listening notes:** Clear numbers. Slight pause before ₹5,000.",
    );
    expect(markdown).toContain(
      "- **Warnings:** “Part of the audio could not be quality-checked.”",
    );
    expect(markdown).toContain("### 13. Over the limit: 501 characters");
    expect(markdown).toContain("- **Result:** Rejected locally as expected");
    expect(markdown).toContain("- **HTTP status:** 400 · **Latency:** 12 ms");
    expect(markdown).toContain(
      '- **Error:** `INVALID_INPUT` — Check the "text" field and try again.',
    );
    expect(markdown).toContain("- **Rating:** not rated");
    expect(markdown).toContain("- **Result:** Failed");
    expect(markdown).toContain("- **Result:** not run yet");
  });

  it("lists only the actual failures and warnings in the auto-captured section", () => {
    const section = markdown.split("## Auto-captured failures and warnings")[1] ?? "";
    expect(section).toContain("`brand-names` failed with VOICE_FAILED");
    expect(section).toContain(
      "`boundary-500` generated with warnings: “Part of the audio could not be quality-checked.”",
    );
    expect(section).not.toContain("`amount-numbers` failed");
    expect(section).not.toContain("`over-500-validation`");
  });

  it("contains all case texts, including tags and the 500-character boundary", () => {
    for (const labCase of LAB_CASES) {
      expect(markdown).toContain(labCase.text);
    }
    expect(markdown).toContain("<happy>You paused before paying");
    expect(markdown).toContain("[SIGH] That delivery order");
  });

  it("never exports audio bytes, speaker identifiers or model identifiers", () => {
    const lower = markdown.toLowerCase();
    expect(lower).not.toContain("audiobase64");
    expect(lower).not.toContain("speaker");
    expect(markdown).toContain(
      "Only public-safe fields are exported: case text, status, HTTP code, latency, request ID, warnings, rating and notes.",
    );
  });

  it("handles an empty lab and says none of the clips are rated yet", () => {
    const empty = buildLabFeedbackMarkdown(createInitialLabState(), 0);
    expect(empty).toContain("Generated: not stamped yet");
    expect(empty).toContain("| Ratings | No clips yet |");
    expect(empty).toContain("- **Result:** not run yet");
    expect(empty).toContain(
      "- No unexpected failures or upstream warnings were recorded.",
    );
  });
});

describe("buildLabExportJson", () => {
  const payload = JSON.parse(
    buildLabExportJson(sampleState(), NOW_MS),
  ) as {
    app: string;
    exportedAt: string | null;
    modelReference: string;
    schemaVersion: number;
    summary: { checkedCases: number; generatedCount: number; warningCount: number };
    cases: {
      id: string;
      languageCode: string;
      result: { requestId: string | null; warnings: string[] } | null;
      rating: { score: number | null; notes: string } | null;
    }[];
  };

  it("exports safe metadata for all cases and ratings", () => {
    expect(payload.app).toBe("Ek Pal Voice Lab");
    expect(payload.exportedAt).toBe(new Date(NOW_MS).toISOString());
    expect(payload.modelReference).toBe("Sarvam's latest TTS model");
    expect(payload.schemaVersion).toBe(1);
    expect(payload.summary).toMatchObject({
      checkedCases: 4,
      generatedCount: 2,
      warningCount: 1,
    });
    expect(payload.cases).toHaveLength(13);

    const amount = payload.cases.find((item) => item.id === "amount-numbers");
    expect(amount?.languageCode).toBe("en-IN");
    expect(amount?.result?.requestId).toBe("req-amount-numbers");
    expect(amount?.rating).toEqual({
      score: 4,
      notes: "Clear numbers.\nSlight pause before ₹5,000.",
    });

    const hindi = payload.cases.find((item) => item.id === "hindi-goal-number");
    expect(hindi?.languageCode).toBe("hi-IN");
    expect(hindi?.result).toBeNull();
    expect(hindi?.rating).toBeNull();

    const missing = payload.cases.find((item) => item.id === "boundary-500");
    expect(missing?.result?.warnings).toEqual([
      "Part of the audio could not be quality-checked.",
    ]);

    const validation = payload.cases.find(
      (item) => item.id === "over-500-validation",
    );
    expect(validation?.rating).toBeNull();
  });

  it("does not include audio bytes, speaker fields or the model identifier", () => {
    const text = JSON.stringify(payload);
    expect(text).not.toContain("audioBase64");
    expect(text).not.toContain('"speaker"');
    expect(buildLabExportJson(createInitialLabState(), 0)).toContain(
      '"exportedAt": null',
    );
  });
});
