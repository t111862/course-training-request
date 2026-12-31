"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Modal } from "@/components/modal";

const CloseContext = createContext<() => void>(() => {});

/** Closes the popup that the form is in. */
export const useClosePopup = () => useContext(CloseContext);

type PopupProps = {
  label: ReactNode;
  /** Tells screen readers what the button is about. */
  ariaLabel?: string;
  className: string;
  title: string;
  intro: string;
  closeLabel: string;
  children: ReactNode;
};

/** A button and the popup it opens. The form starts fresh every time. */
export function Popup({
  label,
  ariaLabel,
  className,
  title,
  intro,
  closeLabel,
  children,
}: PopupProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={() => setIsOpen(true)}
        className={className}
      >
        {label}
      </button>
      {isOpen && (
        <Modal
          ref={dialog}
          title={title}
          intro={intro}
          closeLabel={closeLabel}
          onClose={() => setIsOpen(false)}
        >
          <CloseContext value={() => dialog.current?.close()}>
            {children}
          </CloseContext>
        </Modal>
      )}
    </>
  );
}
