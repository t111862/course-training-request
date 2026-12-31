"use client";

import { useSyncExternalStore } from "react";
import { modeKey } from "@/components/dashboard-theme";
import type { Role } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";

const modes = ["light", "dark", "auto"] as const;

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const readMode = () => document.documentElement.dataset.mode ?? "light";

function saveMode(role: Role, mode: (typeof modes)[number]) {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem(modeKey(role), mode);
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

type ModeSwitchProps = { role: Role; labels: Dictionary["mode"] };

/** Light, Dark or Auto, which follows the device. Saved for this dashboard only. */
export function ModeSwitch({ role, labels }: ModeSwitchProps) {
  const current = useSyncExternalStore(subscribe, readMode, () => null);

  return (
    <div
      role="group"
      aria-label={labels.label}
      className="flex rounded-lg border border-line p-0.5"
    >
      {modes.map((mode) => (
        <button
          key={mode}
          type="button"
          aria-pressed={current === mode}
          onClick={() => saveMode(role, mode)}
          className="min-h-9 cursor-pointer rounded-md px-2.5 max-sm:px-1.5 text-sm text-muted hover:text-ink aria-pressed:bg-brand-soft aria-pressed:font-medium aria-pressed:text-brand"
        >
          {labels[mode]}
        </button>
      ))}
    </div>
  );
}
