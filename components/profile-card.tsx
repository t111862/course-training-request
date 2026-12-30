import type { Profile } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";

type ProfileCardProps = {
  profile: Profile;
  labels: Dictionary["account"];
  roles: Dictionary["roles"];
};

/** What the user cannot change: the email and the role. */
export function ProfileCard({
  profile,
  labels,
  roles,
}: ProfileCardProps) {
  const items = [
    { label: labels.email, value: profile.email },
    { label: labels.role, value: roles[profile.role] },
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
