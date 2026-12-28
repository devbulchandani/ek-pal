"use client";

import { useState } from "react";
import {
  Check,
  CircleCheck,
  HandCoins,
  Info,
  Lightbulb,
  Lock,
  MessageCircle,
  Pencil,
  Play,
  ScrollText,
  Volume2,
  VolumeX,
} from "lucide-react";
import { MemoryCheckin } from "@/components/memory-checkin";
import type { PurchaseSuggestion } from "@/lib/habits";
import {
  formatClock,
  formatINR,
  formatPauseAdjective,
  kindLabel,
  ruleLabelFor,
  translate,
} from "@/lib/i18n";
import type { MemoryKind } from "@/lib/memory";
import type { CoachResult, Language } from "@/lib/types";

export type AudioStatus = "idle" | "loading" | "ready" | "error";
export type AudioIssue = "none" | "unavailable" | "not_configured" | "overridden";

interface CoachCardProps {
  language: Language;
  stage: "coach" | "waiting";
  result: CoachResult;
  overriddenNeed: boolean;
  remainingSeconds: number;
  audioStatus: AudioStatus;
  audioIssue: AudioIssue;
  isPlaying: boolean;
  hasPlayed: boolean;
  onPlay: () => void;
  onStartPause: () => void;
  onSkip: () => void;
  onOverrideNeed: () => void;
  onPayAnyway: () => void;
  onEdit: () => void;
  suggestions: readonly PurchaseSuggestion[];
  onRemember: (kind: MemoryKind) => void;
  rememberedKinds: readonly MemoryKind[];
  suggestionsAllowed: boolean;
  onSnoozeSuggestions: () => void;
  onDisableSuggestions: () => void;
}

const TIMER_RADIUS = 67;
const TIMER_CIRCUMFERENCE = 2 * Math.PI * TIMER_RADIUS;

function KindChip({
  language,
  result,
}: {
  language: Language;
  result: CoachResult;
}) {
  const tone =
    result.kind === "need"
      ? "chip-life"
      : result.kind === "habit"
        ? "chip-rose"
        : "chip-marigold";
  return (
    <span className={`chip ${tone}`}>{kindLabel(language, result.kind)}</span>
  );
}

