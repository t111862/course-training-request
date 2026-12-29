/** Accepts Arabic digits (٠-٩) and separators as well as 0-9. */
export function parseNumber(text: string) {
  const plain = text
    .trim()
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/٫/g, ".")
    .replace(/[,٬]/g, "");
  return /^\d+(\.\d{1,3})?$/.test(plain) ? Number(plain) : NaN;
}
