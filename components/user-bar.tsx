import { io } from "next/cache";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { LogOutButton } from "@/components/log-out-button";
import type { Profile, Role } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { logOutButton, userBarButton } from "@/lib/button-styles";
import { formatMoment, formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { countUnread } from "@/lib/notifications-db";
import { getProfile } from "@/lib/profiles-db";

type UserBarProps = { locale: Locale; role: Role; dictionary: Dictionary };

/** The signed-in user's details, with Notifications, Edit profile and Log out. */
export async function UserBar({ locale, role, dictionary }: UserBarProps) {
  await io();

  const { notifications, userBar: labels } = dictionary;
  let profile: Profile | null = null;
  let unread = 0;
  try {
    [profile, unread] = await Promise.all([getProfile(), countUnread()]);
  } catch (error) {
    // Log out still works without the details.
    console.error(error);
  }

  const details = profile
    ? [
        { label: labels.department, value: profile.department[locale] },
        {
          label: labels.lastLogin,
          value: profile.lastLoginAt
            ? formatMoment(profile.lastLoginAt, locale, true)
            : labels.firstLogin,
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
        <p className="line-clamp-2 min-w-0 font-semibold wrap-anywhere max-sm:text-sm max-sm:leading-tight">
          <bdi>{profile?.displayName[locale]}</bdi>
        </p>
      </div>
      <dl className="flex flex-wrap gap-x-4 text-xs max-sm:leading-tight max-xl:order-last max-xl:w-full sm:gap-x-6 sm:text-sm">
        {details.map(({ label, value }) => (
          <div key={label} className="flex min-w-0 gap-1">
            <dt className="shrink-0 text-white/80">{label}</dt>
            <dd className="font-medium wrap-anywhere">
              <bdi>{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex shrink-0 gap-2 max-sm:gap-1.5 xl:ms-auto">
        <Link
          href={`/${locale}/${role}/notifications`}
          aria-label={`${notifications.open}: ${formatNumber(unread, locale)}`}
          className={`${userBarButton} gap-1.5`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-5 fill-none stroke-current stroke-[1.6]"
          >
            <path d="M5 8a5 5 0 0 1 10 0c0 4 1.5 5.5 1.5 5.5h-13S5 12 5 8M8.5 16.5a1.6 1.6 0 0 0 3 0" />
          </svg>
          {unread > 0 && (
            <span className="rounded-full bg-white px-1.5 text-xs font-semibold text-[#14263a] tabular-nums">
              {formatNumber(unread, locale)}
            </span>
          )}
        </Link>
        <Link
          href={`/${locale}/${role}/profile`}
          aria-label={labels.edit}
          className={userBarButton}
        >
          <span className="max-sm:hidden">{labels.edit}</span>
          {/* On phones the space is for the name. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-5 fill-none stroke-current stroke-[1.6] sm:hidden"
          >
            <path d="M12.5 4.5l3 3L7 16l-3.5.5L4 13z" />
          </svg>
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
  "mx-auto flex min-h-20 max-w-7xl flex-wrap content-center items-center gap-x-4 gap-y-1 px-4 py-1.5 max-sm:gap-x-2 max-sm:gap-y-0.5 sm:px-6 xl:min-h-14";

/** Keeps the bar's space while the details load, so the page does not jump. */
export function UserBarPlaceholder() {
  return <div className={userBarLayout} />;
}