function AudioControl({
  language,
  audioStatus,
  audioIssue,
  isPlaying,
  hasPlayed,
  hidden,
  onPlay,
}: {
  language: Language;
  audioStatus: AudioStatus;
  audioIssue: AudioIssue;
  isPlaying: boolean;
  hasPlayed: boolean;
  hidden: boolean;
  onPlay: () => void;
}) {
  if (hidden) return null;

  if (audioStatus === "error" || audioIssue === "unavailable" || audioIssue === "not_configured") {
    return (
      <p className="audio-note" role="status">
        <VolumeX size={16} strokeWidth={2.2} aria-hidden="true" />
        <span>
          {audioIssue === "not_configured"
            ? translate(language, "coachAudioNotConfigured")
            : translate(language, "coachAudioUnavailable")}
        </span>
      </p>
    );
  }

  const loading = audioStatus === "loading";
  const label = loading
    ? translate(language, "coachAudioLoading")
    : isPlaying
      ? translate(language, "coachAudioPlaying")
      : hasPlayed
        ? translate(language, "coachAudioReplay")
        : translate(language, "coachAudioPlay");

  return (
    <button
      type="button"
      className={`audio-pill ${loading ? "is-loading" : ""}`}
      onClick={onPlay}
      disabled={audioStatus !== "ready"}
      aria-label={translate(language, "coachAudioAria")}
    >
      {loading ? (
        <span className="wave-bars" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      ) : isPlaying ? (
        <Volume2 size={18} strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Play
          size={17}
          strokeWidth={2.6}
          fill="currentColor"
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
      {!loading ? (
        <span className="audio-spark" aria-hidden="true">
          ●
        </span>
      ) : null}
    </button>
  );
}

function OtherOptionsPanel({
  language,
  suggestions,
  onRemember,
  rememberedKinds,
  onSnooze,
  onDisable,
}: {
  language: Language;
  suggestions: readonly PurchaseSuggestion[];
  onRemember: (kind: MemoryKind) => void;
  rememberedKinds: readonly MemoryKind[];
  onSnooze: () => void;
  onDisable: () => void;
}) {
  const [rememberedKind, setRememberedKind] = useState<MemoryKind | null>(
    null,
  );

  return (
    <div className="coach-options">
      <div className="coach-options-head">
        <h3 className="coach-options-title">
          <Lightbulb size={16} strokeWidth={2.3} aria-hidden="true" />
          <span>{translate(language, "suggestionsHeading")}</span>
        </h3>
        <div className="coach-options-dismiss">
          <button
            type="button"
            className="coach-options-dismiss-btn"
            onClick={onSnooze}
          >
            {translate(language, "suggestionsSnooze")}
          </button>
          <button
            type="button"
            className="coach-options-dismiss-btn"
            onClick={onDisable}
          >
            {translate(language, "suggestionsTurnOff")}
          </button>
        </div>
      </div>
      {suggestions.length > 0 ? (
        <>
          <p className="coach-options-hint">
            {translate(language, "suggestionsHint")}
          </p>
          <ul className="coach-option-list">
            {suggestions.map((suggestion) => {
              let title = "";
              let body = "";
              if (suggestion.code === "repeatMerchant") {
                title = translate(language, "suggestionRepeatTitle", {
                  count: suggestion.count,
                  merchant: suggestion.merchant,
                });
                body = translate(language, "suggestionRepeatBody");
              } else if (suggestion.code === "alreadyOrdered") {
                title = translate(language, "suggestionAlreadyOrderedTitle", {
                  count: suggestion.count,
                });
                body = translate(language, "suggestionAlreadyOrderedBody");
              } else if (suggestion.code === "groceriesMeal") {
                title = translate(language, "suggestionGroceriesTitle");
                body = translate(language, "suggestionGroceriesBody");
              } else {
                title = translate(language, "suggestionGoalTitle", {
                  percent: suggestion.percent,
                  goal: formatINR(suggestion.goalPaise),
                });
                body = translate(language, "suggestionGoalBody");
              }
              return (
                <li key={suggestion.id} className="coach-option">
                  <p className="coach-option-title">{title}</p>
                  <p className="coach-option-body">{body}</p>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
      <div className="coach-options-checkin">
        <p className="coach-options-memory-label">
          {translate(language, "suggestionsCheckinLabel")}
        </p>
        <MemoryCheckin
          language={language}
          loggedKinds={rememberedKinds}
          onRemember={(kind) => {
            onRemember(kind);
            setRememberedKind(kind);
          }}
        />
        <p className="coach-options-memory-hint" role="status" aria-live="polite">
          {translate(
            language,
            rememberedKind ? "memorySaved" : "suggestionsMemoryHint",
          )}
        </p>
      </div>
    </div>
  );
}

/**
 * The coach + waiting states share one card so the note, rule and controls do
 * not jump between frames. The countdown unlocks "Pay anyway" only at zero.
 */
export function CoachCard({
  language,
  stage,
  result,
  overriddenNeed,
  remainingSeconds,
  audioStatus,
  audioIssue,
  isPlaying,
  hasPlayed,
  onPlay,
  onStartPause,
  onSkip,
  onOverrideNeed,
  onPayAnyway,
  onEdit,
  suggestions,
  onRemember,
  rememberedKinds,
  suggestionsAllowed,
  onSnoozeSuggestions,
  onDisableSuggestions,
}: CoachCardProps) {
  const hasPause = result.pauseSeconds > 0;
  const complete = stage === "waiting" && remainingSeconds <= 0;
  const stageLine = !hasPause
    ? result.kind === "need"
      ? translate(language, "coachNoPauseTitleNeed")
      : translate(language, "coachNoPauseTitleSmall")
    : stage === "waiting"
      ? translate(language, "coachHeadingWaiting")
      : translate(language, "coachHeadingReady");

  const totalPause = Math.max(1, result.pauseSeconds);
  const progress =
    stage === "waiting"
      ? Math.min(1, Math.max(0, remainingSeconds / totalPause))
      : 0;
  const dashOffset = TIMER_CIRCUMFERENCE * (1 - progress);
  const liveMessage =
    stage === "coach"
      ? result.coachLine
      : complete
        ? translate(language, "waitingComplete")
        : "";

  return (
    <section className="ink-card coach-card" aria-labelledby="coach-title">
      <p className="sr-only" role="status" aria-live="polite">
        {liveMessage}
      </p>

      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <KindChip language={language} result={result} />
          {overriddenNeed ? (
            <span className="chip chip-rose">
              {translate(language, "overrideStamp")}
            </span>
          ) : null}
        </div>
        <span className="amount-ticket">
          {formatINR(result.amountPaise)}
        </span>
      </div>

      <h2
        id="coach-title"
        className="mt-3 break-words font-display text-[2.05rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[2.3rem]"
      >
        {result.merchant}
      </h2>

      <p className="mt-4 text-[12px] font-extrabold uppercase tracking-[0.13em] text-ink-soft">
        {stageLine}
      </p>
      <div className="coach-quote mt-2">
        <p className="font-display text-[1.42rem] font-medium leading-[1.3] tracking-[-0.01em] text-ink sm:text-[1.55rem]">
          {result.coachLine}
        </p>
      </div>

      {stage === "coach" ? (
        <AudioControl
          language={language}
          audioStatus={audioStatus}
          audioIssue={audioIssue}
          isPlaying={isPlaying}
          hasPlayed={hasPlayed}
          hidden={overriddenNeed || audioIssue === "overridden"}
          onPlay={onPlay}
        />
      ) : null}

      {stage === "coach" &&
      !overriddenNeed &&
      result.kind !== "need" &&
      suggestionsAllowed ? (
        <OtherOptionsPanel
          language={language}
          suggestions={suggestions}
          onRemember={onRemember}
          rememberedKinds={rememberedKinds}
          onSnooze={onSnoozeSuggestions}
          onDisable={onDisableSuggestions}
        />
      ) : null}

      {stage === "coach" && !hasPause ? (
        <div className="mt-4 grid gap-2">
          <button
            type="button"
            className="btn btn-primary w-full"
            onClick={onPayAnyway}
          >
            <Check size={18} strokeWidth={2.6} aria-hidden="true" />
            {translate(language, "ctaOkayPay")}
          </button>
          <button
            type="button"
            className="btn btn-ghost w-full"
            onClick={onEdit}
          >
            <Pencil size={15} strokeWidth={2.2} aria-hidden="true" />
            {translate(language, "editPurchase")}
          </button>
        </div>
      ) : null}

      {stage === "coach" && hasPause ? (
        <>
          <div className="mt-4 grid gap-2.5">
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={onStartPause}
            >
              <Play
                size={17}
                strokeWidth={2.4}
                fill="currentColor"
                aria-hidden="true"
              />
              {translate(language, "ctaStartPause", {
                duration: formatPauseAdjective(result.pauseSeconds, language),
              })}
            </button>
            <button
              type="button"
              className="btn btn-leaf w-full"
              onClick={onSkip}
            >
              <HandCoins size={18} strokeWidth={2.3} aria-hidden="true" />
              {translate(language, "ctaSkipSave", {
                amount: formatINR(result.amountPaise),
              })}
            </button>
          </div>

          <div className="mt-3 flex flex-col items-center gap-1 text-center">
            <button
              type="button"
              className="btn btn-ghost btn-compact"
              onClick={onOverrideNeed}
            >
              <Check size={15} strokeWidth={2.4} aria-hidden="true" />
              {translate(language, "ctaNeedOverride")}
            </button>
            <p className="text-[11.5px] leading-snug text-ink-soft">
              {translate(language, "overrideHint")}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-compact mx-auto mt-1 flex w-fit"
            onClick={onEdit}
          >
            <Pencil size={14} strokeWidth={2.2} aria-hidden="true" />
            {translate(language, "editPurchase")}
          </button>
        </>
      ) : null}

      {stage === "waiting" ? (
        <>
          <div className="mt-4 flex flex-col items-center">
            <div
              className="relative h-[164px] w-[164px]"
              role="timer"
              aria-label={translate(language, "waitingTimeLeftAria", {
                time: formatClock(remainingSeconds),
              })}
            >
              <svg
                viewBox="0 0 180 180"
                className="h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="90"
                  cy="90"
                  r={TIMER_RADIUS}
                  fill="#FFFDF8"
                  stroke="#1B1B45"
                  strokeWidth="2.5"
                />
                <circle
                  cx="90"
                  cy="90"
                  r={TIMER_RADIUS}
                  fill="none"
                  stroke="var(--c-rose)"
                  strokeWidth="11"
                />
                <circle
                  cx="90"
                  cy="90"
                  r={TIMER_RADIUS}
                  fill="none"
                  stroke={complete ? "var(--c-leaf)" : "var(--c-marigold)"}
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={TIMER_CIRCUMFERENCE}
                  strokeDashoffset={dashOffset}
                  style={{
                    transition: "stroke-dashoffset 280ms linear, stroke 250ms ease",
                  }}
                />
                <circle
                  cx="90"
                  cy="90"
                  r="52"
                  fill="none"
                  stroke="#1B1B45"
                  strokeWidth="1.5"
                  strokeDasharray="2 7"
                  opacity="0.24"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className={`font-display text-[2.7rem] font-semibold leading-none tabular-nums tracking-[-0.03em] ${
                    complete ? "text-leaf" : "text-ink"
                  }`}
                  aria-hidden="true"
                >
                  {formatClock(remainingSeconds)}
                </span>
                <span
                  className="mt-2 text-[10px] font-extrabold uppercase tracking-[0.17em] text-ink-soft"
                  aria-hidden="true"
                >
                  {translate(language, "timerLabel")}
                </span>
              </div>
            </div>
            <p className="mt-3 max-w-[300px] text-center text-sm font-semibold leading-snug text-ink-soft">
              {complete
                ? translate(language, "waitingComplete")
                : translate(language, "waitingBody")}
            </p>
          </div>

          <div className="mt-4 grid gap-2.5">
            <button
              type="button"
              className="btn btn-leaf w-full"
              onClick={onSkip}
            >
              <HandCoins size={18} strokeWidth={2.3} aria-hidden="true" />
              {translate(language, "ctaSkipSave", {
                amount: formatINR(result.amountPaise),
              })}
            </button>
            <button
              type="button"
              className="btn w-full"
              onClick={onPayAnyway}
              disabled={!complete}
            >
              {complete ? (
                <CircleCheck size={18} strokeWidth={2.4} aria-hidden="true" />
              ) : (
                <Lock size={16} strokeWidth={2.4} aria-hidden="true" />
              )}
              <span>
                {complete
                  ? translate(language, "payAnyway")
                  : translate(language, "payAnywayLocked", {
                      time: formatClock(remainingSeconds),
                    })}
              </span>
            </button>
          </div>
        </>
      ) : null}

      <div className="mt-4 grid gap-2.5">
        <div className="info-tile">
          <p className="eyebrow text-ink-soft">
            <ScrollText size={14} strokeWidth={2.3} aria-hidden="true" />
            {translate(language, "coachRuleHeading")}
          </p>
          <p className="mt-1.5 text-[14.5px] font-extrabold leading-snug text-ink">
            {ruleLabelFor(language, result.ruleId)}
          </p>
        </div>

        {stage === "coach" ? (
          <div className="info-tile info-tile-rose">
            <p className="eyebrow text-ink-soft">
              <MessageCircle size={14} strokeWidth={2.3} aria-hidden="true" />
              {translate(language, "coachReasonHeading")}
            </p>
            <p className="mt-1.5 text-sm font-semibold leading-snug text-ink-soft">
              {result.reason}
            </p>
          </div>
        ) : null}
      </div>

      {result.usedFallback && stage === "coach" ? (
        <p className="fallback-note">
          <Info size={14} strokeWidth={2.3} aria-hidden="true" />
          <span>{translate(language, "coachFallbackNote")}</span>
        </p>
      ) : null}
    </section>
  );
}
