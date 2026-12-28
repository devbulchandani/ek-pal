"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  Info,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import { AppNav } from "@/components/app-nav";
import {
  CaptureCard,
  type MicErrorCode,
  type MicState,
} from "@/components/capture-card";
import {
  CoachCard,
  type AudioIssue,
  type AudioStatus,
} from "@/components/coach-card";
import { PauseReceipt } from "@/components/pause-receipt";
import { PaySheet } from "@/components/pay-sheet";
import { SavingsJar } from "@/components/savings-jar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  base64ToBlobUrl,
  ClientApiError,
  requestCoach,
  requestTranscription,
  requestVoice,
} from "@/lib/client-api";
import {
  formatINR,
  RULE_PLAIN_KEYS,
  translate,
  type TranslationKey,
} from "@/lib/i18n";
import { summarizeLedger } from "@/lib/ledger";
import {
  buildPurchaseSuggestions,
  memoryKindsToday,
} from "@/lib/habits";
import {
  commitLedgerState,
  resetLedgerState,
  useLedgerState,
} from "@/lib/ledger-store";
import type { MemoryKind } from "@/lib/memory";
import {
  addMemory,
  useMemoryState,
} from "@/lib/memory-store";
import { RULE_LABELS } from "@/lib/rules";
import { isSuggestionSuppressed } from "@/lib/suggestion-prefs";
import {
  setSuggestionsEnabled,
  snoozeSuggestions,
  useSuggestionPrefs,
} from "@/lib/suggestion-prefs-store";
import {
  appendRecord,
} from "@/lib/storage";
import {
  MAX_TEXT_CHARS,
  type CoachResult,
  type Language,
  type LedgerState,
  type PauseRecord,
  type Source,
} from "@/lib/types";

type Stage = "capture" | "analyzing" | "coach" | "waiting" | "resolved";
type Outcome = "skipped" | "paid";

