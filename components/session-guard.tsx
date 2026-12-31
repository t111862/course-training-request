"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  loadSecondsLeft,
  resumeSession,
  signOut,
} from "@/app/account-actions";
import { FormAlert } from "@/components/form-alert";
import { Modal } from "@/components/modal";
import type { Dictionary } from "@/dictionaries/en";
import { primaryButton, secondaryButton } from "@/lib/button-styles";
import { fillText } from "@/lib/fill-text";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { openPage } from "@/lib/open-page";

/** The warning shows for the last minute. */
const warningSeconds = 60;

type SessionGuardProps = {
  secondsLeft: number;
  locale: Locale;
  labels: Dictionary["session"];
  logOutLabel: string;
};

/**
 * Warns before the 1-hour session ends. Without an answer the user is signed out.
 * The database ends the session at the same moment, also when this page is closed.
 */
export function SessionGuard({
  secondsLeft,
  locale,
  labels,
  logOutLabel,
}: SessionGuardProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const endsAt = useRef(0);
  const isBusy = useRef(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [isResuming, startResuming] = useTransition();

  useEffect(() => {
    endsAt.current = Date.now() + secondsLeft * 1000;

    async function check() {
      if (isBusy.current) return;
      const left = Math.ceil((endsAt.current - Date.now()) / 1000);
      if (left > warningSeconds) return setRemaining(null);

      isBusy.current = true;
      // Another tab may have resumed the session, so the server is asked first.
      const isFirst = left > warningSeconds - 2 || left <= 0;
      const saved = isFirst ? await loadSecondsLeft().catch(() => null) : null;
      isBusy.current = false;
      if (saved !== null && saved > left + 2) {
        endsAt.current = Date.now() + saved * 1000;
        if (saved > warningSeconds) return setRemaining(null);
      } else if (left <= 0) {
        isBusy.current = true;
        await signOut(true).catch(() => undefined);
        openPage(`/${locale}/sign-in?ended=timeout`);
        return;
      }
      setRemaining(Math.max(left, 0));
    }

    const timer = setInterval(check, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, locale]);

  function resume() {
    if (isResuming) return;
    setHasFailed(false);
    startResuming(async () => {
      isBusy.current = true;
      const seconds = await resumeSession().catch(() => null);
      isBusy.current = false;
      if (seconds === null) return setHasFailed(true);
      if (seconds === 0) return openPage(`/${locale}/sign-in?ended=timeout`);
      endsAt.current = Date.now() + seconds * 1000;
      setRemaining(null);
    });
  }

  async function logOut() {
    isBusy.current = true;
    await signOut().catch(() => undefined);
    openPage(`/${locale}/sign-in`);
  }

  if (remaining === null) return null;
  return (
    <Modal ref={dialog} title={labels.title} intro={labels.intro}>
      <div className="grid gap-5">
        <p role="timer" className="text-lg font-semibold text-rejected">
          {fillText(labels.countdown, {
            seconds: formatNumber(remaining, locale),
          })}
        </p>
        {hasFailed && <FormAlert message={labels.failed} />}
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            autoFocus
            aria-disabled={isResuming}
            onClick={resume}
            className={primaryButton}
          >
            {isResuming ? labels.resuming : labels.resume}
          </button>
          <button type="button" onClick={logOut} className={secondaryButton}>
            {logOutLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
