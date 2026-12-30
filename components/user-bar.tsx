import { io } from "next/cache";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { LogOutButton } from "@/components/log-out-button";
import type { Profile } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { logOutButton, userBarButton } from "@/lib/button-styles";
import { formatMoment } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { getLastSignIn, getProfile } from "@/lib/profiles-db";

type UserBarProps = {
  locale: Locale;
  labels: Dictionary["userBar"];
};

/** The signed-in user's details, with Edit profile and Log out. */
export async function UserBar({ locale, labels }: UserBarProps) {
  await io();

  let profile: Profile | null = null;
  let lastSignIn: string | null = null;
  try {
    [profile, lastSignIn] = await Promise.all([getProfile(), getLastSignIn()]);
  } catch (error) {
    // Log out still works without the details.
    console.error(error);
  }

  const details = profile
    ? [
        { label: labels.department, value: profile.department[locale] },
        {
          label: labels.lastLogin,
          value: lastSignIn && formatMoment(lastSignIn, locale, true),
        },
        {
          label: labels.userSince,
          value: formatMoment(profile.createdAt, locale),
        },
      ]
    : [];

  return (
    <section aria-label={labels.label} className={userBarLayout}>
      <div className="flex min-w-0 flex-1 items-center gap-2 xl:max-w-xs xl:flex-none">
        {profile && (
          <Avatar
            name={profile.displayName[locale]}
            photo={profile.photo}
            locale={locale}
          />
        )}
        <p className="min-w-0 truncate font-semibold">
          <bdi>{profile?.displayName[locale]}</bdi>
        </p>
      </div>
      <dl className="flex flex-wrap gap-x-4 text-xs max-sm:leading-tight max-xl:order-last max-xl:w-full sm:gap-x-6 sm:text-sm">
        {details.map(({ label, value }) => (
          <div key={label} className="flex min-w-0 gap-1">
            <dt className="shrink-0 text-brand-soft">{label}</dt>
            <dd className="font-medium wrap-anywhere">
              <bdi>{value ?? "–"}</bdi>
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex shrink-0 gap-2 xl:ms-auto">
        <Link href={`/${locale}/profile`} className={userBarButton}>
          {labels.edit}
        </Link>
        <LogOutButton
          locale={locale}
          labels={labels}
          className={logOutButton}
        />
      </div>
    </section>
  );
}

const userBarLayout =
  "mx-auto flex min-h-20 max-w-6xl flex-wrap content-center items-center gap-x-4 gap-y-1 px-4 py-1.5 max-sm:gap-y-0.5 sm:px-6 xl:min-h-14";

/** Keeps the bar's space while the details load, so the page does not jump. */
export function UserBarPlaceholder() {
  return <div className={userBarLayout} />;
}
