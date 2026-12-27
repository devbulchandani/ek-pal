import type { ReactNode } from "react";
import Link from "next/link";
import { translate } from "@/lib/i18n";
import type { Language } from "@/lib/types";

interface SiteFooterProps {
  language: Language;
  /** Optional footer action, e.g. the home screen's "Reset jar" button. */
  action?: ReactNode;
}

export function SiteFooter({ language, action }: SiteFooterProps) {
  return (
    <footer className="relative z-[1] mx-auto w-full max-w-[1160px] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-t-2 border-dashed border-ink/25 pt-5 text-[12px] font-medium leading-relaxed text-ink-soft sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="max-w-[620px]">
          <p>{translate(language, "footerDisclaimer")}</p>
          <p className="mt-1.5 font-bold text-ink-soft/90">
            {translate(language, "footerCredit")}
          </p>
          <p className="mt-1.5">
            <Link href="/lab" className="footer-link">
              Voice Lab — beta TTS tests
            </Link>
          </p>
        </div>
        {action}
      </div>
    </footer>
  );
}
