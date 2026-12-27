"use client";

import { useSyncExternalStore } from "react";
import { RequestBrowser } from "@/components/request-browser";
import { SavedNotice } from "@/components/saved-notice";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import { getServerSnapshot, getSnapshot, subscribe } from "@/lib/request-store";

type RequestBoardProps = { locale: Locale; dictionary: Dictionary };

/** Connects the list to the saved requests. */
export function RequestBoard({ locale, dictionary }: RequestBoardProps) {
  const { requests, justAdded } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <>
      {justAdded && (
        <SavedNotice
          message={dictionary.home.saved}
          course={justAdded.course[locale]}
          id={justAdded.id}
        />
      )}
      {/* The key clears old filters, so a new request is never hidden by them. */}
      <RequestBrowser
        key={requests[0].id}
        requests={requests}
        locale={locale}
        dictionary={dictionary}
      />
    </>
  );
}
