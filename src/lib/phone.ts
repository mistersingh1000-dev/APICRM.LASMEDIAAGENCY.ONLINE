import { DEFAULT_COUNTRY_CODE } from "./config";

/** Normalise to digits with country code, e.g. "98765 43210" -> "919876543210". Returns null if invalid. */
export function normalizePhone(raw: string): string | null {
  let d = String(raw ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (d.length === 10) d = DEFAULT_COUNTRY_CODE + d;
  if (d.length < 11 || d.length > 15) return null;
  return d;
}

/** True if the date is in the future (server-side helper, keeps Date.now out of render). */
export const isFuture = (d: Date | null | undefined) => !!d && d.getTime() > Date.now();
export const within24h = (d: Date | null | undefined) => !!d && Date.now() - d.getTime() < 24 * 3600 * 1000;
