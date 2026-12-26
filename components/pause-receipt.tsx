"use client";

import { ArrowLeft, Home } from "lucide-react";
import {
  formatDuration,
  formatINR,
  languageLocale,
  ruleLabelFor,
  translate,
} from "@/lib/i18n";
import type {
  CoachResult,
  Language,
  PauseRecord,
} from "@/lib/types";

interface PauseReceiptProps {
  language: Language;
  result: CoachResult;
  outcome: "skipped" | "paid";
  record: PauseRecord;
  receiptNumber: number;
  onHome: () => void;
}

const TEETH = 18;
const RECEIPT_WIDTH = 400;
const TOOTH_DEPTH = 10;

function teethFillPath(): string {
  const toothWidth = RECEIPT_WIDTH / TEETH;
  let path = `M0 0 H${RECEIPT_WIDTH} V2`;
  for (let index = TEETH - 1; index >= 0; index -= 1) {
    const middle = (index + 0.5) * toothWidth;
    const left = index * toothWidth;
    path += ` L${middle.toFixed(2)} ${TOOTH_DEPTH + 2} L${left.toFixed(2)} 2`;
  }
  return `${path} Z`;
}

function teethStrokePath(): string {
  const toothWidth = RECEIPT_WIDTH / TEETH;
  let path = "M0 2";
  for (let index = 0; index < TEETH; index += 1) {
    const middle = (index + 0.5) * toothWidth;
    const right = (index + 1) * toothWidth;
    path += ` L${middle.toFixed(2)} ${TOOTH_DEPTH + 2} L${right.toFixed(2)} 2`;
  }
  return path;
}

export function PauseReceipt({
  language,
  result,
  outcome,
  record,
  receiptNumber,
  onHome,
}: PauseReceiptProps) {
  const skipped = outcome === "skipped";
  const hadPause = record.pauseSeconds > 0;
  const stampText = skipped
    ? translate(language, "receiptSkippedStamp")
    : hadPause
      ? translate(language, "receiptPaidStamp")
      : translate(language, "receiptNoPauseStamp");
  const stampClass = skipped
    ? "receipt-stamp-skipped"
    : hadPause
      ? "receipt-stamp-paid"
      : "receipt-stamp-neutral";
  const message = skipped
    ? translate(language, "receiptSkippedMessage", {
        amount: formatINR(record.amountPaise),
      })
    : hadPause
      ? translate(language, "receiptPaidMessage")
      : translate(language, "receiptNoPauseMessage");
  const resolvedAt = new Date(record.resolvedAt ?? record.createdAt);
  const timeLabel = resolvedAt.toLocaleTimeString(
    languageLocale(language),
    { hour: "numeric", minute: "2-digit" },
  );
  const numberLabel = String(Math.max(1, receiptNumber)).padStart(2, "0");

  return (
    <article
      className="receipt-shell receipt-enter"
      aria-labelledby="receipt-title"
    >
      <div className="receipt-card">
        <header className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="receipt-seal" aria-hidden="true">
              <Home size={18} strokeWidth={2.4} />
            </span>
            <div>
              <p className="eyebrow text-ink-soft">
                {translate(language, "receiptKicker")}
              </p>
              <p className="mt-0.5 font-display text-xl font-semibold leading-none text-ink">
                Ek Pal
              </p>
            </div>
          </div>
          <span className="receipt-number">
            {translate(language, "receiptNumber", { number: numberLabel })}
          </span>
        </header>

        <div className="mt-6 flex items-end justify-between gap-3">
          <span className={`receipt-stamp ${stampClass}`}>{stampText}</span>
          {skipped ? (
            <span
              key={record.id}
              className="receipt-coin-pop"
              aria-hidden="true"
            >
              ₹
            </span>
          ) : null}
        </div>

        <div className="mt-5 flex items-end justify-between gap-4">
          <h2
            id="receipt-title"
            className="min-w-0 break-words font-display text-[2.15rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink"
          >
            {result.merchant}
          </h2>
          <p className="shrink-0 font-display text-[2.25rem] font-semibold leading-none tracking-[-0.035em] text-ink">
            {formatINR(record.amountPaise)}
          </p>
        </div>

        <div className="receipt-rule" aria-hidden="true" />

        <dl className="receipt-details">
          <div>
            <dt>{translate(language, "receiptRuleLabel")}</dt>
            <dd>{ruleLabelFor(language, record.ruleId)}</dd>
          </div>
          <div>
            <dt>{translate(language, "receiptPauseLabel")}</dt>
            <dd>
              {hadPause
                ? formatDuration(record.pauseSeconds, language)
                : translate(language, "receiptNoPauseValue")}
            </dd>
          </div>
          <div>
            <dt>{translate(language, "receiptTimeLabel")}</dt>
            <dd>{timeLabel}</dd>
          </div>
        </dl>

        <div className="receipt-rule" aria-hidden="true" />

        <p className="mt-5 text-[15px] font-medium leading-relaxed text-ink">
          {message}
        </p>

        {skipped ? (
          <div className="receipt-jar-note">
            <span className="chip chip-marigold shrink-0">
              {translate(language, "receiptSavedChip", {
                amount: formatINR(record.amountPaise),
              })}
            </span>
            <span className="text-[12.5px] font-medium leading-snug text-ink-soft">
              {translate(language, "receiptJarNote")}
            </span>
          </div>
        ) : null}

        <button
          type="button"
          className="btn btn-primary mt-6 w-full"
          onClick={onHome}
        >
          <ArrowLeft size={18} strokeWidth={2.5} aria-hidden="true" />
          {translate(language, "receiptHome")}
        </button>

      </div>

      <svg
        viewBox={`0 0 ${RECEIPT_WIDTH} 12`}
        preserveAspectRatio="none"
        className="receipt-tear"
        aria-hidden="true"
      >
        <path d={teethFillPath()} fill="#FFFBF2" />
        <path
          d={teethStrokePath()}
          fill="none"
          stroke="#1B1B45"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="miter"
        />
      </svg>
    </article>
  );
}
