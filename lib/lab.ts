import { z } from "zod";
import { LANGUAGE_OPTIONS, languageLocale } from "@/lib/i18n";
import { LAB_CASES, type LabCase } from "@/lib/lab-cases";
import type { StorageLike } from "@/lib/storage";
import type { Language } from "@/lib/types";

export const LAB_STORAGE_KEY = "ekpal.lab.v1";

export const LabResultSchema = z.object({
  caseId: z.string().min(1).max(80),
  ranAt: z.iso.datetime(),
  status: z.enum(["generated", "rejected", "failed"]),
  httpStatus: z.number().int().min(0).max(599),
  latencyMs: z.number().int().nonnegative(),
  requestId: z.string().nullable(),
  warnings: z.array(z.string()),
  modelTier: z.enum(["latest", "fallback"]).nullable(),
  audioBytes: z.number().int().nonnegative().nullable(),
  errorCode: z.string().nullable(),
  errorMessage: z.string().nullable(),
});
export type LabResult = z.infer<typeof LabResultSchema>;

export const LabRatingSchema = z.object({
  score: z.number().int().min(1).max(5).nullable(),
  notes: z.string().max(1000),
});
export type LabRating = z.infer<typeof LabRatingSchema>;

export const LabStateSchema = z.object({
  version: z.literal(1),
  results: z.record(z.string(), LabResultSchema),
  ratings: z.record(z.string(), LabRatingSchema),
});
export type LabState = z.infer<typeof LabStateSchema>;

export function createInitialLabState(): LabState {
  return { version: 1, results: {}, ratings: {} };
}

function browserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Corrupt or unknown Lab data falls back to an empty lab, never throws. */
export function loadLabState(
  storage: StorageLike | null = browserStorage(),
): LabState {
  if (!storage) return createInitialLabState();
  try {
    const raw = storage.getItem(LAB_STORAGE_KEY);
    if (!raw) return createInitialLabState();
    const parsed: unknown = JSON.parse(raw);
    const validated = LabStateSchema.safeParse(parsed);
    return validated.success ? validated.data : createInitialLabState();
  } catch {
    return createInitialLabState();
  }
}

