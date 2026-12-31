import type { ComponentProps } from "react";
import { controlStyles, FormField } from "@/components/form-field";

type TextFieldProps = ComponentProps<"input"> & {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  /** Shown after the label. Without it the field is mandatory. */
  optional?: string;
};

export function TextField({
  label,
  hint,
  error,
  optional,
  ...input
}: TextFieldProps) {
  const id = input.id ?? `field-${input.name}`;

  return (
    <FormField id={id} label={optional ? `${label} (${optional})` : label} hint={hint} error={error}>
      <input
        {...input}
        id={id}
        aria-required={!optional}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={controlStyles}
      />
    </FormField>
  );
}
