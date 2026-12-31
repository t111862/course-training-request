import { controlStyles, FormField } from "@/components/form-field";
import { maxNoteLength } from "@/data/requests";

type NoteFieldProps = {
  name?: string;
  label: string;
  /** Shown after the label. Without it the field is mandatory. */
  optional?: string;
  hint?: string;
  error?: string;
};

export function NoteField({
  name = "note",
  label,
  optional,
  hint,
  error,
}: NoteFieldProps) {
  const id = `field-${name}`;
  return (
    <FormField
      id={id}
      label={optional ? `${label} (${optional})` : label}
      hint={hint}
      error={error}
    >
      <textarea
        id={id}
        name={name}
        rows={2}
        dir="auto"
        maxLength={maxNoteLength}
        aria-required={!optional}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={`${controlStyles} py-2`}
      />
    </FormField>
  );
}
