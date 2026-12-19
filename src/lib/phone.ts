/**
 * Normalizes a parent's phone number to international format (+20...), or returns null if it is not a usable number.
 * Accepts: 01012345678, +201012345678, 00201012345678, with spaces, dashes and Arabic digits.
 */
export function normalizePhone(input: string): string | null {
  const western = input.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
  const compact = western.replace(/[\s\-().]/g, "");
  if (!/^\+?\d+$/.test(compact)) return null;

  let digits = compact.startsWith("+") ? compact.slice(1) : compact;
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (!compact.startsWith("+") && digits.startsWith("0")) digits = `20${digits.slice(1)}`;

  if (digits.startsWith("20")) {
    return /^20(10|11|12|15)\d{8}$/.test(digits) ? `+${digits}` : null;
  }
  return /^\d{8,15}$/.test(digits) ? `+${digits}` : null;
}
