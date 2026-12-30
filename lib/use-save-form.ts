import { useState, useTransition, type FormEvent } from "react";
import type { SaveResult } from "@/lib/save-result";
import { hasErrors } from "@/lib/validate-account";

type Options<Errors> = {
  /** In the order of the form. The first one with an error gets the focus. */
  fields: readonly (keyof Errors & string)[];
  validate: (form: FormData) => Errors;
  save: (form: FormData) => Promise<SaveResult<Errors>>;
  onSaved: () => void;
};

/** Checks a form in the browser, sends it, and keeps what went wrong. */
export function useSaveForm<Errors extends object>({
  fields,
  validate,
  save,
  onSaved,
}: Options<Errors>) {
  const [errors, setErrors] = useState<Partial<Errors>>({});
  const [saveFailed, setSaveFailed] = useState(false);
  const [isSaving, startSaving] = useTransition();

  function showErrors(form: HTMLFormElement, found: Errors) {
    setErrors(found);
    const firstInvalid = fields.find((name) => found[name]);
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const found = validate(data);

    showErrors(form, found);
    setSaveFailed(false);
    if (hasErrors(found)) return;

    startSaving(async () => {
      // The server may not be reached.
      const result = await save(data).catch(() => ({ status: "failed" }) as const);
      if (result.status === "failed") setSaveFailed(true);
      else if (result.status === "invalid") showErrors(form, result.errors);
      else onSaved();
    });
  }

  return { errors, saveFailed, isSaving, handleSubmit };
}
