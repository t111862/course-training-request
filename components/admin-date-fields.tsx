import { TextField } from "@/components/text-field";
import type { Dictionary } from "@/dictionaries/en";
import type { DateErrors } from "@/lib/validate-admin";

type AdminDateFieldsProps = {
  labels: Dictionary["people"]["dates"];
  optional: string;
  errors: DateErrors;
  from?: string | null;
  until?: string | null;
};

/** When an admin may sign in. Empty means forever. */
export function AdminDateFields({
  labels,
  optional,
  errors,
  from,
  until,
}: AdminDateFieldsProps) {
  return (
    <fieldset className="grid gap-4 rounded-lg border border-line p-4 sm:grid-cols-2">
      <legend className="px-1 font-medium">{labels.title}</legend>
      <p className="text-sm text-muted sm:col-span-2">{labels.hint}</p>
      <TextField
        name="adminFrom"
        type="date"
        defaultValue={from ?? undefined}
        label={labels.from}
        optional={optional}
        error={errors.adminFrom && labels.errors.from}
      />
      <TextField
        name="adminUntil"
        type="date"
        defaultValue={until ?? undefined}
        label={labels.until}
        optional={optional}
        error={errors.adminUntil && labels.errors.until}
      />
    </fieldset>
  );
}
