"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AddMenu } from "@/components/add-menu";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type SiteNavProps = { locale: Locale; labels: Dictionary["nav"]; addLabels: Dictionary["add"] };

/** Links to the pages, and the Add menu. On phones they get a row of their own. */
export function SiteNav({ locale, labels, addLabels }: SiteNavProps) {
  const pathname = usePathname();
  const pages = [
    { href: `/${locale}`, label: labels.requested },
    { href: `/${locale}/available`, label: labels.available },
    { href: `/${locale}/profile`, label: labels.profile },
  ];

  return (
    <nav
      aria-label={labels.label}
      className="flex gap-1 max-md:order-last max-md:w-full md:me-auto"
    >
      {pages.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 font-medium text-muted max-sm:px-1.5 max-sm:text-sm hover:text-ink aria-[current]:bg-brand-soft aria-[current]:text-brand max-md:flex-1"
        >
          {label}
        </Link>
      ))}
      <AddMenu labels={addLabels} />
    </nav>
  );
}
