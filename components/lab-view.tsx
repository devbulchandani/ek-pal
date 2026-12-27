"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Copy,
  Download,
  FlaskConical,
  Info,
  Play,
  RotateCcw,
  Square,
} from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  base64ToBlobUrl,
  ClientApiError,
  requestVoice,
} from "@/lib/client-api";
import { languageLocale, languageNativeName } from "@/lib/i18n";
import { LAB_CASES, type LabCase } from "@/lib/lab-cases";
import {
  buildLabExportJson,
  buildLabFeedbackMarkdown,
  formatLabMs,
  labResultStatusLabel,
  summarizeLabState,
  type LabResult,
} from "@/lib/lab";
import {
  rateLabCase,
  recordLabResult,
  resetLabState,
  useLabState,
} from "@/lib/lab-store";

interface LabOutcome {
  result: LabResult;
  audioBase64?: string;
  mimeType?: string;
}

const RATING_LABELS: Record<number, string> = {
  1: "unclear or wrong",
  2: "noticeable issues",
  3: "understandable",
  4: "good",
  5: "clear and natural",
};

function subscribeToMinute(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

function currentMinute(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

function decodedBase64Bytes(base64: string): number {
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

function downloadTextFile(
  filename: string,
  content: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function resultTone(result: LabResult): "ok" | "warn" | "failed" {
  if (result.status === "failed") return "failed";
  if (result.status === "generated" && result.modelTier === "fallback") {
    return "warn";
  }
  return "ok";
}

async function runLabCase(
  labCase: LabCase,
  signal: AbortSignal,
): Promise<LabOutcome | null> {
  const startedAt = performance.now();
  const ranAt = new Date().toISOString();
  const isValidationCase = labCase.expected === "validation-error";

  try {
    const voice = await requestVoice({
      text: labCase.text,
      language: labCase.language,
      signal,
    });
    if (signal.aborted) return null;

    if (isValidationCase) {
      console.warn(`[lab] ${labCase.id} was accepted unexpectedly`, {
        httpStatus: 200,
        latencyMs: voice.latencyMs,
      });
      return {
        result: {
          caseId: labCase.id,
          ranAt,
          status: "failed",
          httpStatus: 200,
          latencyMs: voice.latencyMs,
          requestId: voice.requestId ?? null,
          warnings: voice.warnings,
          modelTier: voice.modelTier,
          audioBytes: decodedBase64Bytes(voice.audioBase64),
          errorCode: "EXPECTED_REJECTION",
          errorMessage: `Expected HTTP ${labCase.expectedHttpStatus ?? 400} ${labCase.expectedErrorCode ?? "INVALID_INPUT"} but the request was accepted.`,
        },
      };
    }

    console.info(`[lab] ${labCase.id} generated`, {
      requestId: voice.requestId ?? null,
      latencyMs: voice.latencyMs,
      warnings: voice.warnings,
      modelTier: voice.modelTier,
    });
    return {
      result: {
        caseId: labCase.id,
        ranAt,
        status: "generated",
        httpStatus: 200,
        latencyMs: voice.latencyMs,
        requestId: voice.requestId ?? null,
        warnings: voice.warnings,
        modelTier: voice.modelTier,
        audioBytes: decodedBase64Bytes(voice.audioBase64),
        errorCode: null,
        errorMessage: null,
      },
      audioBase64: voice.audioBase64,
      mimeType: voice.mimeType,
    };
  } catch (error) {
    if (signal.aborted) return null;

    const elapsed = Math.max(0, Math.round(performance.now() - startedAt));
    const apiError = error instanceof ClientApiError ? error : null;
    const httpStatus = apiError?.status ?? 0;
    const errorCode = apiError?.code ?? "NETWORK_ERROR";
    const errorMessage = apiError?.message ?? "Could not reach the voice service.";

    if (
      isValidationCase &&
      httpStatus === (labCase.expectedHttpStatus ?? 400) &&
      errorCode === labCase.expectedErrorCode
    ) {
      console.info(`[lab] ${labCase.id} rejected as expected`, {
        httpStatus,
        errorCode,
        latencyMs: elapsed,
      });
      return {
        result: {
          caseId: labCase.id,
          ranAt,
          status: "rejected",
          httpStatus,
          latencyMs: elapsed,
          requestId: null,
          warnings: [],
          modelTier: null,
          audioBytes: null,
          errorCode,
          errorMessage,
        },
      };
    }

    console.warn(`[lab] ${labCase.id} failed`, {
      httpStatus,
      errorCode,
      latencyMs: elapsed,
    });
    return {
      result: {
        caseId: labCase.id,
        ranAt,
        status: "failed",
        httpStatus,
        latencyMs: elapsed,
        requestId: null,
        warnings: [],
        modelTier: null,
        audioBytes: null,
        errorCode,
        errorMessage,
      },
    };
  }
}

export function LabView() {
  const lab = useLabState();
  const summary = useMemo(() => summarizeLabState(lab), [lab]);
  const nowMs = useSyncExternalStore(subscribeToMinute, currentMinute, () => 0);
  const draftMarkdown = useMemo(
    () => buildLabFeedbackMarkdown(lab, nowMs),
    [lab, nowMs],
  );

  const [runningAll, setRunningAll] = useState(false);
  const [runningCaseId, setRunningCaseId] = useState<string | null>(null);
  const [runNote, setRunNote] = useState<string | null>(null);
  const [exportNote, setExportNote] = useState<string | null>(null);
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});

  const audioUrlsRef = useRef<Record<string, string>>({});
  const controllerRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const stopRequestedRef = useRef(false);

  useEffect(() => {
    document.documentElement.lang = "en";
    mountedRef.current = true;
    const urlsAtMount = audioUrlsRef.current;
    return () => {
      mountedRef.current = false;
      controllerRef.current?.abort();
      for (const url of Object.values(urlsAtMount)) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const isBusy = runningAll || runningCaseId !== null;
  const untestedCount = summary.totalCases - summary.checkedCases;
  const hasLabData =
    summary.checkedCases > 0 || Object.keys(lab.ratings).length > 0;

  function updateAudioUrl(
    caseId: string,
    audioBase64?: string,
    mimeType?: string,
  ): void {
    const previous = audioUrlsRef.current[caseId];
    if (audioBase64 && mimeType) {
      try {
        const url = base64ToBlobUrl(audioBase64, mimeType);
        const next = { ...audioUrlsRef.current, [caseId]: url };
        if (previous) URL.revokeObjectURL(previous);
        audioUrlsRef.current = next;
        setAudioUrls(next);
        return;
      } catch {
        console.warn(`[lab] audio playback unavailable for ${caseId}`);
      }
    }
    if (previous) {
      const next = { ...audioUrlsRef.current };
      delete next[caseId];
      URL.revokeObjectURL(previous);
      audioUrlsRef.current = next;
      setAudioUrls(next);
    }
  }

  async function executeCase(labCase: LabCase): Promise<LabOutcome | null> {
    const controller = new AbortController();
    controllerRef.current = controller;
    try {
      const outcome = await runLabCase(labCase, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return null;
      return outcome;
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
    }
  }

  function summarizeResultNote(labCase: LabCase, result: LabResult): string {
    if (result.status === "generated") return `${labCase.title}: audio generated.`;
    if (result.status === "rejected") {
      return `${labCase.title}: rejected locally as expected.`;
    }
    return `${labCase.title}: request failed.`;
  }

  async function handleRunOne(labCase: LabCase): Promise<void> {
    if (isBusy) return;
    stopRequestedRef.current = false;
    setRunningCaseId(labCase.id);
    setRunNote(`Running: ${labCase.title}…`);
    const outcome = await executeCase(labCase);
    if (!mountedRef.current) return;
    if (outcome) {
      updateAudioUrl(labCase.id, outcome.audioBase64, outcome.mimeType);
      recordLabResult(outcome.result);
      setRunNote(summarizeResultNote(labCase, outcome.result));
    }
    setRunningCaseId(null);
  }

  async function handleRunUntested(): Promise<void> {
    if (isBusy) return;
    const targets = LAB_CASES.filter((labCase) => !lab.results[labCase.id]);
    if (targets.length === 0) return;
    const liveTargets = targets.filter(
      (labCase) => labCase.expected === "audio",
    ).length;
    if (liveTargets > 0) {
      const message = `Run ${targets.length} untested case${targets.length === 1 ? "" : "s"} now? ${liveTargets} live voice request${liveTargets === 1 ? "" : "s"} will be sent to Sarvam's latest TTS model.`;
      if (!window.confirm(message)) return;
    }

    setRunningAll(true);
    stopRequestedRef.current = false;
    let completed = 0;

    for (const labCase of targets) {
      if (stopRequestedRef.current || !mountedRef.current) break;
      setRunningCaseId(labCase.id);
      setRunNote(`Running ${completed + 1} of ${targets.length}: ${labCase.title}`);
      const outcome = await executeCase(labCase);
      if (!mountedRef.current) return;
      if (outcome) {
        updateAudioUrl(labCase.id, outcome.audioBase64, outcome.mimeType);
        recordLabResult(outcome.result);
        completed += 1;
      }
      // Yield so the progress line and each result paint between calls.
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
    }

    if (!mountedRef.current) return;
    setRunningCaseId(null);
    setRunningAll(false);
    if (stopRequestedRef.current) {
      setRunNote(
        `Stopped after ${completed} of ${targets.length} untested case${targets.length === 1 ? "" : "s"}.`,
      );
    } else {
      setRunNote(
        `Ran ${completed} of ${targets.length} untested case${targets.length === 1 ? "" : "s"}.`,
      );
    }
  }

  function handleStop(): void {
    if (!runningAll) return;
    stopRequestedRef.current = true;
    setRunNote("Stopping after the current case…");
  }

  function handleClear(): void {
    if (isBusy || !hasLabData) return;
    if (
      !window.confirm(
        "Clear all Voice Lab results, ratings and notes in this browser? This cannot be undone.",
      )
    ) {
      return;
    }
    for (const url of Object.values(audioUrlsRef.current)) {
      URL.revokeObjectURL(url);
    }
    audioUrlsRef.current = {};
    setAudioUrls({});
    resetLabState();
    setRunNote("Lab cleared.");
    setExportNote(null);
  }

  async function handleCopyDraft(): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(draftMarkdown);
      setExportNote("Feedback draft copied to the clipboard.");
    } catch {
      setExportNote(
        "Copy is not available here. Select the preview below and copy it manually.",
      );
    }
  }

  function handleDownloadMd(): void {
    downloadTextFile(
      "ekpal-voice-lab.md",
      draftMarkdown,
      "text/markdown;charset=utf-8",
    );
    setExportNote("Downloaded ekpal-voice-lab.md.");
  }

  function handleDownloadJson(): void {
    downloadTextFile(
      "ekpal-voice-lab.json",
      buildLabExportJson(lab, nowMs),
      "application/json;charset=utf-8",
    );
    setExportNote("Downloaded ekpal-voice-lab.json.");
  }

  const progressText = `${summary.checkedCases} of ${summary.totalCases} cases checked · ${summary.generatedCount} clip${summary.generatedCount === 1 ? "" : "s"} generated · ${summary.failureCount} failure${summary.failureCount === 1 ? "" : "s"}`;

  return (
    <div className="lab-shell relative flex min-h-dvh flex-col overflow-x-clip">
      <div className="paper-grain" aria-hidden="true" />
      <SiteHeader language="en" />

      <main className="relative z-[1] mx-auto w-full max-w-[860px] flex-1 px-4 pb-8 sm:px-6 lg:px-8">
        <section className="pt-2 sm:pt-4" aria-labelledby="lab-title">
          <Link href="/" className="lab-back">
            <ArrowLeft size={15} strokeWidth={2.5} aria-hidden="true" />
            Back to app
          </Link>
          <p className="eyebrow mt-4 flex items-center gap-2 text-ink-soft">
            <FlaskConical size={14} strokeWidth={2.4} aria-hidden="true" />
            Beta tester evidence
          </p>
          <h1 id="lab-title" className="lab-title">
            Voice Lab
          </h1>
          <p className="lab-intro">
            A hands-on harness for <strong>Sarvam&apos;s latest TTS model</strong>.
            Each live case sends one fixed line through{" "}
            <code className="lab-code">/api/voice</code> and records the latency,
            request ID and warnings that come back. Nothing is sent until you tap
            Run.
          </p>
          <div className="lab-note">
            <Info size={16} strokeWidth={2.3} aria-hidden="true" />
            <p>
              Each live case uses one request against your Sarvam credits. The
              501-character case is rejected locally and uses none. Results,
              ratings and notes stay in this browser only.
            </p>
          </div>
        </section>

        <section
          className="ink-card lab-controls mt-6"
          aria-labelledby="lab-controls-title"
        >
          <div className="lab-controls-head">
            <div>
              <h2 id="lab-controls-title" className="lab-section-title">
                Run the cases
              </h2>
              <p className="lab-summary">{progressText}</p>
            </div>
            <span className="lab-big-count" aria-hidden="true">
              {summary.checkedCases}/{summary.totalCases}
            </span>
          </div>
          <div className="lab-actions">
            <button
              type="button"
              className="btn btn-primary lab-run-all"
              onClick={() => void handleRunUntested()}
              disabled={isBusy || untestedCount === 0}
            >
              <Play size={15} fill="currentColor" aria-hidden="true" />
              {runningAll ? "Running…" : `Run untested (${untestedCount})`}
            </button>
            {runningAll ? (
              <button
                type="button"
                className="btn btn-ghost lab-stop"
                onClick={handleStop}
              >
                <Square size={13} fill="currentColor" aria-hidden="true" />
                Stop after current
              </button>
            ) : null}
            <button
              type="button"
              className="btn btn-ghost lab-clear"
              onClick={handleClear}
              disabled={isBusy || !hasLabData}
            >
              <RotateCcw size={15} strokeWidth={2.4} aria-hidden="true" />
              Clear lab
            </button>
          </div>
          <p className="lab-status-line" role="status" aria-live="polite">
            {runNote ?? "Ready when you are."}
          </p>
        </section>

        <section className="mt-7" aria-labelledby="lab-cases-title">
          <div className="lab-list-head">
            <h2 id="lab-cases-title" className="lab-section-title">
              Test cases
            </h2>
            <span className="lab-list-count">
              {summary.checkedCases} of {summary.totalCases} checked
            </span>
          </div>
          <div className="mt-3 grid gap-4">
            {LAB_CASES.map((labCase, index) => {
              const result = lab.results[labCase.id];
              const rating = lab.ratings[labCase.id];
              const running = runningCaseId === labCase.id;
              const audioUrl = audioUrls[labCase.id];
              const isValidation = labCase.expected === "validation-error";
              const tone = result ? resultTone(result) : "ok";

              return (
                <article
                  key={labCase.id}
                  id={`lab-case-${labCase.id}`}
                  className={`ink-card lab-case${running ? " is-running" : ""}`}
                  aria-labelledby={`lab-case-title-${labCase.id}`}
                >
                  <header className="lab-case-head">
                    <div className="lab-case-title-wrap">
                      <p className="lab-case-index">
                        Case {String(index + 1).padStart(2, "0")}
                      </p>
                      <h3
                        id={`lab-case-title-${labCase.id}`}
                        className="lab-case-title"
                      >
                        {labCase.title}
                      </h3>
                    </div>
                    <span className="lab-badge">
                      {languageNativeName(labCase.language)} ·{" "}
                      {languageLocale(labCase.language)}
                    </span>
                  </header>

                  <p className="lab-focus">{labCase.focus}</p>
                  {labCase.uiCopy ? (
                    <p className="lab-ui-copy">
                      <span className="lab-label-inline">Hinglish UI copy:</span>{" "}
                      “{labCase.uiCopy}”{" "}
                      <span className="lab-ui-hint">
                        — the text sent below is in Hindi.
                      </span>
                    </p>
                  ) : null}
                  <p className="lab-case-text" lang={labCase.language}>
                    {labCase.text}
                  </p>
                  {labCase.note ? (
                    <p className="lab-case-note">{labCase.note}</p>
                  ) : null}

                  <div className="lab-case-foot">
                    <span className="lab-chars">
                      {labCase.text.length} characters
                      {isValidation ? " · expected local rejection" : ""}
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost lab-run-one"
                      onClick={() => void handleRunOne(labCase)}
                      disabled={isBusy}
                      aria-label={`${result ? (isValidation ? "Check again" : "Run again") : "Run"}: ${labCase.title}`}
                    >
                      {running
                        ? "Running…"
                        : result
                          ? isValidation
                            ? "Check again"
                            : "Run again"
                          : "Run"}
                    </button>
                  </div>

                  {result ? (
                    <div
                      className={`lab-result lab-result-${tone}`}
                      role="group"
                      aria-label={`Result for ${labCase.title}`}
                    >
                      <div className="lab-result-head">
                        <span className={`lab-status lab-status-${tone}`}>
                          <span className="lab-status-dot" aria-hidden="true" />
                          {labResultStatusLabel(result)}
                        </span>
                        <span className="lab-http">HTTP {result.httpStatus}</span>
                      </div>

                      <dl className="lab-metrics">
                        <div>
                          <dt>Latency</dt>
                          <dd>{formatLabMs(result.latencyMs)}</dd>
                        </div>
                        <div>
                          <dt>Warnings</dt>
                          <dd>
                            {result.warnings.length === 0
                              ? "None"
                              : result.warnings.length}
                          </dd>
                        </div>
                        <div className="lab-metric-wide">
                          <dt>Request ID</dt>
                          <dd>
                            {result.requestId ? (
                              <code className="lab-request-id">
                                {result.requestId}
                              </code>
                            ) : (
                              "—"
                            )}
                          </dd>
                        </div>
                        {result.status === "generated" ? (
                          <div>
                            <dt>Audio</dt>
                            <dd>
                              {result.audioBytes !== null
                                ? `${Math.round(result.audioBytes / 1024).toLocaleString("en-IN")} KB · WAV`
                                : "WAV"}
                            </dd>
                          </div>
                        ) : null}
                        <div>
                          <dt>Voice tier</dt>
                          <dd>{result.modelTier ?? "—"}</dd>
                        </div>
                      </dl>

                      {result.warnings.length > 0 ? (
                        <ul className="lab-warnings" aria-label="Warnings">
                          {result.warnings.map((warning, warningIndex) => (
                            <li key={warningIndex}>{warning}</li>
                          ))}
                        </ul>
                      ) : null}

                      {result.errorCode || result.errorMessage ? (
                        <p className="lab-error-line">
                          <strong>{result.errorCode ?? "ERROR"}</strong>
                          {result.errorMessage ? ` — ${result.errorMessage}` : ""}
                        </p>
                      ) : null}

                      {result.status === "generated" ? (
                        audioUrl ? (
                          <audio
                            className="lab-audio"
                            controls
                            preload="metadata"
                            src={audioUrl}
                            aria-label={`Generated WAV for ${labCase.title}`}
                          />
                        ) : (
                          <p className="lab-small lab-audio-gone">
                            Audio is kept only in the tab that generated it. Run
                            this case again if you want to listen.
                          </p>
                        )
                      ) : null}

                      {!isValidation && result.status === "generated" ? (
                        <div className="lab-rating-block">
                          <div className="lab-rating-row">
                            <span
                              className="lab-label"
                              id={`lab-rating-label-${labCase.id}`}
                            >
                              Listening rating
                            </span>
                            <div
                              className="lab-rating-buttons"
                              role="group"
                              aria-labelledby={`lab-rating-label-${labCase.id}`}
                            >
                              {[1, 2, 3, 4, 5].map((score) => {
                                const selected = rating?.score === score;
                                return (
                                  <button
                                    key={score}
                                    type="button"
                                    className={`lab-rating-btn${selected ? " is-selected" : ""}`}
                                    aria-pressed={selected}
                                    aria-label={`Rate ${score} out of 5 — ${RATING_LABELS[score] ?? ""}`}
                                    onClick={() =>
                                      rateLabCase(labCase.id, {
                                        score: selected ? null : score,
                                      })
                                    }
                                  >
                                    {score}
                                  </button>
                                );
                              })}
                            </div>
                            {rating?.score ? (
                              <button
                                type="button"
                                className="lab-clear-rating"
                                onClick={() =>
                                  rateLabCase(labCase.id, { score: null })
                                }
                              >
                                Clear rating
                              </button>
                            ) : null}
                          </div>
                          <p className="lab-small">
                            1 = unclear or wrong · 5 = clear and natural. Listen
                            before you rate.
                          </p>
                          <label
                            className="lab-notes-label"
                            htmlFor={`lab-notes-${labCase.id}`}
                          >
                            Listening notes for this case
                          </label>
                          <textarea
                            id={`lab-notes-${labCase.id}`}
                            className="field lab-notes"
                            rows={2}
                            maxLength={1000}
                            placeholder="Pronunciation, tags, pacing, anything unexpected…"
                            value={rating?.notes ?? ""}
                            onChange={(event) =>
                              rateLabCase(labCase.id, {
                                notes: event.target.value,
                              })
                            }
                          />
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>

        <section
          className="ink-card lab-export mt-6"
          aria-labelledby="lab-export-title"
        >
          <h2 id="lab-export-title" className="lab-section-title">
            Export feedback
          </h2>
          <p className="lab-small lab-export-intro">
            The draft includes case text, status, HTTP code, latency, request ID,
            warnings, ratings and notes. Audio bytes, voice IDs and the model
            identifier are never exported. Add a listening rating and notes first
            if you want them included in your feedback.
          </p>
          <div className="lab-actions">
            <button
              type="button"
              className="btn btn-primary lab-export-btn"
              onClick={() => void handleCopyDraft()}
            >
              <Copy size={15} strokeWidth={2.4} aria-hidden="true" />
              Copy Markdown
            </button>
            <button
              type="button"
              className="btn btn-ghost lab-export-btn"
              onClick={handleDownloadMd}
            >
              <Download size={15} strokeWidth={2.4} aria-hidden="true" />
              Download .md
            </button>
            <button
              type="button"
              className="btn btn-ghost lab-export-btn"
              onClick={handleDownloadJson}
            >
              <Download size={15} strokeWidth={2.4} aria-hidden="true" />
              Download .json
            </button>
          </div>
          <p className="lab-status-line" role="status" aria-live="polite">
            {exportNote ?? "Exports reflect only what is stored in this browser."}
          </p>
          <label htmlFor="lab-draft-preview" className="lab-notes-label">
            Feedback draft preview
          </label>
          <textarea
            id="lab-draft-preview"
            className="lab-draft-preview"
            readOnly
            rows={12}
            spellCheck={false}
            value={draftMarkdown}
            aria-label="Feedback draft preview"
          />
        </section>
      </main>

      <SiteFooter language="en" />
    </div>
  );
}
