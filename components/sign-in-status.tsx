"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { PasskeyForm } from "@/components/passkey-form";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type SignInStatusProps = { locale: Locale; dictionary: Dictionary };

/** Why the last session ended, or the passkey popup when only that is missing. */
export function SignInStatus({ locale, dictionary }: SignInStatusProps) {
  const params = useSearchParams();
  const { session, passkey } = dictionary;
  const ended = params.get("ended");
  const message =
    ended === "timeout"
      ? session.timedOut
      : ended === "locked"
        ? session.locked
        : null;

  // The colours of a dashboard end with its session.
  useEffect(() => {
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.mode;
  }, []);

  return (
    <>
      {message && (
        <p
          role="alert"
          className="mb-6 rounded-lg bg-rejected-soft px-4 py-3 font-medium text-rejected"
        >
          {message}
        </p>
      )}
      {params.get("step") === "passkey" && (
        <PasskeyForm locale={locale} labels={passkey} />
      )}
    </>
  );
}
