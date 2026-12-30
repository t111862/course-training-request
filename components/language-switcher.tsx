"use client";

import { usePathname } from "next/navigation";
import type { Dictionary } from "@/dictionaries/en";
import { localeCookie, locales, type Locale } from "@/lib/i18n";

type LanguageSwitcherProps = {
  locale: Locale;
  labels: Dictionary["language"];
};

function saveLocale(locale: Locale) {
  document.cookie = `${localeCookie}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguageSwitcher({ locale, labels }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const rest = pathname.split("/").slice(2).join("/");

  // Plain links: changing language reloads the page so `lang` and `dir` change with it.
  return (
    <nav aria-label={labels.label} className="flex gap-1">
      {locales.map((option) => (
        <a
          key={option}
          href={rest ? `/${option}/${rest}` : `/${option}`}
          lang={option}
          aria-current={option === locale ? "true" : undefined}
          onClick={() => saveLocale(option)}
          className="inline-flex min-h-11 max-sm:min-h-9 items-center rounded-lg px-3 text-sm text-muted hover:text-ink aria-[current]:bg-brand-soft aria-[current]:font-medium aria-[current]:text-brand"
        >
          {labels[option]}
        </a>
      ))}
    </nav>
  );
}
