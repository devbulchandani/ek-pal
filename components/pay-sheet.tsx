"use client";

import { useEffect, useRef } from "react";
import { Check, HandCoins, X } from "lucide-react";
import { translate } from "@/lib/i18n";
import type { Language } from "@/lib/types";

interface PaySheetProps {
  open: boolean;
  language: Language;
  onCancel: () => void;
  onConfirm: () => void;
}

export function PaySheet({
  open,
  language,
  onCancel,
  onConfirm,
}: PaySheetProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKeyDown);
    cancelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
      <button
        type="button"
        className="sheet-backdrop"
        onClick={onCancel}
        aria-label={translate(language, "sheetCloseAria")}
        tabIndex={-1}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-sheet-title"
        aria-describedby="pay-sheet-body"
        className="sheet-panel"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-ink/20 sm:hidden" />
        <div className="flex items-start gap-3">
          <span className="sheet-icon" aria-hidden="true">
            <HandCoins size={22} strokeWidth={2.2} />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="pay-sheet-title"
              className="font-display text-[2rem] font-semibold leading-[1.02] tracking-[-0.025em] text-ink"
            >
              {translate(language, "sheetTitle")}
            </h2>
            <p
              id="pay-sheet-body"
              className="mt-2 text-[15px] leading-relaxed text-ink-soft"
            >
              {translate(language, "sheetBody")}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn -mr-1 -mt-1"
            onClick={onCancel}
            aria-label={translate(language, "sheetCloseAria")}
          >
            <X size={18} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid gap-2.5">
          <button
            type="button"
            className="btn btn-primary w-full"
            onClick={onConfirm}
          >
            <Check size={18} strokeWidth={2.6} aria-hidden="true" />
            {translate(language, "sheetConfirm")}
          </button>
          <button
            ref={cancelRef}
            type="button"
            className="btn w-full bg-cream"
            onClick={onCancel}
          >
            {translate(language, "sheetCancel")}
          </button>
        </div>
      </div>
    </div>
  );
}
