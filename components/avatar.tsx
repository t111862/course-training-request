import Image from "next/image";
import type { Locale } from "@/lib/i18n";

type AvatarProps = {
  name: string;
  photo: string | null;
  locale: Locale;
  size?: "small" | "large";
};

/** A round photo, or the first letter of the name. The name is always next to it. */
export function Avatar({ name, photo, locale, size = "small" }: AvatarProps) {
  const style = `${size === "large" ? "size-24 text-4xl" : "size-8 text-sm"} shrink-0 rounded-full border border-line bg-brand-soft`;

  if (photo) {
    return (
      <Image
        // Only the signed-in user's own request may load it, so it is not optimised.
        unoptimized
        loading="eager"
        src={`/${locale}/photos/${photo}`}
        alt=""
        width={96}
        height={96}
        className={`${style} object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${style} inline-flex items-center justify-center font-semibold text-brand`}
    >
      {[...name.trim()][0]?.toLocaleUpperCase(locale)}
    </span>
  );
}
