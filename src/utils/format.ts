/**
 * Shared NZD formatting, AUD->NZD conversion, and query matching utilities.
 */

import { DirectHolding } from "../types/portfolio";

export function formatNZD(value: number, decimals = 2): string {
  return value.toLocaleString("en-NZ", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Formats a positive finite number with thousands separators for display in
 * blurred numeric inputs (without forcing trailing .00 on whole numbers).
 */
export function formatEditableNumber(value: number, maximumFractionDigits = 2): string {
  if (!Number.isFinite(value) || value <= 0) return "";
  return value.toLocaleString("en-NZ", {
    minimumFractionDigits: 0,
    maximumFractionDigits,
  });
}

/**
 * Strips commas, spaces, and currency symbols so pasted or formatted numbers
 * parse cleanly while editing.
 */
export function sanitizeNumericInput(raw: string): string {
  return raw.replace(/[,\s$]/g, "");
}

export function directHoldingValueNZD(
  holding: Pick<DirectHolding, "currency" | "value">,
  audNzdRate: number
): number {
  const safeRate = Number.isFinite(audNzdRate) && audNzdRate > 0 ? audNzdRate : 1.10;
  return holding.currency === "AUD" ? holding.value * safeRate : holding.value;
}

export function matchesSearchQuery(query: string, ...fields: Array<string | undefined | null>): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => (f || "").toLowerCase().includes(q));
}

