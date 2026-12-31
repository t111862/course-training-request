import { io } from "next/cache";
import { SessionGuard } from "@/components/session-guard";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import { getSecondsLeft } from "@/lib/session";

type SessionWatchProps = { locale: Locale; dictionary: Dictionary };

/** Tells the page how long the session still runs. */
export async function SessionWatch({ locale, dictionary }: SessionWatchProps) {
  await io();
  const secondsLeft = await getSecondsLeft().catch((error) => {
    console.error(error);
    return null;
  });
  if (secondsLeft === null) return null;
  return (
    <SessionGuard
      secondsLeft={secondsLeft}
      locale={locale}
      labels={dictionary.session}
      logOutLabel={dictionary.userBar.logOut}
    />
  );
}
