"use client";

import {
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { Brain, Leaf, Lightbulb, Plus, X } from "lucide-react";
import { MemoryCheckin } from "@/components/memory-checkin";
import {
  categoryLabel,
  formatINR,
  translate,
} from "@/lib/i18n";
import {
  memoryKindsToday,
  summarizeHabits,
} from "@/lib/habits";
import { useLedgerState } from "@/lib/ledger-store";
import {
  formatMemoryWhen,
  memoryEventLabel,
  sortMemoryEvents,
  type MemoryKind,
} from "@/lib/memory";
import {
  addMemory,
  clearMemory,
  forgetMemory,
  useMemoryState,
} from "@/lib/memory-store";
import { isSuggestionSuppressed } from "@/lib/suggestion-prefs";
import { useSuggestionPrefs } from "@/lib/suggestion-prefs-store";

const RECENT_MEMORY_LIMIT = 6;

function subscribeToMinute(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

function currentMinute(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

/**
 * Local-only "Habits & memory" section for Insights. It reads the ledger and
 * the explicit check-ins; nothing here is sent to a server by itself.
 */
export function HabitMemorySection() {
  const store = useLedgerState();
  const memory = useMemoryState();
  const suggestionPrefs = useSuggestionPrefs();
  const nowMs = useSyncExternalStore(
    subscribeToMinute,
    currentMinute,
    () => 0,
  );
  const language = store.language;

  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"saved" | "cleared" | null>(null);

  const summary = useMemo(
    () => summarizeHabits(store.records, memory.events, nowMs),
    [store.records, memory.events, nowMs],
  );
  const showTips = !isSuggestionSuppressed(suggestionPrefs, nowMs);
  const loggedKinds = useMemo(
    () => memoryKindsToday(memory.events, nowMs),
    [memory.events, nowMs],
  );
  const recent = useMemo(
    () => sortMemoryEvents(memory.events).slice(0, RECENT_MEMORY_LIMIT),
    [memory.events],
  );

  function handleRemember(kind: MemoryKind): void {
    addMemory(kind);
    setStatus("saved");
  }

  function handleNoteSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;
    addMemory("note", trimmed);
    setNote("");
    setStatus("saved");
  }

  function handleForget(id: string): void {
    forgetMemory(id);
  }

  function handleClearAll(): void {
    if (memory.events.length === 0) return;
    if (!window.confirm(translate(language, "memoryClearConfirm"))) return;
    clearMemory();
    setStatus("cleared");
  }

  return (
    <section className="ink-card habit-card mt-4" aria-labelledby="habits-title">
      <div className="habit-head">
        <span className="habit-icon" aria-hidden="true">
          <Brain size={18} strokeWidth={2.3} />
        </span>
        <div className="min-w-0">
          <h2 id="habits-title" className="eyebrow text-ink-soft">
            {translate(language, "habitsHeading")}
          </h2>
          <p className="habit-sub">{translate(language, "habitsSubline")}</p>
        </div>
      </div>

      <div className="habit-week">
        <p className="eyebrow text-ink-soft">
          {translate(language, "habitsWeekLabel")}
        </p>
        {summary.optionalCount > 0 ? (
          <>
            <p className="habit-total">
              {formatINR(summary.optionalConsideredPaise)}
            </p>
            <p className="habit-detail">
              {translate(language, "habitsWeekDetail", {
                count: summary.optionalCount,
                kept: formatINR(summary.optionalSkippedPaise),
                paid: formatINR(summary.optionalPaidPaise),
              })}
            </p>
            {summary.topCategory ? (
              <p className="habit-line">
                {translate(language, "habitsTopCategory", {
                  category: categoryLabel(language, summary.topCategory),
                  count: summary.topCategoryCount,
                })}
              </p>
            ) : null}
            {summary.sameDayRepeat ? (
              <p className="habit-line">
                {translate(language, "habitsRepeatLine", {
                  merchant: summary.sameDayRepeat.merchant,
                  count: summary.sameDayRepeat.count,
                })}
              </p>
            ) : null}
            {summary.optionalSkippedCount > 0 &&
            summary.optionalSkippedPaise > 0 ? (
              <p className="habit-positive">
                <Leaf size={15} strokeWidth={2.3} aria-hidden="true" />
                <span>
                  {translate(language, "habitsSavedLine", {
                    amount: formatINR(summary.optionalSkippedPaise),
                    count: summary.optionalSkippedCount,
                  })}
                </span>
              </p>
            ) : null}
          </>
        ) : (
          <p className="habit-empty mt-1.5">
            {translate(language, "habitsWeekEmpty")}
          </p>
        )}
      </div>

      {showTips && (summary.sameDayRepeat || summary.groceriesToday) ? (
        <div className="habit-foryou">
          <h3 className="habit-subhead">
            <Lightbulb size={16} strokeWidth={2.3} aria-hidden="true" />
            <span>{translate(language, "suggestionsHeading")}</span>
          </h3>
          {summary.groceriesToday ? (
            <div className="habit-tip">
              <p className="habit-tip-title">
                {translate(language, "suggestionGroceriesTitle")}
              </p>
              <p className="habit-tip-body">
                {translate(language, "suggestionGroceriesBody")}
              </p>
            </div>
          ) : null}
          {summary.sameDayRepeat ? (
            <div className="habit-tip">
              <p className="habit-tip-title">
                {translate(language, "habitsRepeatLine", {
                  merchant: summary.sameDayRepeat.merchant,
                  count: summary.sameDayRepeat.count,
                })}
              </p>
              <p className="habit-tip-body">
                {translate(language, "suggestionsHint")}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="habit-checkin">
        <h3 className="habit-subhead" id="memory-checkin-title">
          {translate(language, "memoryCheckinHeading")}
        </h3>
        <p className="habit-small mt-1">
          {translate(language, "memoryCheckinHint")}
        </p>
        <MemoryCheckin
          language={language}
          loggedKinds={loggedKinds}
          onRemember={handleRemember}
          labelledBy="memory-checkin-title"
        />

        <form className="habit-note-form" onSubmit={handleNoteSubmit}>
          <label className="habit-label" htmlFor="memory-note-input">
            {translate(language, "memoryAddNoteLabel")}
          </label>
          <div className="habit-note-row">
            <input
              id="memory-note-input"
              className="field habit-note-input"
              type="text"
              maxLength={160}
              autoComplete="off"
              placeholder={translate(language, "memoryAddNotePlaceholder")}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <button
              type="submit"
              className="btn btn-ghost habit-note-btn"
              disabled={!note.trim()}
            >
              <Plus size={15} strokeWidth={2.5} aria-hidden="true" />
              {translate(language, "memoryAddNoteButton")}
            </button>
          </div>
        </form>
        <p className="habit-status" role="status" aria-live="polite">
          {status
            ? translate(
                language,
                status === "saved" ? "memorySaved" : "memoryCleared",
              )
            : ""}
        </p>
      </div>

      <div className="habit-remembered">
        <div className="habit-remembered-head">
          <h3 className="habit-subhead">
            {translate(language, "memoryRememberedHeading")}
          </h3>
          {memory.events.length > 0 ? (
            <button
              type="button"
              className="habit-clear-btn"
              onClick={handleClearAll}
            >
              {translate(language, "memoryClearAll")}
            </button>
          ) : null}
        </div>

        {recent.length === 0 ? (
          <p className="habit-small habit-empty mt-1.5">
            {translate(language, "memoryRememberedEmpty")}
          </p>
        ) : (
          <ul className="habit-list">
            {recent.map((event) => {
              const label = memoryEventLabel(language, event);
              return (
                <li key={event.id} className="habit-item">
                  <span className="habit-item-text">
                    <span className="habit-item-label">{label}</span>
                    <span className="habit-item-when">
                      {formatMemoryWhen(event.occurredAt, language)}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="habit-forget-btn"
                    onClick={() => handleForget(event.id)}
                    aria-label={translate(language, "memoryForgetAria", {
                      label,
                    })}
                  >
                    <X size={13} strokeWidth={2.6} aria-hidden="true" />
                    {translate(language, "memoryForget")}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="habit-small habit-stay">
          {translate(language, "memoryStayNote")}
        </p>
      </div>
    </section>
  );
}
