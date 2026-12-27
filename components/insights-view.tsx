"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import {
  ArrowRight,
  Play,
  ScrollText,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AppNav } from "@/components/app-nav";
import { HabitMemorySection } from "@/components/habit-memory-section";
import { SavingsJar } from "@/components/savings-jar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  base64ToBlobUrl,
  requestVoice,
} from "@/lib/client-api";
import {
  categoryLabel,
  formatINR,
  translate,
} from "@/lib/i18n";
import {
  buildWeeklyRecap,
  summarizeRecentActivity,
} from "@/lib/insights";
import { summarizeLedger } from "@/lib/ledger";
import { useLedgerState } from "@/lib/ledger-store";

type RecapAudioStatus = "idle" | "loading" | "ready" | "error";

interface RecapAudioState {
  text: string;
  status: RecapAudioStatus;
  isPlaying: boolean;
  hasPlayed: boolean;
  needsTap: boolean;
}

function subscribeToMinute(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

function currentMinute(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

export function InsightsView() {
  const store = useLedgerState();
  const language = store.language;
  const nowMs = useSyncExternalStore(
    subscribeToMinute,
    currentMinute,
    () => 0,
  );

  const summary = useMemo(
    () => summarizeLedger(store.records, store.goalPaise),
    [store.records, store.goalPaise],
  );
  const recent = useMemo(
    () => summarizeRecentActivity(store.records, nowMs),
    [store.records, nowMs],
  );
  const recapText = useMemo(
    () => buildWeeklyRecap(language, recent),
    [language, recent],
  );
  const hasRecap = recent.pausedCount > 0;
  const hasRecords = store.records.length > 0;

  const [audioState, setAudioState] = useState<RecapAudioState>(() => ({
    text: recapText,
    status: "idle",
    isPlaying: false,
    hasPlayed: false,
    needsTap: false,
  }));
  const audio = audioState.text === recapText
    ? audioState
    : {
        text: recapText,
        status: "idle" as const,
        isPlaying: false,
        hasPlayed: false,
        needsTap: false,
      };

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const stopAudioResources = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopAudioResources();
    };
  }, [stopAudioResources]);

  useEffect(() => {
    stopAudioResources();
  }, [recapText, stopAudioResources]);

  async function playCurrentAudio() {
    const element = audioRef.current;
    if (!element) return;
    try {
      element.currentTime = 0;
      await element.play();
      if (!mountedRef.current) return;
      setAudioState((previous) =>
        previous.text === recapText
          ? { ...previous, isPlaying: true, hasPlayed: true, needsTap: false }
          : previous,
      );
    } catch {
      if (!mountedRef.current) return;
      setAudioState((previous) =>
        previous.text === recapText
          ? { ...previous, isPlaying: false, needsTap: true }
          : previous,
      );
    }
  }

  async function handleRecapClick() {
    if (!hasRecap || audio.status === "loading") return;
    if (audio.status === "ready" && audioRef.current) {
      await playCurrentAudio();
      return;
    }

    const requestedText = recapText;
    stopAudioResources();
    setAudioState({
      text: requestedText,
      status: "loading",
      isPlaying: false,
      hasPlayed: false,
      needsTap: false,
    });
    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const voice = await requestVoice({
        text: requestedText,
        language,
        signal: controller.signal,
      });
      if (controller.signal.aborted || !mountedRef.current) return;

      const url = base64ToBlobUrl(voice.audioBase64, voice.mimeType);
      urlRef.current = url;
      const element = new Audio(url);
      element.preload = "auto";
      element.onended = () => {
        if (!mountedRef.current) return;
        setAudioState((previous) =>
          previous.text === requestedText
            ? { ...previous, isPlaying: false }
            : previous,
        );
      };
      element.onerror = () => {
        if (!mountedRef.current) return;
        setAudioState((previous) =>
          previous.text === requestedText
            ? { ...previous, isPlaying: false, status: "error" }
            : previous,
        );
      };
      audioRef.current = element;
      setAudioState({
        text: requestedText,
        status: "ready",
        isPlaying: false,
        hasPlayed: false,
        needsTap: false,
      });

      // Try to start right away. Some mobile browsers drop the activation
      // after the async fetch; in that case the clip stays ready for a tap.
      try {
        await element.play();
        if (!mountedRef.current) return;
        setAudioState((previous) =>
          previous.text === requestedText
            ? { ...previous, isPlaying: true, hasPlayed: true, needsTap: false }
            : previous,
        );
      } catch {
        if (!mountedRef.current) return;
        setAudioState((previous) =>
          previous.text === requestedText
            ? { ...previous, isPlaying: false, needsTap: true }
            : previous,
        );
      }
    } catch {
      if (controller.signal.aborted || !mountedRef.current) return;
      setAudioState((previous) =>
        previous.text === requestedText
          ? { ...previous, status: "error", isPlaying: false }
          : previous,
      );
    }
  }

  const loading = audio.status === "loading";
  const recapLabel = loading
    ? translate(language, "coachAudioLoading")
    : audio.isPlaying
      ? translate(language, "coachAudioPlaying")
      : audio.status === "ready" && audio.hasPlayed
        ? translate(language, "coachAudioReplay")
        : translate(language, "insightsRecapPlay");

  return (
    <div className="page-shell relative flex min-h-dvh flex-col overflow-x-clip">
      <div className="paper-grain" aria-hidden="true" />
      <SiteHeader language={language} />

      <main className="relative z-[1] mx-auto w-full max-w-[760px] flex-1 px-4 pb-8 sm:px-6 lg:px-8">
        <section className="pt-2 sm:pt-4" aria-labelledby="insights-title">
          <p className="eyebrow flex items-center gap-2 text-ink-soft">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full border border-ink bg-leaf"
              aria-hidden="true"
            />
            {translate(language, "navInsights")}
          </p>
          <h1
            id="insights-title"
            className="mt-3 max-w-[620px] font-display text-[2.35rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[2.9rem]"
          >
            {translate(language, "insightsTitle")}
          </h1>
          <p className="mt-3 max-w-[560px] text-[15px] font-medium leading-relaxed text-ink-soft">
            {translate(language, "insightsSubline")}
          </p>
        </section>

        {!hasRecords ? (
          <section
            className="ink-card insights-empty mt-6"
            aria-labelledby="insights-empty-title"
          >
            <div className="mx-auto w-full max-w-[185px]">
              <SavingsJar
                savedPaise={0}
                goalPaise={store.goalPaise}
                pulseKey={0}
                ariaLabel={translate(language, "jarAria", {
                  percent: 0,
                  amount: formatINR(0),
                  goal: formatINR(store.goalPaise),
                })}
              />
            </div>
            <h2
              id="insights-empty-title"
              className="mt-2 text-center font-display text-[1.7rem] font-semibold leading-tight tracking-[-0.02em] text-ink"
            >
              {translate(language, "insightsEmptyTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-[380px] text-center text-sm font-medium leading-relaxed text-ink-soft">
              {translate(language, "insightsEmptyBody")}
            </p>
            <Link
              href="/"
              className="btn btn-primary mt-5 w-full sm:mx-auto sm:w-fit sm:min-w-[220px]"
            >
              <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
              {translate(language, "insightsEmptyCta")}
            </Link>
          </section>
        ) : (
          <div className="mt-6 grid gap-4">
            <section
              className="ink-card insights-hero"
              aria-labelledby="insights-saved-label"
            >
              <div className="min-w-0">
                <p
                  id="insights-saved-label"
                  className="eyebrow flex items-center gap-1.5 text-leaf"
                >
                  <span
                    className="inline-block h-2 w-2 rounded-full bg-leaf"
                    aria-hidden="true"
                  />
                  {translate(language, "jarSavedLabel")}
                </p>
                <p className="insights-total mt-2 font-display font-semibold leading-none tracking-[-0.04em] text-ink">
                  {formatINR(summary.savedPaise)}
                </p>
                <p className="mt-2 text-sm font-semibold text-ink-soft">
                  {translate(language, "jarOfGoal", {
                    goal: formatINR(summary.goalPaise),
                  })}
                </p>

                <div
                  className="goal-track mt-4"
                  role="progressbar"
                  aria-label={translate(language, "insightsGoalHeading")}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={summary.goalProgressPct}
                >
                  <span
                    style={{ width: `${summary.goalProgressPct}%` }}
                  />
                </div>
                <p className="mt-2 text-[12.5px] font-semibold leading-snug text-ink-soft">
                  {summary.goalProgressPct >= 100
                    ? translate(language, "jarFull")
                    : translate(language, "insightsRemaining", {
                        amount: formatINR(summary.remainingToGoalPaise),
                      })}
                </p>
              </div>
              <div className="insights-jar">
                <SavingsJar
                  savedPaise={summary.savedPaise}
                  goalPaise={summary.goalPaise}
                  pulseKey={0}
                  ariaLabel={translate(language, "jarAria", {
                    percent: summary.goalProgressPct,
                    amount: formatINR(summary.savedPaise),
                    goal: formatINR(summary.goalPaise),
                  })}
                />
              </div>
            </section>

            <section aria-labelledby="insights-stats-title">
              <h2
                id="insights-stats-title"
                className="eyebrow px-1 text-ink-soft"
              >
                {translate(language, "insightsStatsHeading")}
              </h2>
              <div className="mt-2.5 grid grid-cols-2 gap-3">
                <div className="stat-tile">
                  <p className="eyebrow text-ink-soft">
                    {translate(language, "pausedLabel")}
                  </p>
                  <p className="stat-value">{summary.pausedCount}</p>
                </div>
                <div className="stat-tile stat-tile-leaf">
                  <p className="eyebrow text-ink-soft">
                    {translate(language, "skippedLabel")}
                  </p>
                  <p className="stat-value">{summary.skippedCount}</p>
                </div>
                <div className="stat-tile">
                  <p className="eyebrow text-ink-soft">
                    {translate(language, "insightsSkipRate")}
                  </p>
                  <p className="stat-value">{summary.skipRatePct}%</p>
                </div>
                <div className="stat-tile stat-tile-rose">
                  <p className="eyebrow text-ink-soft">
                    {translate(language, "insightsTopTrigger")}
                  </p>
                  <p
                    className={
                      summary.topCategory
                        ? "stat-value stat-value-word"
                        : "stat-value stat-value-word text-ink-soft"
                    }
                  >
                    {summary.topCategory
                      ? categoryLabel(language, summary.topCategory)
                      : translate(language, "insightsTopTriggerNone")}
                  </p>
                </div>
              </div>
            </section>

            <section
              className="ink-card recap-card"
              aria-labelledby="insights-recap-title"
            >
              <div className="flex items-start gap-3">
                <span className="recap-icon" aria-hidden="true">
                  <ScrollText size={18} strokeWidth={2.3} />
                </span>
                <div className="min-w-0">
                  <h2
                    id="insights-recap-title"
                    className="eyebrow text-ink-soft"
                  >
                    {translate(language, "insightsRecapHeading")}
                  </h2>
                  <p className="mt-1.5 font-display text-[1.32rem] font-medium leading-snug text-ink">
                    {recapText}
                  </p>
                </div>
              </div>

              {hasRecap ? (
                <>
                  <button
                    type="button"
                    className={`audio-pill mt-4 ${loading ? "is-loading" : ""}`}
                    onClick={() => {
                      void handleRecapClick();
                    }}
                    disabled={loading}
                    aria-label={translate(language, "insightsRecapAria")}
                  >
                    {loading ? (
                      <span className="wave-bars" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                    ) : audio.isPlaying ? (
                      <Volume2 size={18} strokeWidth={2.4} aria-hidden="true" />
                    ) : (
                      <Play
                        size={17}
                        strokeWidth={2.6}
                        fill="currentColor"
                        aria-hidden="true"
                      />
                    )}
                    <span>{recapLabel}</span>
                    {!loading ? (
                      <span className="audio-spark" aria-hidden="true">
                        ●
                      </span>
                    ) : null}
                  </button>

                  {audio.status === "error" ? (
                    <p className="audio-note mt-3" role="status">
                      <VolumeX size={16} strokeWidth={2.2} aria-hidden="true" />
                      <span>{translate(language, "coachAudioUnavailable")}</span>
                    </p>
                  ) : audio.needsTap && audio.status === "ready" ? (
                    <p
                      className="mt-2 text-[12px] font-semibold text-ink-soft"
                      role="status"
                    >
                      {translate(language, "insightsRecapTapToPlay")}
                    </p>
                  ) : null}
                </>
              ) : null}
            </section>
          </div>
        )}
        <HabitMemorySection />
      </main>

      <SiteFooter language={language} />
      <AppNav language={language} />
    </div>
  );
}
