import type { Dictionary } from "@/dictionaries/en";
import { primaryButton } from "@/lib/button-styles";

type EmptyStateProps = { labels: Dictionary["empty"]; onClear: () => void };

export function EmptyState({ labels, onClear }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-line bg-surface px-4 py-12 text-center">
      <h2 className="font-semibold">{labels.title}</h2>
      <p className="mt-1 text-muted">{labels.body}</p>
      <button
        type="button"
        onClick={onClear}
        className={`${primaryButton} mt-5`}
      >
        {labels.action}
      </button>
    </div>
  );
}
