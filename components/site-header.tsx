"use client";

import Link from "next/link";
import { Languages, ShieldCheck } from "lucide-react";
import { EkPalLogo } from "@/components/ek-pal-logo";
import { languageNativeName, translate } from "@/lib/i18n";
import type { Language } from "@/lib/types";

interface SiteHeaderProps {
  language: Language;
  /** True while a capture/timer is in flight on the home screen. */
  languageDisabled?: boolean;
}

/**
 * Shared header: brand links home and the language pill opens the language
 * section of the Rules & settings page (which has the four-language picker).
 */
export function SiteHeader({
  language,
  languageDisabled = false,
}: SiteHeaderProps) {
  const languageLabel = (
    <>
      <Languages size={16} strokeWidth={2.4} aria-hidden="true" />
      <span>{languageNativeName(language)}</span>
    </>
  );

  return (
    <header className="relative z-10 mx-auto flex w-full max-w-[1160px] items-center justify-between gap-3 px-4 pb-3 pt-5 sm:px-6 lg:px-8 lg:pt-7">
      <Link
        href="/"
        className="brand-link"
        aria-label={`Ek Pal — ${translate(language, "navPause")}`}
      >
        <EkPalLogo />
      </Link>
      <div className="flex items-center gap-2.5">
        <span className="header-note hidden lg:inline-flex">
          <ShieldCheck size={13} strokeWidth={2.3} aria-hidden="true" />
          {translate(language, "headerNote")}
        </span>
        {languageDisabled ? (
          <button
            type="button"
            className="lang-toggle"
            disabled
            aria-label={translate(language, "langChangeAria")}
          >
            {languageLabel}
          </button>
        ) : (
          <Link
            href="/rules#language"
            className="lang-toggle"
            aria-label={translate(language, "langChangeAria")}
          >
            {languageLabel}
          </Link>
        )}
      </div>
    </header>
  );
}
