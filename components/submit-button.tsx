import { primaryButton } from "@/lib/button-styles";

type SubmitButtonProps = {
  isSaving: boolean;
  label: string;
  savingLabel: string;
  className?: string;
};

export function SubmitButton({
  isSaving,
  label,
  savingLabel,
  className = primaryButton,
}: SubmitButtonProps) {
  return (
    <button
      type="submit"
      aria-disabled={isSaving}
      className={`${className} aria-disabled:cursor-wait aria-disabled:opacity-70`}
    >
      {isSaving ? savingLabel : label}
    </button>
  );
}
