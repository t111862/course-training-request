"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { pagePath, pagesOf } from "@/data/navigation";
import type { Role } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type SiteNavProps = {
  locale: Locale;
  role: Role;
  labels: Dictionary["nav"];
};

/** The pages of the dashboard. On small screens the row can be moved sideways. */
export function SiteNav({ locale, role, labels }: SiteNavProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label={labels.label}
      className="flex min-w-0 gap-1 max-xl:order-last max-xl:w-full max-xl:overflow-x-auto"
    >
      {pagesOf[role].map((page) => {
        const href = pagePath(locale, role, page);
        return (
          <Link
            key={page}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 font-medium whitespace-nowrap text-muted -outline-offset-2 hover:text-ink aria-[current]:bg-brand-soft aria-[current]:text-brand"
          >
            {labels[page]}
          </Link>
        );
      })}
    </nav>
  );
}
