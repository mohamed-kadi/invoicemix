import type { CombinationResponse } from "../types";

export function normaliseInvoiceAmounts(raw: CombinationResponse["invoiceAmounts"]) {
  return Object.fromEntries(Object.entries(raw).map(([id, value]) => [id, String(value)]));
}

export const parseRequiredIds = (value: string) =>
  value.split(",").map(part => part.trim()).filter(Boolean);

// The API sends plain decimal strings with up to 12 fractional places.
export function sumAmounts(values: string[]) {
  const scale = 10n ** 12n;
  const sum = values.reduce((total, value) => {
    const [whole, fraction = ""] = value.split(".");
    return total + BigInt(whole) * scale + BigInt(fraction.padEnd(12, "0"));
  }, 0n);
  return String(sum / scale) + "." + String(sum % scale).padStart(12, "0");
}

export function formatAmount(value?: string | number) {
  if (value === undefined) return "—";
  const [whole, fraction = ""] = String(value).split(".");
  if (!/^\d+$/.test(whole) || !/^\d*$/.test(fraction)) return String(value);
  const digits = fraction.replace(/0+$/, "").padEnd(2, "0");
  const formatter = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2 });
  const decimal = formatter.formatToParts(0).find(part => part.type === "decimal")?.value;
  return new Intl.NumberFormat().format(BigInt(whole)) + (decimal ?? ".") + digits;
}
