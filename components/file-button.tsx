import type { ComponentProps } from "react";
import { secondaryButton } from "@/lib/button-styles";

type FileButtonProps = Omit<ComponentProps<"input">, "type" | "onChange"> & {
  label: string;
  onChoose: (files: File[]) => void;
};

/** A file picker with our own text, because the browser's is in its own language. */
export function FileButton({ label, onChoose, ...input }: FileButtonProps) {
  return (
    <label
      className={`${secondaryButton} relative has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand has-disabled:cursor-not-allowed has-disabled:opacity-60`}
    >
      {label}
      <input
        {...input}
        type="file"
        className="sr-only"
        onChange={(event) => {
          onChoose([...(event.target.files ?? [])]);
          // Lets the same file be chosen again.
          event.target.value = "";
        }}
      />
    </label>
  );
}
