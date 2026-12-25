"use client";

import type { FormEvent, RefObject } from "react";
import {
  ArrowRight,
  CircleAlert,
  Mic,
  ShieldCheck,
  Square,
  Waves,
} from "lucide-react";
import {
  translate,
  type TranslationKey,
} from "@/lib/i18n";
import type { Language } from "@/lib/types";

export type MicState = "idle" | "requesting" | "recording" | "transcribing";
export type MicErrorCode =
  | "DENIED"
  | "UNAVAILABLE"
  | "NOT_CONFIGURED"
  | "FAILED"
  | "NO_SPEECH";

interface CaptureCardProps {
  language: Language;
  text: string;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  errorMessage: string | null;
  isRetry: boolean;
  micState: MicState;
  micError: MicErrorCode | null;
  recordingSeconds: number;
  onTextChange: (value: string) => void;
  onSubmit: () => void;
  onExample: (example: string) => void;
  onStartRecording: () => void;
  onStopRecording: () => void;
}

function micNoticeFor(args: {
  language: Language;
  micState: MicState;
  micError: MicErrorCode | null;
  recordingSeconds: number;
}): { text: string; error: boolean } | null {
  const { language, micState, micError, recordingSeconds } = args;
  if (micState === "recording") {
    return {
      text: translate(language, "micListening", { seconds: recordingSeconds }),
      error: false,
    };
  }
  if (micState === "requesting") {
    return { text: translate(language, "micRequesting"), error: false };
  }
  if (micState === "transcribing") {
    return { text: translate(language, "micTranscribing"), error: false };
  }
  if (!micError) return null;
  const keys: Record<MicErrorCode, TranslationKey> = {
    DENIED: "micDenied",
    UNAVAILABLE: "micUnavailable",
    NOT_CONFIGURED: "micNotConfigured",
    FAILED: "micFailed",
    NO_SPEECH: "micNoSpeech",
  };
  return { text: translate(language, keys[micError]), error: true };
}

export function CaptureCard({
  language,
  text,
  textareaRef,
  errorMessage,
  isRetry,
  micState,
  micError,
  recordingSeconds,
  onTextChange,
  onSubmit,
  onExample,
  onStartRecording,
  onStopRecording,
}: CaptureCardProps) {
  const busy = micState !== "idle";
  const isRecording = micState === "recording";
  const notice = micNoticeFor({
    language,
    micState,
    micError,
    recordingSeconds,
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!busy) onSubmit();
  }

  return (
    <section className="ink-card capture-card" aria-labelledby="capture-title">
      <div>
        <p className="eyebrow text-leaf">
          <span className="inline-block h-2 w-2 rounded-full border border-ink bg-marigold" />
          {translate(language, "captureKicker")}
        </p>
        <h2
          id="capture-title"
          className="mt-2 font-display text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[1.95rem]"
        >
          {translate(language, "captureTitle")}
        </h2>
        <p className="mt-1.5 text-sm font-medium text-ink-soft">
          {translate(language, "captureHint")}
        </p>
      </div>

      <form className="mt-4" onSubmit={handleSubmit} noValidate>
        <label htmlFor="purchase" className="sr-only">
          {translate(language, "captureAria")}
        </label>
        <textarea
          id="purchase"
          ref={textareaRef}
          className="field"
          rows={3}
          maxLength={500}
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          placeholder={translate(language, "capturePlaceholder")}
          disabled={busy}
          aria-invalid={errorMessage ? true : undefined}
          aria-describedby={
            errorMessage ? "capture-error capture-privacy" : "capture-privacy"
          }
          autoCapitalize="sentences"
          autoCorrect="off"
          enterKeyHint="done"
        />

        {notice ? (
          <div
            className={`mic-notice ${notice.error ? "mic-notice-error" : ""}`}
            role={notice.error ? "alert" : "status"}
            aria-live={notice.error ? "assertive" : "polite"}
          >
            {micState === "recording" ? (
              <span className="rec-dot" aria-hidden="true" />
            ) : micState === "requesting" || micState === "transcribing" ? (
              <Waves size={16} aria-hidden="true" />
            ) : (
              <Mic size={16} aria-hidden="true" />
            )}
            <span>{notice.text}</span>
            {micState === "recording" ? (
              <span className="rec-bars" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="mr-0.5 text-[11px] font-extrabold uppercase tracking-[0.13em] text-ink-soft">
            {translate(language, "tryExample")}
          </span>
          <button
            type="button"
            className="example-chip"
            onClick={() => onExample(translate(language, "exampleSwiggyText"))}
            disabled={busy}
          >
            {translate(language, "exampleSwiggy")}
          </button>
          <button
            type="button"
            className="example-chip"
            onClick={() =>
              onExample(translate(language, "exampleMedicinesText"))
            }
            disabled={busy}
          >
            {translate(language, "exampleMedicines")}
          </button>
        </div>

        {errorMessage ? (
          <div
            id="capture-error"
            className="error-note"
            role="alert"
            aria-live="assertive"
          >
            <CircleAlert
              size={17}
              strokeWidth={2.4}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
          <button
            type="button"
            className={`btn mic-btn ${isRecording ? "mic-btn-stop" : "bg-cream"}`}
            onClick={isRecording ? onStopRecording : onStartRecording}
            disabled={
              micState === "requesting" || micState === "transcribing"
            }
            aria-label={
              isRecording
                ? translate(language, "micStop")
                : translate(language, "micAriaIdle")
            }
            title={
              isRecording
                ? translate(language, "micStop")
                : translate(language, "micAriaIdle")
            }
          >
            {isRecording ? (
              <Square size={16} fill="currentColor" aria-hidden="true" />
            ) : (
              <Mic size={19} strokeWidth={2.4} aria-hidden="true" />
            )}
            <span className="hidden min-[480px]:inline">
              {isRecording
                ? translate(language, "micStop")
                : translate(language, "micSpeak")}
            </span>
          </button>

          <button
            type="submit"
            className="btn btn-primary capture-cta w-full"
            disabled={busy}
          >
            <span>
              {translate(language, isRetry ? "retry" : "ctaPause")}
            </span>
            <ArrowRight
              size={19}
              strokeWidth={2.5}
              className="shrink-0"
              aria-hidden="true"
            />
          </button>
        </div>

        <p id="capture-privacy" className="privacy-note">
          <ShieldCheck
            size={15}
            strokeWidth={2.2}
            className="mt-0.5 shrink-0 text-leaf"
            aria-hidden="true"
          />
          <span>{translate(language, "privacyNote")}</span>
        </p>
      </form>
    </section>
  );
}
