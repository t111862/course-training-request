import { io } from "next/cache";
import type { Dictionary } from "@/dictionaries/en";
import { fillText } from "@/lib/fill-text";
import { formatMoment } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { getMaintenanceEnd } from "@/lib/session";

type MaintenanceBannerProps = { locale: Locale; dictionary: Dictionary };

/** Only shows while the system is under maintenance. */
export async function MaintenanceBanner({
  locale,
  dictionary,
}: MaintenanceBannerProps) {
  await io();
  const until = await getMaintenanceEnd().catch((error) => {
    console.error(error);
    return null;
  });
  if (!until) return null;
  return (
    <p
      role="status"
      className="mb-6 rounded-lg bg-pending-soft px-4 py-3 font-medium text-pending"
    >
      {fillText(dictionary.maintenanceBanner, {
        until: formatMoment(until, locale, true),
      })}
    </p>
  );
}