export function saveLabState(
  state: LabState,
  storage: StorageLike | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(LAB_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearLabState(
  storage: StorageLike | null = browserStorage(),
): void {
  try {
    storage?.removeItem(LAB_STORAGE_KEY);
  } catch {
    // Blocked storage should not stop the lab from being cleared in memory.
  }
}

/** Store the latest result for one case; re-runs replace that case only. */
export function withLabResult(state: LabState, result: LabResult): LabState {
  return {
    ...state,
    results: { ...state.results, [result.caseId]: result },
  };
}

/** Merge a rating patch into the current rating and validate it. */
export function withLabRating(
  state: LabState,
  caseId: string,
  patch: Partial<LabRating>,
): LabState {
  const current = state.ratings[caseId] ?? { score: null, notes: "" };
  const merged = { ...current, ...patch };
  const parsed = LabRatingSchema.safeParse(merged);
  const safe = parsed.success ? parsed.data : { score: null, notes: "" };
  return {
    ...state,
    ratings: { ...state.ratings, [caseId]: safe },
  };
}

export interface LabSummary {
  totalCases: number;
  liveCases: number;
  checkedCases: number;
  pendingCases: number;
  liveAttempts: number;
  generatedCount: number;
  rejectedCount: number;
  failureCount: number;
  warningCount: number;
  ratedCount: number;
  averageRating: number | null;
  latencyMinMs: number | null;
  latencyMedianMs: number | null;
  latencyMaxMs: number | null;
}

export function summarizeLabState(state: LabState): LabSummary {
  const results: LabResult[] = [];
  let checkedCases = 0;
  let liveAttempts = 0;
  let generatedCount = 0;
  let rejectedCount = 0;
  let failureCount = 0;
  let warningCount = 0;
  let ratedCount = 0;
  let ratingTotal = 0;

  for (const labCase of LAB_CASES) {
    const result = state.results[labCase.id];
    if (!result) continue;
    checkedCases += 1;
    results.push(result);
    if (labCase.expected === "audio") liveAttempts += 1;
    warningCount += result.warnings.length;
    if (result.status === "rejected") {
      rejectedCount += 1;
      continue;
    }
    if (result.status === "failed") {
      failureCount += 1;
      continue;
    }
    generatedCount += 1;
    const score = state.ratings[labCase.id]?.score;
    if (typeof score === "number") {
      ratedCount += 1;
      ratingTotal += score;
    }
  }

  const latencies = results
    .filter((result) => result.status === "generated")
    .map((result) => result.latencyMs)
    .sort((a, b) => a - b);
  const middle = Math.floor(latencies.length / 2);
  const median: number | null =
    latencies.length === 0
      ? null
      : latencies.length % 2 === 1
        ? (latencies[middle] ?? null)
        : Math.round(((latencies[middle - 1] ?? 0) + (latencies[middle] ?? 0)) / 2);

  return {
    totalCases: LAB_CASES.length,
    liveCases: LAB_CASES.filter((labCase) => labCase.expected === "audio").length,
    checkedCases,
    pendingCases: LAB_CASES.length - checkedCases,
    liveAttempts,
    generatedCount,
    rejectedCount,
    failureCount,
    warningCount,
    ratedCount,
    averageRating:
      ratedCount === 0 ? null : Math.round((ratingTotal / ratedCount) * 10) / 10,
    latencyMinMs: latencies.length === 0 ? null : (latencies[0] ?? null),
    latencyMedianMs: median,
    latencyMaxMs:
      latencies.length === 0 ? null : (latencies[latencies.length - 1] ?? null),
  };
}

export function labLanguageLabel(language: Language): string {
  const option = LANGUAGE_OPTIONS.find((item) => item.code === language);
  return option ? `${option.englishName} (${languageLocale(language)})` : language;
}

export function formatLabTimestamp(generatedAtMs: number): string {
  if (!Number.isFinite(generatedAtMs) || generatedAtMs <= 0) {
    return "not stamped yet";
  }
  const formatted = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(new Date(generatedAtMs));
  return `${formatted} IST`;
}

export function formatLabMs(ms: number | null): string {
  if (ms === null) return "—";
  return `${ms.toLocaleString("en-IN")} ms`;
}

export function labResultStatusLabel(result: LabResult): string {
  if (result.status === "generated") return "Audio generated";
  if (result.status === "rejected") return "Rejected locally as expected";
  return "Failed";
}

function generatedAtIso(generatedAtMs: number): string | null {
  return Number.isFinite(generatedAtMs) && generatedAtMs > 0
    ? new Date(generatedAtMs).toISOString()
    : null;
}

function cleanInline(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function displayLanguage(language: Language): string {
  const option = LANGUAGE_OPTIONS.find((item) => item.code === language);
  return option ? `${option.englishName} (${option.locale})` : language;
}

function formatRatingsLine(
  summary: LabSummary,
): string {
  if (summary.generatedCount === 0) return "No clips yet";
  if (summary.ratedCount === 0) return "not rated yet (human listening pass pending)";
  const average =
    summary.averageRating === null ? "—" : `${summary.averageRating.toFixed(1)}/5`;
  return `${summary.ratedCount} of ${summary.generatedCount} clips rated, average ${average}`;
}

function formatWarnings(warnings: string[]): string {
  if (warnings.length === 0) return "none";
  return warnings.map((warning) => `“${cleanInline(warning)}”`).join("; ");
}

/**
 * Human-readable feedback draft built only from public-safe Lab fields.
 * Audio, speaker IDs and the model identifier are never included.
 */
export function buildLabFeedbackMarkdown(
  state: LabState,
  generatedAtMs: number,
): string {
  const summary = summarizeLabState(state);
  const lines: string[] = [];

  lines.push("# Voice Lab feedback — Sarvam's latest TTS model", "");
  lines.push(`Generated: ${formatLabTimestamp(generatedAtMs)}`);
  lines.push("App: Ek Pal Voice Lab (`/lab`)");
  lines.push(
    "Model reference: Sarvam's latest TTS model (preview access; model and voice identifiers omitted)",
  );
  lines.push(
    `Status: ${summary.checkedCases} of ${summary.totalCases} cases checked · ${summary.generatedCount} clips generated · ${summary.rejectedCount} expected validation rejection(s) · ${summary.failureCount} unexpected failure(s) · ${summary.warningCount} warning(s)`,
  );
  lines.push("");
  lines.push(
    "Latency is the route-reported figure for generated clips. Ratings are a 1–5 human listening score; “not rated” means the clip still needs a listen.",
  );
  lines.push("");
  lines.push("## Summary");
  lines.push("");
  lines.push("| Metric | Value |");
  lines.push("|---|---|");
  lines.push(`| Cases checked | ${summary.checkedCases} / ${summary.totalCases} (${summary.liveCases} live cases + 1 local validation case) |`);
  lines.push(`| Live cases attempted | ${summary.liveAttempts} / ${summary.liveCases} |`);
  lines.push(`| Clips generated | ${summary.generatedCount} |`);
  lines.push(`| Unexpected failures | ${summary.failureCount} |`);
  lines.push(`| Expected validation rejections | ${summary.rejectedCount} |`);
  lines.push(`| Warnings reported | ${summary.warningCount} |`);
  lines.push(
    `| Latency (min / median / max) | ${formatLabMs(summary.latencyMinMs)} / ${formatLabMs(summary.latencyMedianMs)} / ${formatLabMs(summary.latencyMaxMs)} |`,
  );
  lines.push(`| Ratings | ${formatRatingsLine(summary)} |`);
  lines.push("");

  lines.push("## Case results");
  lines.push("");

  LAB_CASES.forEach((labCase, index) => {
    const result = state.results[labCase.id];
    const rating = state.ratings[labCase.id];
    const number = String(index + 1).padStart(2, "0");
    lines.push(`### ${number}. ${labCase.title}`);
    lines.push("");
    lines.push(`- **Case ID:** \`${labCase.id}\``);
    lines.push(`- **Focus:** ${labCase.focus}`);
    lines.push(`- **Language:** ${displayLanguage(labCase.language)}`);
    lines.push(
      `- **Expected:** ${labCase.expected === "audio" ? "live audio" : `local rejection (${labCase.expectedErrorCode ?? "TEXT_TOO_LONG"})`}`,
    );
    if (labCase.uiCopy) lines.push(`- **UI copy under test:** “${labCase.uiCopy}”`);
    if (labCase.note) lines.push(`- **Note:** ${labCase.note}`);
    lines.push(`- **Characters in text:** ${labCase.text.length}`);

    if (!result) {
      lines.push("- **Result:** not run yet");
    } else {
      lines.push(`- **Result:** ${labResultStatusLabel(result)}`);
      lines.push(
        `- **HTTP status:** ${result.httpStatus} · **Latency:** ${formatLabMs(result.latencyMs)}`,
      );
      lines.push(
        `- **Request ID:** ${result.requestId ? `\`${result.requestId}\`` : "not returned"}`,
      );
      lines.push(`- **Warnings:** ${formatWarnings(result.warnings)}`);
      if (result.modelTier) lines.push(`- **Voice tier:** ${result.modelTier}`);
      if (result.audioBytes !== null) {
        lines.push(
          `- **Audio:** ${Math.round(result.audioBytes / 1024).toLocaleString("en-IN")} KB WAV (${result.audioBytes.toLocaleString("en-IN")} bytes)`,
        );
      }
      if (result.errorCode || result.errorMessage) {
        const code = result.errorCode ? `\`${result.errorCode}\`` : "error";
        const message = result.errorMessage ? ` — ${cleanInline(result.errorMessage)}` : "";
        lines.push(`- **Error:** ${code}${message}`);
      }
      if (labCase.expected === "audio") {
        lines.push(
          `- **Rating:** ${rating?.score ? `${rating.score}/5` : "not rated"}`,
        );
        lines.push(
          `- **Listening notes:** ${rating?.notes && rating.notes.trim() ? cleanInline(rating.notes) : "—"}`,
        );
      } else {
        lines.push("- **Rating:** not applicable (local validation case)");
      }
    }

    lines.push("- **Text sent:**");
    lines.push("");
    lines.push("```text");
    lines.push(labCase.text);
    lines.push("```");
    lines.push("");
  });

  lines.push("## Auto-captured failures and warnings");
  lines.push("");
  const problemResults = LAB_CASES.map((labCase) => ({
    labCase,
    result: state.results[labCase.id],
  })).filter(
    ({ result }) =>
      result !== undefined &&
      (result.status === "failed" || result.warnings.length > 0),
  );
  if (problemResults.length === 0) {
    lines.push("- No unexpected failures or upstream warnings were recorded.");
  } else {
    for (const { labCase, result } of problemResults) {
      if (!result) continue;
      const detail =
        result.status === "failed"
          ? `failed${result.errorCode ? ` with ${result.errorCode}` : ""}`
          : "generated with warnings";
      lines.push(
        `- \`${labCase.id}\` ${detail}${result.warnings.length > 0 ? `: ${formatWarnings(result.warnings)}` : ""}`,
      );
    }
  }
  lines.push("");
  lines.push(
    "Only public-safe fields are exported: case text, status, HTTP code, latency, request ID, warnings, rating and notes. Audio bytes, voice IDs and the model identifier stay out of this draft.",
  );
  lines.push("");

  return lines.join("\n");
}

/** Machine-readable export. Contains metadata and ratings, never audio bytes. */
export function buildLabExportJson(state: LabState, generatedAtMs: number): string {
  const payload = {
    app: "Ek Pal Voice Lab",
    exportedAt: generatedAtIso(generatedAtMs),
    modelReference: "Sarvam's latest TTS model",
    schemaVersion: 1,
    summary: summarizeLabState(state),
    cases: LAB_CASES.map((labCase: LabCase) => ({
      id: labCase.id,
      title: labCase.title,
      focus: labCase.focus,
      language: labCase.language,
      languageCode: languageLocale(labCase.language),
      expected: labCase.expected,
      expectedErrorCode: labCase.expectedErrorCode ?? null,
      uiCopy: labCase.uiCopy ?? null,
      note: labCase.note ?? null,
      text: labCase.text,
      result: state.results[labCase.id] ?? null,
      rating:
        labCase.expected === "audio"
          ? state.ratings[labCase.id] ?? null
          : null,
    })),
  };
  return JSON.stringify(payload, null, 2);
}
