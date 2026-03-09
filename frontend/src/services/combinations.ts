import type {
  CombinationResponse,
  CombinationSearchErrorText,
  CombinationSearchInvoice,
  CombinationSearchPayload,
  LastRequest,
} from "@/types";

function appendOptionalFilters(
  payload: CombinationSearchPayload,
  minInvoices?: number,
  maxInvoices?: number,
  requiredInvoiceIds?: string[]
) {
  if (minInvoices !== undefined) {
    payload.minInvoices = minInvoices;
  }
  if (maxInvoices !== undefined) {
    payload.maxInvoices = maxInvoices;
  }
  if ((requiredInvoiceIds ?? []).length > 0) {
    payload.requiredInvoiceIds = requiredInvoiceIds;
  }
}

async function parseJsonError(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  if (body?.message) {
    throw new Error(body.message);
  }
  throw new Error(fallback);
}

export async function findManualCombinations(
  apiBaseUrl: string,
  args: {
    target: number;
    invoices: CombinationSearchInvoice[];
    minInvoices?: number;
    maxInvoices?: number;
    requiredInvoiceIds?: string[];
    errors: Pick<CombinationSearchErrorText, "fetchFailed">;
  }
) {
  const payload: CombinationSearchPayload = {
    target: args.target,
    invoices: args.invoices,
  };
  appendOptionalFilters(
    payload,
    args.minInvoices,
    args.maxInvoices,
    args.requiredInvoiceIds
  );

  const response = await fetch(`${apiBaseUrl}/api/combinations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    await parseJsonError(response, args.errors.fetchFailed);
  }

  return (await response.json()) as CombinationResponse;
}

export async function findUploadCombinations(
  apiBaseUrl: string,
  args: {
    target: string;
    file: File;
    minInvoices?: number;
    maxInvoices?: number;
    requiredIds: string[];
    errors: Pick<CombinationSearchErrorText, "uploadFailed">;
  }
) {
  const formData = new FormData();
  formData.append("target", args.target);
  formData.append("file", args.file);
  if (args.minInvoices !== undefined) {
    formData.append("minInvoices", String(args.minInvoices));
  }
  if (args.maxInvoices !== undefined) {
    formData.append("maxInvoices", String(args.maxInvoices));
  }
  args.requiredIds.forEach((id) => formData.append("requiredIds", id));

  const response = await fetch(`${apiBaseUrl}/api/combinations/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    await parseJsonError(response, args.errors.uploadFailed);
  }

  return (await response.json()) as CombinationResponse;
}

export function buildExportPayload(lastRequest: LastRequest) {
  const exportTarget = Number(lastRequest.target);
  const invoicePayload = lastRequest.invoices
    .map(({ id, amount }) => ({ id, amount: Number(amount) }))
    .filter((invoice) => Number.isFinite(invoice.amount) && invoice.amount > 0);

  const payload: CombinationSearchPayload = {
    target: exportTarget,
    invoices: invoicePayload,
  };

  appendOptionalFilters(
    payload,
    lastRequest.minInvoices,
    lastRequest.maxInvoices,
    lastRequest.requiredInvoiceIds
  );

  return {
    exportTarget,
    invoicePayload,
    payload,
  };
}

export async function downloadCombinationsCsv(
  apiBaseUrl: string,
  payload: CombinationSearchPayload,
  errors: Pick<CombinationSearchErrorText, "exportUnexpected">
) {
  const response = await fetch(`${apiBaseUrl}/api/combinations/export`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || errors.exportUnexpected);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "invoice-mix-combinations.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
