type ListMessageProps = {
  title: string;
  body?: string;
  role: "status" | "alert";
};

/** Shown in place of the list while it loads or when it cannot be loaded. */
export function ListMessage({ title, body, role }: ListMessageProps) {
  return (
    <div
      role={role}
      className="mt-8 rounded-xl border border-line bg-surface px-4 py-12 text-center"
    >
      <p className="font-semibold">{title}</p>
      {body && <p className="mt-1 text-muted">{body}</p>}
    </div>
  );
}
