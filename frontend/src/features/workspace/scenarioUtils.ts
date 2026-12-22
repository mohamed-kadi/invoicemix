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

export function promptScenarioName(
  promptLabel: string,
  defaultNamePrefix: string,
  savedScenarioCount: number
) {
  const defaultName = `${defaultNamePrefix} ${savedScenarioCount + 1}`;
  const nameInput = window.prompt(promptLabel, defaultName);
  if (!nameInput) {
    return null;
  }

  const name = nameInput.trim();
  return name || null;
}
