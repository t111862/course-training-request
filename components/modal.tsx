"use client";

import { useEffect, useId, type ReactNode, type RefObject } from "react";

type ModalProps = {
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  intro: string;
  closeLabel?: string;
  /** Without it, the popup stays until one of its own buttons is chosen. */
  onClose?: () => void;
  children: ReactNode;
};

/** A popup window. The browser keeps the focus inside, and Escape closes it. */
export function Modal({
  ref,
  title,
  intro,
  closeLabel,
  onClose,
  children,
}: ModalProps) {
  const id = useId();

  useEffect(() => {
    ref.current?.showModal();
  }, [ref]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onClose}
      onCancel={(event) => {
        if (!onClose) event.preventDefault();
      }}
      onKeyDown={(event) => {
        // Some browsers close on the second Escape without asking.
        if (!onClose && event.key === "Escape") event.preventDefault();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl bg-surface p-4 text-ink backdrop:bg-black/60 sm:p-6"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id={id} className="text-xl font-semibold">
            {title}
          </h2>
          <p className="mt-1 text-muted">{intro}</p>
        </div>
        {onClose && (<button
          type="button"
          aria-label={closeLabel}
          onClick={() => ref.current?.close()}
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-brand-soft hover:text-ink"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-5 stroke-current stroke-2"
          >
            <path d="M4 4l12 12M16 4L4 16" />
          </svg>
        </button>)}
      </div>
      {children}
    </dialog>
  );
}
