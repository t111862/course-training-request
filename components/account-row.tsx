import type { ReactNode } from "react";
import { Avatar } from "@/components/avatar";
import type { Account } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { fillText } from "@/lib/fill-text";
import { formatDate, formatMoment } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type AccountRowProps = {
  account: Account;
  locale: Locale;
  dictionary: Dictionary;
  /** The buttons. */
  children: ReactNode;
};

/** One account on the People page. */
export function AccountRow({
  account,
  locale,
  dictionary,
  children,
}: AccountRowProps) {
  const { people, roles } = dictionary;
  const name = account.name[locale];
  const { adminFrom, adminUntil, suspension } = account;

  return (
    <li className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      <div className="flex min-w-0 items-start gap-3">
        <Avatar name={name} photo={account.photo} locale={locale} />
        <div className="min-w-0">
          <h2 className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold wrap-anywhere">
            <bdi>{name}</bdi>
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-sm font-medium text-brand">
              {roles[account.role]}
            </span>
            {account.isMe && (
              <span className="text-sm font-normal text-muted">
                {people.you}
              </span>
            )}
          </h2>
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted wrap-anywhere">
            <span>{account.department[locale]}</span>
            {account.email && <bdi dir="ltr">{account.email}</bdi>}
            <span>
              {fillText(people.since, {
                date: formatMoment(account.createdAt, locale),
              })}
            </span>
          </p>
          {suspension && (
            <p className="mt-1 text-sm font-medium text-rejected">
              {fillText(people.suspendedUntil, {
                until: formatMoment(suspension.until, locale, true),
              })}
            </p>
          )}
          {adminFrom && adminUntil && (
            <p className="mt-1 text-sm font-medium text-pending">
              {fillText(people.adminDates, {
                from: formatDate(adminFrom, locale),
                until: formatDate(adminUntil, locale),
              })}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-3 empty:hidden">{children}</div>
    </li>
  );
}
