import Link from "next/link";

type AuthLinkProps = { text: string; href: string; label: string };

/** Leads from the sign-in page to the sign-up page, and back. */
export function AuthLink({ text, href, label }: AuthLinkProps) {
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-2 text-muted">
      {text}
      <Link
        href={href}
        className="inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4"
      >
        {label}
      </Link>
    </p>
  );
}
