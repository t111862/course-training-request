"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useAddPopups } from "@/components/add-popups";
import type { CourseEditorRole } from "@/components/course-form";
import type { Dictionary } from "@/dictionaries/en";

type AddMenuProps = { labels: Dictionary["add"]; role: CourseEditorRole };

/** The Add button and its dropdown. Supervisors can only add courses. */
export function AddMenu({ labels, role }: AddMenuProps) {
  const { openCourse, openEmployee, openDepartment } = useAddPopups();
  const [isOpen, setIsOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!isOpen) return;
    function closeOutside(event: Event) {
      if (!container.current?.contains(event.target as Node)) setIsOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [isOpen]);

  function choose(openPopup: () => void) {
    // The focus comes back to this button when the popup closes.
    trigger.current?.focus();
    setIsOpen(false);
    openPopup();
  }

  const choices = [
    { label: labels.course, open: () => openCourse(role) },
    ...(role === "manager"
      ? [
          { label: labels.department, open: () => openDepartment() },
          { label: labels.employee, open: openEmployee },
        ]
      : []),
  ];

  return (
    <div
      ref={container}
      className="relative max-lg:flex-1"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isOpen) return;
        setIsOpen(false);
        trigger.current?.focus();
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex min-h-11 max-sm:min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 font-medium text-muted max-sm:px-1 max-sm:text-sm hover:text-ink aria-expanded:bg-brand-soft aria-expanded:text-brand"
      >
        {labels.menu}
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className={`size-3 fill-none stroke-current stroke-2 ${isOpen ? "rotate-180" : ""}`}
        >
          <path d="M2 4l4 4 4-4" />
        </svg>
      </button>
      {isOpen && (
        <ul
          id={listId}
          className="absolute end-0 top-full z-10 mt-1 w-max min-w-full rounded-lg border border-line bg-surface p-1 shadow-lg lg:start-0 lg:end-auto"
        >
          {choices.map(({ label, open }) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => choose(open)}
                className="min-h-11 w-full cursor-pointer rounded-md px-4 text-start font-medium hover:bg-brand-soft hover:text-brand"
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
