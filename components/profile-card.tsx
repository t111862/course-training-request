import type { Profile } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type ProfileCardProps = {
  profile: Profile;
  locale: Locale;
  labels: Dictionary["account"];
  roles: Dictionary["roles"];
};

export function ProfileCard({
  profile,
  locale,
  labels,
  roles,
}: ProfileCardProps) {
  const items = [
    { label: labels.name, value: profile.displayName[locale] },
    { label: labels.email, value: profile.email },
    { label: labels.role, value: roles[profile.role] },
    { label: labels.department, value: profile.department[locale] },
    { label: labels.extension, value: profile.extension },
  ];

  return (
    <dl className="divide-y divide-line rounded-xl border border-line bg-surface">
      {items.map(({ label, value }) => (
        <div
          key={label}
          className="grid gap-x-4 px-4 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:px-6"
        >
          <dt className="text-muted">{label}</dt>
          <dd className="font-medium wrap-anywhere">
            <bdi>{value}</bdi>
          </dd>
        </div>
      ))}
    </dl>
  );
}
