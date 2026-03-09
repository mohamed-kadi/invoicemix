import { useState } from "react";
import { API_BASE_URL } from "@/config";
import { exportCombinationsCsv } from "@/features/workspace/exportUtils";
import { findUploadCombinations } from "@/services/combinations";
import {
  createSavedScenario,
  promptScenarioName,
} from "@/features/workspace/scenarioUtils";
import type {
  LastRequest,
  RequestSource,
  SavedScenario,
  Translation,
} from "@/types";
import { normaliseInvoiceAmounts, parseRequiredIds } from "@/utils/finance";

type UseUploadWorkspaceArgs = {
  translations: Translation;
  savedScenarios: SavedScenario[];
  setSavedScenarios: (next: SavedScenario[]) => void;
  lastRequest: LastRequest | null;
  setLastRequest: (request: LastRequest | null) => void;
  lastRequestSource: RequestSource | null;
  setLastRequestSource: (source: RequestSource | null) => void;
};

export function useUploadWorkspace({
  translations,
  savedScenarios,
  setSavedScenarios,
  lastRequest,
  setLastRequest,
  lastRequestSource,
  setLastRequestSource,
}: UseUploadWorkspaceArgs) {
  const text = translations;
  const [excelTarget, setExcelTarget] = useState<string>("");
  const [excelMinInvoices, setExcelMinInvoices] = useState<string>("");
  const [excelMaxInvoices, setExcelMaxInvoices] = useState<string>("");
  const [excelRequiredIds, setExcelRequiredIds] = useState<string>("");
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [results, setResults] = useState<string[][]>([]);
  const [combinationCount, setCombinationCount] = useState<number | null>(null);
  const [excelError, setExcelError] = useState<string | null>(null);
  const [excelLoading, setExcelLoading] = useState(false);
  const [invoiceAmountsById, setInvoiceAmountsById] = useState<Record<string, number>>(
    {}
  );
  const [isExporting, setIsExporting] = useState(false);

  const handleExcelFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setExcelFile(file);
  };

  const handleExcelSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setExcelError(null);

    const targetNumber = Number(excelTarget);
    if (!Number.isFinite(targetNumber) || targetNumber <= 0) {
      setExcelError(text.errors.targetPositive);
      return;
    }

    const minInvoices = excelMinInvoices.trim() ? Number(excelMinInvoices) : undefined;
    if (
      excelMinInvoices.trim() &&
      (!Number.isInteger(minInvoices as number) || (minInvoices as number) <= 0)
    ) {
      setExcelError(text.errors.minPositive);
      return;
    }

    const maxInvoices = excelMaxInvoices.trim() ? Number(excelMaxInvoices) : undefined;
    if (
      excelMaxInvoices.trim() &&
      (!Number.isInteger(maxInvoices as number) || (maxInvoices as number) <= 0)
    ) {
      setExcelError(text.errors.maxPositive);
      return;
    }

    if (
      minInvoices !== undefined &&
      maxInvoices !== undefined &&
      maxInvoices < minInvoices
    ) {
      setExcelError(text.errors.minLessThanMax);
      return;
    }

    if (!excelFile) {
      setExcelError(text.errors.uploadFileRequired);
      return;
    }

    const requiredIds = parseRequiredIds(excelRequiredIds);

    setResults([]);
    setCombinationCount(null);
    setInvoiceAmountsById({});
    setExcelLoading(true);

    try {
      const data = await findUploadCombinations(API_BASE_URL, {
        target: excelTarget,
        file: excelFile,
        minInvoices,
        maxInvoices,
        requiredIds,
        errors: text.errors,
      });
      const normalisedAmounts = normaliseInvoiceAmounts(data.invoiceAmounts);

      setResults(data.combinations);
      setCombinationCount(data.combinationCount);
      setInvoiceAmountsById(normalisedAmounts);
      setLastRequest({
        target: excelTarget || targetNumber.toString(),
        invoices: Object.entries(normalisedAmounts).map(([id, amount]) => ({
          id,
          amount: amount.toString(),
        })),
        minInvoices,
        maxInvoices,
        requiredInvoiceIds: requiredIds,
      });
      setLastRequestSource("excel");
    } catch (uploadError) {
      if (uploadError instanceof Error && uploadError.message) {
        setExcelError(uploadError.message);
      } else {
        setExcelError(text.errors.excelUnexpected);
      }
      setResults([]);
      setCombinationCount(null);
    } finally {
      setExcelLoading(false);
    }
  };

  const handleExport = async () => {
    if (!lastRequest || lastRequestSource !== "excel") {
      setExcelError(text.errors.runSearchBeforeExport);
      return;
    }

    setIsExporting(true);
    setExcelError(null);
    const result = await exportCombinationsCsv(API_BASE_URL, lastRequest, text.errors);
    if (!result.ok) {
      setExcelError(result.error);
    }
    setIsExporting(false);
  };

  const handleSaveScenario = () => {
    if (!lastRequest) {
      setExcelError(text.errors.runSearchBeforeSave);
      return;
    }

    setExcelError(null);
    const name = promptScenarioName(
      text.saved.prompt,
      text.saved.defaultNamePrefix,
      savedScenarios.length
    );
    if (!name) {
      return;
    }

    setSavedScenarios([
      ...savedScenarios,
      createSavedScenario(name, lastRequest),
    ]);
  };

  const canExport =
    Boolean(lastRequest) && results.length > 0 && lastRequestSource === "excel" && !isExporting;
  const canSaveScenario = Boolean(lastRequest);

  return {
    excelTarget,
    setExcelTarget,
    excelMinInvoices,
    setExcelMinInvoices,
    excelMaxInvoices,
    setExcelMaxInvoices,
    excelRequiredIds,
    setExcelRequiredIds,
    excelFile,
    results,
    combinationCount,
    excelError,
    excelLoading,
    invoiceAmountsById,
    isExporting,
    canExport,
    canSaveScenario,
    handleExcelFileChange,
    handleExcelSubmit,
    handleExport,
    handleSaveScenario,
  };
}
