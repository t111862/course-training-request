/** Turns Arabic digits (٠-٩) into 0-9. */
export function toLatinDigits(text: string) {
  return text.replace(/[٠-٩]/g, (digit) =>
    String(digit.charCodeAt(0) - 0x0660),
  );
}

/** Accepts Arabic digits (٠-٩) and separators as well as 0-9. */
export function parseNumber(text: string) {
  const plain = toLatinDigits(text.trim())
    .replace(/٫/g, ".")
    .replace(/[,٬]/g, "");
  return /^\d+(\.\d{1,3})?$/.test(plain) ? Number(plain) : NaN;
}
