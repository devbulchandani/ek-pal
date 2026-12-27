"use client";

import { Check, Plus } from "lucide-react";
import { translate } from "@/lib/i18n";
import { memoryKindLabel, type MemoryKind } from "@/lib/memory";
import type { Language } from "@/lib/types";

export const MEMORY_CHECKIN_KINDS: readonly MemoryKind[] = [
  "groceries",
  "home_cooked",
  "ordered_out",
  "skipped_delivery",
];

interface MemoryCheckinProps {
  language: Language;
  onRemember: (kind: MemoryKind) => void;
  loggedKinds?: readonly MemoryKind[];
  disabled?: boolean;
  labelledBy?: string;
}

/** One-tap context chips shared by the coach options panel and Insights. */
export function MemoryCheckin({
  language,
  onRemember,
  loggedKinds = [],
  disabled = false,
  labelledBy,
}: MemoryCheckinProps) {
  const logged = new Set(loggedKinds);

  return (
    <div
      className="memory-chips"
      role="group"
      aria-label={
        labelledBy ? undefined : translate(language, "memoryCheckinHeading")
      }
      aria-labelledby={labelledBy}
    >
      {MEMORY_CHECKIN_KINDS.map((kind) => {
        const isLogged = logged.has(kind);
        return (
          <button
            key={kind}
            type="button"
            className={`memory-chip${isLogged ? " is-logged" : ""}`}
            onClick={() => onRemember(kind)}
            disabled={disabled || isLogged}
            aria-pressed={isLogged}
          >
            {isLogged ? (
              <Check size={14} strokeWidth={2.8} aria-hidden="true" />
            ) : (
              <Plus size={14} strokeWidth={2.8} aria-hidden="true" />
            )}
            <span>{memoryKindLabel(language, kind)}</span>
          </button>
        );
      })}
    </div>
  );
}
