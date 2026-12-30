"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AddMenu } from "@/components/add-menu";
import type { Role } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type SiteNavProps = {
  locale: Locale;
  labels: Dictionary["nav"];
  addLabels: Dictionary["add"];
  /** Unknown while the page loads. The links for everyone show at once. */
  role?: Role;
};

/** Links to the pages of the user's role, and the Add menu. On small screens they get rows of their own. */
export function SiteNav({ locale, labels, addLabels, role }: SiteNavProps) {
  const pathname = usePathname();
  const isEditor = role === "supervisor" || role === "manager";
  const pages = [
    { href: `/${locale}`, label: labels.requested },
    { href: `/${locale}/available`, label: labels.available },
    ...(isEditor
      ? [{ href: `/${locale}/approvals`, label: labels.approvals }]
      : []),
    ...(role === "manager"
      ? [
          { href: `/${locale}/departments`, label: labels.departments },
          { href: `/${locale}/settings`, label: labels.settings },
        ]
      : []),
  ];

  return (
    <nav
      aria-label={labels.label}
      className="flex gap-1 max-lg:order-last max-sm:flex-wrap max-sm:gap-x-0 max-lg:w-full lg:me-auto"
    >
      {pages.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="inline-flex min-h-11 max-sm:min-h-9 items-center justify-center rounded-lg px-3 font-medium text-muted max-sm:px-1 max-sm:text-sm hover:text-ink aria-[current]:bg-brand-soft aria-[current]:text-brand max-lg:flex-1"
        >
          {label}
        </Link>
      ))}
      {isEditor && <AddMenu labels={addLabels} role={role} />}
    </nav>
  );
}