function subscribeToMinute(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

function currentMinute(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

const ERROR_KEYS: Record<string, TranslationKey> = {
  EMPTY_TEXT: "emptyTextError",
  AMOUNT_MISSING: "amountMissingError",
  TEXT_TOO_LONG: "textTooLongError",
  INVALID_INPUT: "invalidInputError",
  NETWORK_ERROR: "networkError",
  RATE_LIMITED: "rateLimitError",
  GENERIC: "genericError",
};

function errorCodeForCoachFailure(error: unknown): string {
  if (error instanceof ClientApiError) {
    if (error.code === "AMOUNT_MISSING") return "AMOUNT_MISSING";
    if (error.code === "TEXT_TOO_LONG") return "TEXT_TOO_LONG";
    if (error.code === "INVALID_INPUT") return "INVALID_INPUT";
    if (error.code === "NETWORK_ERROR") return "NETWORK_ERROR";
    if (error.code === "RATE_LIMITED") return "RATE_LIMITED";
  }
  return "GENERIC";
}

function micErrorForFailure(error: unknown): MicErrorCode {
  if (error instanceof ClientApiError) {
    if (
      error.code === "SARVAM_NOT_CONFIGURED" ||
      error.code === "VOICE_NOT_CONFIGURED"
    ) {
      return "NOT_CONFIGURED";
    }
    if (error.code === "NO_SPEECH") return "NO_SPEECH";
  }
  return "FAILED";
}

function AnalyzingCard({
  language,
  text,
}: {
  language: Language;
  text: string;
}) {
  return (
    <section
      className="ink-card analyzing-card"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2 text-leaf">
        <LoaderCircle
          size={18}
          strokeWidth={2.4}
          className="animate-spin"
          aria-hidden="true"
        />
        <span className="eyebrow">Ek Pal</span>
      </div>
      <h2 className="mt-3 font-display text-[2.25rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[2.55rem]">
        {translate(language, "analyzingTitle")}
      </h2>
      <p className="mt-2 max-w-[420px] text-[15px] font-medium leading-relaxed text-ink-soft">
        {translate(language, "analyzingBody")}
      </p>

      <blockquote className="mt-5 rounded-2xl border-2 border-ink bg-paper px-4 py-3.5">
        <p className="eyebrow text-ink-soft">
          {translate(language, "analyzingChosen")}
        </p>
        <p className="mt-1.5 break-words font-display text-xl font-medium leading-snug text-ink">
          “{text}”
        </p>
      </blockquote>

      <div className="mt-5 space-y-2.5" aria-hidden="true">
        <div className="skeleton-line w-[92%]" />
        <div className="skeleton-line w-[74%]" />
        <div className="skeleton-line w-[56%]" />
      </div>
    </section>
  );
}

export function PauseApp() {
  const store = useLedgerState();
  const memory = useMemoryState();
  const suggestionPrefs = useSuggestionPrefs();
  const nowMs = useSyncExternalStore(
    subscribeToMinute,
    currentMinute,
    () => 0,
  );
  const [stage, setStage] = useState<Stage>("capture");
  const [text, setText] = useState("");
  const [eventSource, setEventSource] = useState<Source>("text");
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const [result, setResult] = useState<CoachResult | null>(null);
  const [overriddenNeed, setOverriddenNeed] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [record, setRecord] = useState<PauseRecord | null>(null);

  const [endAt, setEndAt] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [jarPulse, setJarPulse] = useState(0);

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioStatus, setAudioStatus] = useState<AudioStatus>("idle");
  const [audioIssue, setAudioIssue] = useState<AudioIssue>("none");
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);

  const [micState, setMicState] = useState<MicState>("idle");
  const [micError, setMicError] = useState<MicErrorCode | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioControllerRef = useRef<AbortController | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingStartedAtRef = useRef(0);
  const autoStopRef = useRef<number | null>(null);
  const discardRecordingRef = useRef(false);
  const mountedRef = useRef(true);

  const summary = useMemo(
    () => summarizeLedger(store.records, store.goalPaise),
    [store.records, store.goalPaise],
  );
  const purchaseSuggestions = useMemo(() => {
    if (!result) return [];
    return buildPurchaseSuggestions({
      purchase: {
        merchant: result.merchant,
        amountPaise: result.amountPaise,
        category: result.category,
        kind: result.kind,
        goalPaise: store.goalPaise,
      },
      records: store.records,
      memoryEvents: memory.events,
      nowMs,
    });
  }, [result, store.records, store.goalPaise, memory.events, nowMs]);
  const rememberedKinds = useMemo(
    () => memoryKindsToday(memory.events, nowMs),
    [memory.events, nowMs],
  );
  const suggestionsAllowed = !isSuggestionSuppressed(suggestionPrefs, nowMs);

  function handleRemember(kind: MemoryKind): void {
    addMemory(kind);
  }

  function handleSnoozeSuggestions(): void {
    snoozeSuggestions();
  }

  function handleDisableSuggestions(): void {
    setSuggestionsEnabled(false);
  }

  useEffect(() => {
    document.documentElement.lang = store.language;
  }, [store.language]);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const cleanupRecorder = useCallback(
    (cancel: boolean) => {
      if (autoStopRef.current !== null) {
        window.clearTimeout(autoStopRef.current);
        autoStopRef.current = null;
      }
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        discardRecordingRef.current = cancel;
        recorder.ondataavailable = null;
        recorder.onerror = null;
        recorder.onstop = null;
        try {
          recorder.stop();
        } catch {
          // The recorder may already be stopping on some browsers.
        }
      }
      recorderRef.current = null;
      stopStream();
      chunksRef.current = [];
    },
    [stopStream],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cleanupRecorder(true);
      audioControllerRef.current?.abort();
      audioRef.current?.pause();
    };
  }, [cleanupRecorder]);

  // Build the Audio element only when a clip URL is ready; never autoplay it.
  useEffect(() => {
    if (!audioUrl) return;
    const audio = new Audio(audioUrl);
    audio.preload = "auto";
    const handleEnded = () => setIsPlaying(false);
    const handleError = () => {
      setIsPlaying(false);
      setAudioStatus("error");
      setAudioIssue("unavailable");
    };
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
      if (audioRef.current === audio) audioRef.current = null;
    };
  }, [audioUrl]);

  useEffect(() => {
    if (!audioUrl) return;
    return () => URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  // Recording clock. The interval stops automatically when recording ends.
  useEffect(() => {
    if (micState !== "recording") return;
    const update = () => {
      const elapsed = Math.floor(
        (Date.now() - recordingStartedAtRef.current) / 1000,
      );
      setRecordingSeconds(Math.min(25, Math.max(0, elapsed)));
    };
    const timer = window.setInterval(update, 300);
    return () => window.clearInterval(timer);
  }, [micState]);

  // A wall-clock countdown survives tab throttling and refreshes cleanly.
  useEffect(() => {
    if (stage !== "waiting" || endAt === null) return;
    const update = () => {
      const seconds = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemainingSeconds(seconds);
      return seconds;
    };
    const timer = window.setInterval(() => {
      if (update() <= 0) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [stage, endAt]);

  function commitStore(next: LedgerState) {
    commitLedgerState(next);
  }

  function abortAudioLoad() {
    audioControllerRef.current?.abort();
    audioControllerRef.current = null;
  }

  function clearAudioUi() {
    abortAudioLoad();
    audioRef.current?.pause();
    setAudioUrl(null);
    setAudioStatus("idle");
    setAudioIssue("none");
    setIsPlaying(false);
    setHasPlayed(false);
  }

  async function loadVoice(coach: CoachResult) {
    abortAudioLoad();
    const controller = new AbortController();
    audioControllerRef.current = controller;
    setAudioUrl(null);
    setAudioStatus("loading");
    setAudioIssue("none");
    setIsPlaying(false);
    setHasPlayed(false);

    try {
      const voice = await requestVoice({
        text: coach.coachLine,
        language: coach.language,
        signal: controller.signal,
      });
      if (controller.signal.aborted || !mountedRef.current) return;
      const url = base64ToBlobUrl(voice.audioBase64, voice.mimeType);
      if (voice.warnings.length > 0) {
        console.info("[ekpal:voice]", {
          warnings: voice.warnings,
          requestId: voice.requestId,
          latencyMs: voice.latencyMs,
        });
      }
      setAudioUrl(url);
      setAudioStatus("ready");
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setAudioStatus("error");
      if (
        error instanceof ClientApiError &&
        (error.code === "VOICE_NOT_CONFIGURED" ||
          error.code === "SARVAM_NOT_CONFIGURED")
      ) {
        setAudioIssue("not_configured");
      } else {
        setAudioIssue("unavailable");
      }
    }
  }

  async function transcribeBlob(blob: Blob, language: Language) {
    try {
      const response = await requestTranscription({ blob, language });
      if (!mountedRef.current) return;
      setText(response.text);
      setEventSource("voice");
      setErrorCode(null);
      setMicError(null);
      setMicState("idle");
      setRecordingSeconds(0);
      window.requestAnimationFrame(() => textareaRef.current?.focus());
    } catch (error) {
      if (!mountedRef.current) return;
      setMicState("idle");
      setRecordingSeconds(0);
      setMicError(micErrorForFailure(error));
    }
  }

  async function startRecording() {
    if (micState !== "idle") return;
    setMicError(null);
    setErrorCode(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicError("UNAVAILABLE");
      return;
    }

    setMicState("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;

      const candidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];
      const mimeType = candidates.find((candidate) =>
        MediaRecorder.isTypeSupported(candidate),
      );
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      discardRecordingRef.current = false;
      const languageAtStart = store.language;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        if (recorderRef.current === recorder) recorderRef.current = null;
        stopStream();
        setMicState("idle");
        setRecordingSeconds(0);
        setMicError("FAILED");
      };
      recorder.onstop = () => {
        stopStream();
        if (recorderRef.current === recorder) recorderRef.current = null;
        if (autoStopRef.current !== null) {
          window.clearTimeout(autoStopRef.current);
          autoStopRef.current = null;
        }
        if (discardRecordingRef.current) {
          discardRecordingRef.current = false;
          chunksRef.current = [];
          return;
        }
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || mimeType || "audio/webm",
        });
        chunksRef.current = [];
        if (blob.size === 0) {
          setMicState("idle");
          setRecordingSeconds(0);
          setMicError("FAILED");
          return;
        }
        setMicState("transcribing");
        void transcribeBlob(blob, languageAtStart);
      };

      recordingStartedAtRef.current = Date.now();
      setRecordingSeconds(0);
      recorder.start(250);
      setMicState("recording");
      autoStopRef.current = window.setTimeout(() => {
        const active = recorderRef.current;
        if (active && active.state === "recording") {
          setRecordingSeconds(25);
          setMicState("transcribing");
          active.stop();
        }
      }, 25_000);
    } catch (error) {
      stopStream();
      setMicState("idle");
      if (error instanceof DOMException) {
        if (error.name === "NotAllowedError" || error.name === "SecurityError") {
          setMicError("DENIED");
          return;
        }
        if (
          error.name === "NotFoundError" ||
          error.name === "NotSupportedError" ||
          error.name === "NotReadableError"
        ) {
          setMicError("UNAVAILABLE");
          return;
        }
      }
      setMicError("FAILED");
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "recording") return;
    if (autoStopRef.current !== null) {
      window.clearTimeout(autoStopRef.current);
      autoStopRef.current = null;
    }
    try {
      recorder.stop();
    } catch {
      setMicState("idle");
      setMicError("FAILED");
    }
  }

  function handleTextChange(value: string) {
    setText(value);
    setErrorCode(null);
    setMicError(null);
    setEventSource("text");
  }

  function handleExample(example: string) {
    setText(example);
    setEventSource("text");
    setErrorCode(null);
    setMicError(null);
    textareaRef.current?.focus();
  }

  async function handleAnalyze() {
    if (stage !== "capture" || micState !== "idle") return;
    const trimmed = text.trim();
    if (!trimmed) {
      setErrorCode("EMPTY_TEXT");
      textareaRef.current?.focus();
      return;
    }
    if (trimmed.length > MAX_TEXT_CHARS) {
      setErrorCode("TEXT_TOO_LONG");
      return;
    }

    cleanupRecorder(true);
    clearAudioUi();
    setText(trimmed);
    setErrorCode(null);
    setMicError(null);
    setStage("analyzing");

    try {
      const nextResult = await requestCoach({
        text: trimmed,
        language: store.language,
        localHour: new Date().getHours(),
        goalPaise: store.goalPaise,
      });
      if (!mountedRef.current) return;
      setResult(nextResult);
      setOverriddenNeed(false);
      setStage("coach");
      void loadVoice(nextResult);
    } catch (error) {
      if (!mountedRef.current) return;
      setStage("capture");
      setErrorCode(errorCodeForCoachFailure(error));
    }
  }

  async function playAudio() {
    if (audioStatus !== "ready") return;
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.currentTime = 0;
      await audio.play();
      setIsPlaying(true);
      setHasPlayed(true);
    } catch {
      setIsPlaying(false);
    }
  }

  function handleStartPause() {
    if (!result || stage !== "coach" || result.pauseSeconds <= 0) return;
    audioRef.current?.pause();
    setIsPlaying(false);
    setEndAt(Date.now() + result.pauseSeconds * 1000);
    setRemainingSeconds(result.pauseSeconds);
    setStage("waiting");
  }

  function handleOverrideNeed() {
    if (!result || stage !== "coach" || result.pauseSeconds <= 0) return;
    clearAudioUi();
    setIsPlaying(false);
    setOverriddenNeed(true);
    setResult({
      ...result,
      kind: "need",
      pauseSeconds: 0,
      ruleId: "need",
      ruleLabel: RULE_LABELS.need,
      reason: translate(store.language, "overrideReason"),
      coachLine: translate(store.language, "overrideCoachLine"),
      goalImpactPct: 0,
    });
    setAudioIssue("overridden");
  }

  function resolveOutcome(nextOutcome: Outcome) {
    if (!result) return;
    if (stage !== "coach" && stage !== "waiting") return;
    if (nextOutcome === "skipped" && result.pauseSeconds <= 0) return;
    if (
      nextOutcome === "paid" &&
      stage === "waiting" &&
      remainingSeconds > 0
    ) {
      return;
    }

    const nowIso = new Date().toISOString();
    const nextRecord: PauseRecord = {
      id: crypto.randomUUID(),
      createdAt: nowIso,
      merchant: result.merchant,
      amountPaise: result.amountPaise,
      category: result.category,
      kind: result.kind,
      reason: result.reason,
      ruleId: result.ruleId,
      pauseSeconds: result.pauseSeconds,
      outcome: nextOutcome,
      resolvedAt: nowIso,
      source: eventSource,
      language: result.language,
    };
    commitStore(appendRecord(store, nextRecord));
    clearAudioUi();
    setRecord(nextRecord);
    setOutcome(nextOutcome);
    setStage("resolved");
    setSheetOpen(false);
    setEndAt(null);
    setRemainingSeconds(0);
    if (nextOutcome === "skipped") setJarPulse((value) => value + 1);
  }

  function handlePayAnyway() {
    if (!result) return;
    if (stage === "coach" && result.pauseSeconds === 0) {
      resolveOutcome("paid");
      return;
    }
    if (stage === "waiting" && remainingSeconds <= 0) setSheetOpen(true);
  }

  const closeSheet = useCallback(() => setSheetOpen(false), []);

  function handlePayConfirm() {
    if (remainingSeconds > 0) return;
    resolveOutcome("paid");
  }

  function handleEditPurchase() {
    clearAudioUi();
    setStage("capture");
    setResult(null);
    setOverriddenNeed(false);
    setEndAt(null);
    setRemainingSeconds(0);
    setSheetOpen(false);
    setErrorCode(null);
  }

  function handleBackHome() {
    clearAudioUi();
    cleanupRecorder(true);
    setStage("capture");
    setText("");
    setEventSource("text");
    setErrorCode(null);
    setMicError(null);
    setMicState("idle");
    setRecordingSeconds(0);
    setResult(null);
    setOverriddenNeed(false);
    setOutcome(null);
    setRecord(null);
    setEndAt(null);
    setRemainingSeconds(0);
    setSheetOpen(false);
  }

  function handleResetJar() {
    if (stage !== "capture" || store.records.length === 0) return;
    const language = store.language;
    if (!window.confirm(translate(language, "resetConfirm"))) return;
    resetLedgerState(language, store.goalPaise);
    setText("");
    setErrorCode(null);
    setMicError(null);
  }

  const language = store.language;
  const errorMessage = errorCode
    ? translate(language, ERROR_KEYS[errorCode] ?? "genericError")
    : null;
  const canSwitchLanguage = stage === "capture" && micState === "idle";
  const isResolvedSkipped = stage === "resolved" && outcome === "skipped";

  const heroClass = "page-hero order-1 lg:col-start-1 lg:row-start-1";
  let stageClass =
    "page-stage order-1 lg:col-start-1 lg:row-start-1";
  let jarClass = "page-jar order-2 lg:col-start-2 lg:row-start-1";

  if (stage === "capture") {
    stageClass = "page-stage order-2 lg:col-start-1 lg:row-start-2";
    jarClass =
      "page-jar order-3 lg:col-start-2 lg:row-start-1 lg:row-span-2";
  } else if (isResolvedSkipped) {
    stageClass =
      "page-stage order-2 lg:col-start-1 lg:row-start-1";
    jarClass =
      "page-jar order-1 lg:col-start-2 lg:row-start-1";
  }

  return (
    <div className="page-shell relative flex min-h-dvh flex-col overflow-x-clip">
      <div className="paper-grain" aria-hidden="true" />

      <SiteHeader
        language={language}
        languageDisabled={!canSwitchLanguage}
      />

      <main className="relative z-[1] mx-auto w-full max-w-[1160px] flex-1 px-4 pb-8 sm:px-6 lg:px-8 lg:pb-12">
        {stage !== "capture" ? (
          <h1 className="sr-only">{translate(language, "pageTitle")}</h1>
        ) : null}
        <div className="grid gap-x-5 gap-y-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(330px,0.8fr)] lg:items-start lg:gap-x-8 lg:gap-y-6">
          {stage === "capture" ? (
            <section
              className={heroClass}
              aria-labelledby="hero-title"
            >
              <p className="eyebrow flex items-center gap-2 text-ink-soft">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full border border-ink bg-marigold"
                  aria-hidden="true"
                />
                {translate(language, "tagline")}
              </p>
              <h1 id="hero-title" className="hero-title mt-4">
                <span className="block">{translate(language, "heroTitleA")}</span>
                <span className="block">
                  <span
                    className={`hero-mark ${
                      language === "en" ? "italic" : ""
                    }`}
                  >
                    {translate(language, "heroTitleB")}
                  </span>
                </span>
              </h1>
              <p className="mt-4 max-w-[31rem] text-[1.02rem] font-medium leading-relaxed text-ink-soft sm:text-[1.08rem]">
                {translate(language, "heroSubline")}
              </p>
            </section>
          ) : null}

          <div className={stageClass}>
            {stage === "capture" ? (
              <CaptureCard
                language={language}
                text={text}
                textareaRef={textareaRef}
                errorMessage={errorMessage}
                isRetry={Boolean(errorCode) && text.trim().length > 0}
                micState={micState}
                micError={micError}
                recordingSeconds={recordingSeconds}
                onTextChange={handleTextChange}
                onSubmit={() => {
                  void handleAnalyze();
                }}
                onExample={handleExample}
                onStartRecording={() => {
                  void startRecording();
                }}
                onStopRecording={stopRecording}
              />
            ) : null}

            {stage === "analyzing" ? (
              <AnalyzingCard language={language} text={text} />
            ) : null}

            {(stage === "coach" || stage === "waiting") && result ? (
              <CoachCard
                language={language}
                stage={stage}
                result={result}
                overriddenNeed={overriddenNeed}
                remainingSeconds={remainingSeconds}
                audioStatus={audioStatus}
                audioIssue={audioIssue}
                isPlaying={isPlaying}
                hasPlayed={hasPlayed}
                onPlay={() => {
                  void playAudio();
                }}
                onStartPause={handleStartPause}
                onSkip={() => resolveOutcome("skipped")}
                onOverrideNeed={handleOverrideNeed}
                onPayAnyway={handlePayAnyway}
                onEdit={handleEditPurchase}
                suggestions={purchaseSuggestions}
                onRemember={handleRemember}
                rememberedKinds={rememberedKinds}
                suggestionsAllowed={suggestionsAllowed}
                onSnoozeSuggestions={handleSnoozeSuggestions}
                onDisableSuggestions={handleDisableSuggestions}
              />
            ) : null}

            {stage === "resolved" && result && record && outcome ? (
              <PauseReceipt
                language={language}
                result={result}
                outcome={outcome}
                record={record}
                receiptNumber={store.records.length}
                onHome={handleBackHome}
              />
            ) : null}
          </div>

          <aside className={jarClass}>
            <div className="ink-card jar-card">
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow text-ink-soft">
                  <span
                    className="inline-block h-2 w-2 rounded-full border border-ink bg-leaf"
                    aria-hidden="true"
                  />
                  {translate(language, "jarTitle")}
                </p>
                <span className="jar-stamp" aria-hidden="true">
                  एक पल
                </span>
              </div>

              <div className="mt-1 px-0.5 sm:px-3">
                <SavingsJar
                  savedPaise={summary.savedPaise}
                  goalPaise={summary.goalPaise}
                  pulseKey={jarPulse}
                  ariaLabel={translate(language, "jarAria", {
                    percent: summary.goalProgressPct,
                    amount: formatINR(summary.savedPaise),
                    goal: formatINR(summary.goalPaise),
                  })}
                />
              </div>

              <div className="mt-1 flex items-end justify-between gap-3">
                <div>
                  <p className="eyebrow text-ink-soft">
                    {translate(language, "jarSavedLabel")}
                  </p>
                  <p className="mt-1 font-display text-[2.55rem] font-semibold leading-none tracking-[-0.04em] text-ink">
                    {formatINR(summary.savedPaise)}
                  </p>
                </div>
                <p className="pb-1 text-right text-[12.5px] font-bold leading-snug text-ink-soft">
                  {translate(language, "jarOfGoal", {
                    goal: formatINR(summary.goalPaise),
                  })}
                </p>
              </div>

              <div className="jar-stats mt-4">
                <span>
                  {translate(language, "jarPausedCount", {
                    count: summary.pausedCount,
                  })}
                </span>
                <span className="jar-stats-dot" aria-hidden="true" />
                <span>
                  {translate(language, "jarSkippedCount", {
                    count: summary.skippedCount,
                  })}
                </span>
              </div>

              {summary.savedPaise === 0 ? (
                <p className="mt-3 text-[12.5px] font-medium leading-relaxed text-ink-soft">
                  {translate(language, "jarEmpty")}
                </p>
              ) : summary.goalProgressPct >= 100 ? (
                <p className="mt-3 text-[12.5px] font-semibold leading-relaxed text-leaf">
                  {translate(language, "jarFull")}
                </p>
              ) : null}

              <p className="jar-footnote">
                <Info
                  size={14}
                  strokeWidth={2.3}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{translate(language, "jarFootnote")}</span>
              </p>
            </div>
          </aside>
        </div>

        {stage === "capture" ? (
          <details className="rules-details group">
            <summary className="rules-summary">
              <span className="flex items-center gap-2">
                <BookOpen size={16} strokeWidth={2.3} aria-hidden="true" />
                {translate(language, "rulesToggle")}
              </span>
              <ChevronDown
                size={18}
                strokeWidth={2.4}
                className="rules-chevron"
                aria-hidden="true"
              />
            </summary>
            <div className="rules-body">
              <p>{translate(language, "rulesIntro")}</p>
              <ul>
                {RULE_PLAIN_KEYS.map((key) => (
                  <li key={key}>
                    <Check
                      size={15}
                      strokeWidth={2.8}
                      className="mt-0.5 shrink-0 text-leaf"
                      aria-hidden="true"
                    />
                    <span>{translate(language, key)}</span>
                  </li>
                ))}
              </ul>
              <p className="rules-note">
                {translate(language, "rulesLanguageNote")}
              </p>
            </div>
          </details>
        ) : null}
      </main>

      <SiteFooter
        language={language}
        action={
          <button
            type="button"
            className="footer-reset"
            onClick={handleResetJar}
            disabled={stage !== "capture" || store.records.length === 0}
          >
            <Trash2 size={13} strokeWidth={2.3} aria-hidden="true" />
            {translate(language, "resetJar")}
          </button>
        }
      />

      <PaySheet
        open={sheetOpen}
        language={language}
        onCancel={closeSheet}
        onConfirm={handlePayConfirm}
      />

      <AppNav language={language} />
    </div>
  );
}
