import type { ReactNode } from "react";

export const controlStyles =
  "min-h-11 w-full rounded-lg border border-control bg-surface px-3 text-base aria-invalid:border-rejected";

type FormFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

/** Label, hint and error around one form control. */
export function FormField({ id, label, hint, error, children }: FormFieldProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p
          id={`${id}-note`}
          className={`mt-1 text-sm ${error ? "text-rejected" : "text-muted"}`}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
