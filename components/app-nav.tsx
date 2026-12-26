"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChartColumn, Home } from "lucide-react";
import { translate, type TranslationKey } from "@/lib/i18n";
import type { Language } from "@/lib/types";

interface AppNavProps {
  language: Language;
}

const NAV_ITEMS: readonly {
  href: string;
  key: TranslationKey;
  icon: typeof Home;
  match: (pathname: string) => boolean;
}[] = [
  {
    href: "/",
    key: "navPause",
    icon: Home,
    match: (pathname) => pathname === "/",
  },
  {
    href: "/insights",
    key: "navInsights",
    icon: ChartColumn,
    match: (pathname) => pathname.startsWith("/insights"),
  },
  {
    href: "/rules",
    key: "navRules",
    icon: BookOpen,
    match: (pathname) => pathname.startsWith("/rules"),
  },
];

/** Thumb-friendly fixed bottom navigation shared by the three app screens. */
export function AppNav({ language }: AppNavProps) {
  const pathname = usePathname() || "/";

  return (
    <nav className="app-nav" aria-label={translate(language, "navAria")}>
      <div className="app-nav-inner">
        {NAV_ITEMS.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="app-nav-link"
              aria-current={active ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={2.4} aria-hidden="true" />
              <span>{translate(language, item.key)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
