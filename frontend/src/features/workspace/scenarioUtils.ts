import type { LastRequest, SavedScenario } from "@/types";

export function createSavedScenario(
  name: string,
  lastRequest: LastRequest
): SavedScenario {
  return {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}`,
    name,
    target: lastRequest.target,
    tolerance: lastRequest.tolerance,
    invoices: lastRequest.invoices.map((invoice) => ({ ...invoice })),
    minInvoices: lastRequest.minInvoices,
    maxInvoices: lastRequest.maxInvoices,
    requiredInvoiceIds: [...(lastRequest.requiredInvoiceIds ?? [])],
  };
}
