"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import {
  Check,
  CircleAlert,
  Info,
  Languages,
  Lightbulb,
  RotateCcw,
  Target,
  Volume2,
} from "lucide-react";
import { AppNav } from "@/components/app-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  formatINR,
  LANGUAGE_OPTIONS,
  RULE_PLAIN_KEYS,
  translate,
} from "@/lib/i18n";
import { commitLedgerState, resetLedgerState, useLedgerState } from "@/lib/ledger-store";
import { goalInputValue, parseGoalInput } from "@/lib/settings";
import {
  formatSnoozeTime,
  isSuggestionSuppressed,
} from "@/lib/suggestion-prefs";
import {
  setSuggestionsEnabled,
  showSuggestionsNow,
  snoozeSuggestions,
  useSuggestionPrefs,
} from "@/lib/suggestion-prefs-store";
import type { Language } from "@/lib/types";

function subscribeToMinute(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

function currentMinute(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

export function RulesView() {
  const store = useLedgerState();
  const suggestionPrefs = useSuggestionPrefs();
  const nowMs = useSyncExternalStore(
    subscribeToMinute,
    currentMinute,
    () => 0,
  );
  const language = store.language;
  const snoozedActive =
    suggestionPrefs.enabled &&
    isSuggestionSuppressed(suggestionPrefs, nowMs);
  const suggestionsStatus = !suggestionPrefs.enabled
    ? translate(language, "suggestionsSettingOff")
    : snoozedActive
      ? translate(language, "suggestionsSnoozed", {
          time: formatSnoozeTime(suggestionPrefs.snoozedUntil, language),
        })
      : translate(language, "suggestionsSettingOn");

  const goalInputRef = useRef<HTMLInputElement>(null);
  const [goalMessage, setGoalMessage] = useState<"saved" | "invalid" | null>(
    null,
  );
  const [languageSaved, setLanguageSaved] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function handleGoalSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseGoalInput(goalInputRef.current?.value ?? "");
    if (!parsed.ok) {
      setGoalMessage("invalid");
      setResetDone(false);
      return;
    }
    commitLedgerState({ ...store, goalPaise: parsed.goalPaise });
    if (goalInputRef.current) {
      goalInputRef.current.value = goalInputValue(parsed.goalPaise);
    }
    setGoalMessage("saved");
    setResetDone(false);
  }

  function handleLanguageChange(nextLanguage: Language) {
    if (nextLanguage === language) return;
    commitLedgerState({ ...store, language: nextLanguage });
    setLanguageSaved(true);
    setResetDone(false);
  }

  function handleReset() {
    if (store.records.length === 0) return;
    if (!window.confirm(translate(language, "resetConfirm"))) return;
    resetLedgerState(language, store.goalPaise);
    if (goalInputRef.current) {
      goalInputRef.current.value = goalInputValue(store.goalPaise);
    }
    setGoalMessage(null);
    setResetDone(true);
  }

  return (
    <div className="page-shell relative flex min-h-dvh flex-col overflow-x-clip">
      <div className="paper-grain" aria-hidden="true" />
      <SiteHeader language={language} />

      <main className="relative z-[1] mx-auto w-full max-w-[760px] flex-1 px-4 pb-8 sm:px-6 lg:px-8">
        <section className="pt-2 sm:pt-4" aria-labelledby="rules-title">
          <p className="eyebrow flex items-center gap-2 text-ink-soft">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full border border-ink bg-marigold"
              aria-hidden="true"
            />
            {translate(language, "rulesKicker")}
          </p>
          <h1
            id="rules-title"
            className="mt-3 max-w-[620px] font-display text-[2.35rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[2.9rem]"
          >
            {translate(language, "rulesTitle")}
          </h1>
          <p className="mt-3 max-w-[560px] text-[15px] font-medium leading-relaxed text-ink-soft">
            {translate(language, "rulesSubline")}
          </p>
        </section>

        <div className="mt-6 grid gap-4">
          <section className="ink-card settings-card" aria-labelledby="settings-rules-title">
            <h2
              id="settings-rules-title"
              className="flex items-center gap-2 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] text-ink"
            >
              <span className="settings-icon" aria-hidden="true">
                <Check size={17} strokeWidth={2.8} />
              </span>
              {translate(language, "rulesToggle")}
            </h2>
            <p className="settings-intro mt-2">
              {translate(language, "rulesIntro")}
            </p>
            <ul className="settings-rules">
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
            <p className="settings-note">
              {translate(language, "rulesLanguageNote")}
            </p>
          </section>

          <section className="ink-card settings-card" aria-labelledby="goal-title">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="goal-title"
                  className="flex items-center gap-2 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] text-ink"
                >
                  <span className="settings-icon" aria-hidden="true">
                    <Target size={17} strokeWidth={2.4} />
                  </span>
                  {translate(language, "goalHeading")}
                </h2>
                <p className="settings-intro mt-2">
                  {translate(language, "goalBody")}
                </p>
              </div>
              <p className="goal-current shrink-0 font-display text-[1.6rem] font-semibold leading-none tracking-[-0.03em] text-ink">
                {formatINR(store.goalPaise)}
              </p>
            </div>

            <form className="goal-form mt-4" onSubmit={handleGoalSubmit} noValidate>
              <label htmlFor="goal-input" className="goal-label">
                {translate(language, "goalInputLabel")}
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
                <div className="goal-input-wrap min-w-0 flex-1">
                  <span className="goal-rupee" aria-hidden="true">
                    ₹
                  </span>
                  <input
                    key={store.goalPaise}
                    id="goal-input"
                    ref={goalInputRef}
                    className="field goal-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={16}
                    defaultValue={goalInputValue(store.goalPaise)}
                    onChange={() => {
                      if (goalMessage) setGoalMessage(null);
                    }}
                    aria-invalid={goalMessage === "invalid" ? true : undefined}
                    aria-describedby={
                      goalMessage ? "goal-message" : undefined
                    }
                  />
                </div>
                <button type="submit" className="btn btn-primary shrink-0">
                  <Check size={17} strokeWidth={2.6} aria-hidden="true" />
                  {translate(language, "goalSave")}
                </button>
              </div>

              {goalMessage === "invalid" ? (
                <p
                  id="goal-message"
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
                  <span>{translate(language, "goalInvalid")}</span>
                </p>
              ) : goalMessage === "saved" ? (
                <p id="goal-message" className="success-note" role="status">
                  <Check size={16} strokeWidth={2.6} aria-hidden="true" />
                  <span>{translate(language, "goalSaved")}</span>
                </p>
              ) : null}
            </form>
          </section>

          <section
            id="language"
            className="ink-card settings-card scroll-mt-24"
            aria-labelledby="language-title"
          >
            <h2
              id="language-title"
              className="flex items-center gap-2 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] text-ink"
            >
              <span className="settings-icon" aria-hidden="true">
                <Languages size={17} strokeWidth={2.4} />
              </span>
              {translate(language, "settingsLanguageHeading")}
            </h2>
            <p className="settings-intro mt-2">
              {translate(language, "settingsLanguageBody")}
            </p>

            <fieldset className="lang-options mt-4">
              <legend className="sr-only">
                {translate(language, "settingsLanguageHeading")}
              </legend>
              {LANGUAGE_OPTIONS.map((option) => (
                <label key={option.code} className="lang-option">
                  <span className="flex min-w-0 flex-col">
                    <span className="lang-option-native" lang={option.code}>
                      {option.nativeName}
                    </span>
                    <span className="lang-option-english">
                      {option.englishName}
                    </span>
                  </span>
                  <input
                    type="radio"
                    name="language"
                    value={option.code}
                    className="lang-radio"
                    checked={language === option.code}
                    onChange={() => handleLanguageChange(option.code)}
                    aria-label={`${option.nativeName} (${option.englishName})`}
                  />
                </label>
              ))}
            </fieldset>

            {languageSaved ? (
              <p className="success-note" role="status">
                <Check size={16} strokeWidth={2.6} aria-hidden="true" />
                <span>{translate(language, "languageSaved")}</span>
              </p>
            ) : null}
          </section>

          <section className="ink-card settings-card" aria-labelledby="voice-title">
            <h2
              id="voice-title"
              className="flex items-center gap-2 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] text-ink"
            >
              <span className="settings-icon" aria-hidden="true">
                <Volume2 size={17} strokeWidth={2.4} />
              </span>
              {translate(language, "settingsVoiceHeading")}
            </h2>
            <p className="settings-intro mt-2">
              {translate(language, "settingsVoiceBody")}
            </p>
            <p className="settings-note">{translate(language, "footerDisclaimer")}</p>
          </section>

          <section className="ink-card settings-card" aria-labelledby="suggestions-title">
            <h2
              id="suggestions-title"
              className="flex items-center gap-2 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] text-ink"
            >
              <span className="settings-icon" aria-hidden="true">
                <Lightbulb size={17} strokeWidth={2.4} />
              </span>
              {translate(language, "suggestionsSettingHeading")}
            </h2>
            <p className="settings-intro mt-2">
              {translate(language, "suggestionsSettingBody")}
            </p>
            <p
              className="settings-note mt-2"
              role="status"
              aria-live="polite"
            >
              {suggestionsStatus}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {!suggestionPrefs.enabled ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setSuggestionsEnabled(true)}
                >
                  <Lightbulb size={16} strokeWidth={2.4} aria-hidden="true" />
                  {translate(language, "suggestionsTurnOn")}
                </button>
              ) : snoozedActive ? (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => showSuggestionsNow()}
                  >
                    {translate(language, "suggestionsShowNow")}
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setSuggestionsEnabled(false)}
                  >
                    {translate(language, "suggestionsTurnOff")}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => snoozeSuggestions()}
                  >
                    {translate(language, "suggestionsSnooze")}
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setSuggestionsEnabled(false)}
                  >
                    {translate(language, "suggestionsTurnOff")}
                  </button>
                </>
              )}
            </div>
          </section>

          <section className="ink-card settings-card" aria-labelledby="reset-title">
            <h2
              id="reset-title"
              className="flex items-center gap-2 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] text-ink"
            >
              <span className="settings-icon settings-icon-rose" aria-hidden="true">
                <RotateCcw size={17} strokeWidth={2.4} />
              </span>
              {translate(language, "settingsResetHeading")}
            </h2>
            <p className="settings-intro mt-2">
              {translate(language, "settingsResetBody")}
            </p>
            <button
              type="button"
              className="btn mt-4 w-full sm:w-fit"
              onClick={handleReset}
              disabled={store.records.length === 0}
            >
              <RotateCcw size={17} strokeWidth={2.4} aria-hidden="true" />
              {translate(language, "resetJar")}
            </button>
            {resetDone ? (
              <p className="success-note" role="status">
                <Info size={16} strokeWidth={2.4} aria-hidden="true" />
                <span>{translate(language, "resetDone")}</span>
              </p>
            ) : null}
          </section>
        </div>
      </main>

      <SiteFooter language={language} />
      <AppNav language={language} />
    </div>
  );
}
