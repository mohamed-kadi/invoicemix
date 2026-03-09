import type { CombinationExportErrorText, LastRequest } from "@/types";
import { buildExportPayload, downloadCombinationsCsv } from "@/services/combinations";

export async function exportCombinationsCsv(
  apiBaseUrl: string,
  lastRequest: LastRequest,
  errors: CombinationExportErrorText
) {
  const { exportTarget, invoicePayload, payload } = buildExportPayload(lastRequest);
  if (!Number.isFinite(exportTarget) || exportTarget <= 0) {
    return { ok: false as const, error: errors.exportInvalidTarget };
  }

  if (invoicePayload.length === 0) {
    return { ok: false as const, error: errors.exportNoInvoices };
  }

  try {
    await downloadCombinationsCsv(apiBaseUrl, payload, errors);
    return { ok: true as const };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { ok: false as const, error: error.message };
    }
    return { ok: false as const, error: errors.exportUnexpected };
  }
}
