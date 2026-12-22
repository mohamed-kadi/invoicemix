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
    signal: AbortSignal;
    tolerance?: string;
    target: string;
    invoices: CombinationSearchInvoice[];
    minInvoices?: number;
    maxInvoices?: number;
    requiredInvoiceIds?: string[];
    errors: Pick<CombinationSearchErrorText, "fetchFailed">;
  }
) {
  const payload: CombinationSearchPayload = {
    target: args.target,
    tolerance: args.tolerance || undefined,
    invoices: args.invoices,
  };
  appendOptionalFilters(
    payload,
    args.minInvoices,
    args.maxInvoices,
    args.requiredInvoiceIds
  );

  const response = await fetch(`${apiBaseUrl}/api/combinations`, {
    signal: args.signal,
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
    signal: AbortSignal;
    tolerance?: string;
    target: string;
    file: File;
    mapping: { idColumn: number; amountColumn: number; header: boolean };
    minInvoices?: number;
    maxInvoices?: number;
    requiredIds: string[];
    errors: Pick<CombinationSearchErrorText, "uploadFailed">;
  }
) {
  const formData = new FormData();
  formData.append("target", args.target);
  if (args.tolerance) formData.append("tolerance", args.tolerance);
  Object.entries(args.mapping).forEach(([key, value]) => formData.append(key, String(value)));
  formData.append("file", args.file);
  if (args.minInvoices !== undefined) {
    formData.append("minInvoices", String(args.minInvoices));
  }
  if (args.maxInvoices !== undefined) {
    formData.append("maxInvoices", String(args.maxInvoices));
  }
  args.requiredIds.forEach((id) => formData.append("requiredIds", id));

  const response = await fetch(`${apiBaseUrl}/api/combinations/upload`, {
    signal: args.signal,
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
  const invoicePayload = lastRequest.invoices;
  const payload: CombinationSearchPayload = {
    target: lastRequest.target,
    tolerance: lastRequest.tolerance || undefined,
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
    await parseJsonError(response, errors.exportUnexpected);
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

export async function previewInvoices(base: string, file: File, signal: AbortSignal, fallback: string) {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(base + "/api/combinations/preview", { method: "POST", body, signal });
  if (!response.ok) await parseJsonError(response, fallback);
  return response.json();
}
