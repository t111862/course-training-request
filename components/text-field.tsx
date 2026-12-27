import type { ComponentProps } from "react";
import { controlStyles, FormField } from "@/components/form-field";

type TextFieldProps = ComponentProps<"input"> & {
  name: string;
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({ label, hint, error, ...input }: TextFieldProps) {
  const id = `field-${input.name}`;

  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <input
        {...input}
        id={id}
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={controlStyles}
      />
    </FormField>
  );
}
