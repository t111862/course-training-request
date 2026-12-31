export const primaryButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-fill px-5 font-medium text-white hover:bg-fill-strong";

export const secondaryButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-control bg-surface px-5 font-medium hover:border-brand";

export const dangerButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-rejected bg-surface px-5 font-medium text-rejected hover:bg-rejected-soft";

const barButton =
  "inline-flex min-h-11 max-sm:min-h-9 cursor-pointer items-center justify-center rounded-lg border px-3 max-sm:px-2 text-sm font-medium text-white focus-visible:outline-white";

/** On the dark bar at the top of the page. */
export const userBarButton = `${barButton} border-white/50 hover:bg-fill-strong`;

/** Log out, in a calm red on the same bar. */
export const logOutButton = `${barButton} border-leave bg-leave hover:border-leave-strong hover:bg-leave-strong`;
