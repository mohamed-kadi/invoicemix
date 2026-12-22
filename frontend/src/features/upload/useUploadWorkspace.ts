import { useEffect, useRef } from "react";
import type { Mapping, Preview } from "./ImportPreview";
import { previewInvoices } from "@/services/combinations";
import { useSearchRequest } from "@/features/workspace/useSearchRequest";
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
  const [tolerance, setTolerance] = useState("");
  const [excelTarget, setExcelTarget] = useState<string>("");
  const [excelMinInvoices, setExcelMinInvoices] = useState<string>("");
  const [excelMaxInvoices, setExcelMaxInvoices] = useState<string>("");
  const [excelRequiredIds, setExcelRequiredIds] = useState<string>("");
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [results, setResults] = useState<string[][]>([]);
  const [combinationCount, setCombinationCount] = useState<number | null>(null);
  const [excelError, setExcelError] = useState<string | null>(null);
  const { loading: excelLoading, cancelled, begin, finish, cancelSearch } = useSearchRequest();
  const [invoiceAmountsById, setInvoiceAmountsById] = useState<Record<string, string>>(
    {}
  );
  const [isExporting, setIsExporting] = useState(false);

  const [preview, setPreview] = useState<Preview | null>(null);
  const [mapping, setMapping] = useState<Mapping>({ idColumn: 1, amountColumn: 2, header: false });
  const previewRequest = useRef<AbortController | null>(null);
  useEffect(() => () => previewRequest.current?.abort(), []);

  const handleExcelFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    previewRequest.current?.abort();
    if (excelLoading) cancelSearch();
    setExcelFile(file);
    setPreview(null);
    setExcelError(null);
    setResults([]);
    setCombinationCount(null);
    if (!file) return;
    const controller = new AbortController();
    previewRequest.current = controller;
    try {
      const data: Preview = await previewInvoices(API_BASE_URL, file, controller.signal, text.errors.uploadFailed);
      if (controller.signal.aborted) return;
      setMapping({ idColumn: 1, amountColumn: 2, header: data.header });
      setPreview(data);
    } catch (error) {
      if (!controller.signal.aborted) setExcelError(error instanceof Error ? error.message : text.errors.uploadFailed);
    }
  };

  const handleExcelSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setExcelError(null);

    if (excelFile && (!preview || preview.columns < 2 || mapping.idColumn === mapping.amountColumn)) return;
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
    const signal = begin();

    try {
      const data = await findUploadCombinations(API_BASE_URL, {
        signal,
        target: excelTarget,
        file: excelFile, mapping, tolerance,
        minInvoices,
        maxInvoices,
        requiredIds,
        errors: text.errors,
      });
      if (signal.aborted) return;
      const normalisedAmounts = normaliseInvoiceAmounts(data.decimalAmounts ?? data.invoiceAmounts);

      setResults(data.combinations);
      setCombinationCount(data.combinationCount);
      setInvoiceAmountsById(normalisedAmounts);
      setLastRequest({
        target: excelTarget, tolerance,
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
      if (signal.aborted) return;
      if (uploadError instanceof Error && uploadError.message) {
        setExcelError(uploadError.message);
      } else {
        setExcelError(text.errors.excelUnexpected);
      }
      setResults([]);
      setCombinationCount(null);
    } finally {
      finish(signal);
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
  const canSaveScenario = Boolean(lastRequest) && lastRequestSource === "excel" && combinationCount !== null;

  return {
    tolerance, setTolerance,
    excelTarget,
    setExcelTarget,
    excelMinInvoices,
    setExcelMinInvoices,
    excelMaxInvoices,
    setExcelMaxInvoices,
    excelRequiredIds,
    setExcelRequiredIds,
    excelFile, preview, mapping, setMapping,
    results,
    combinationCount,
    excelError,
    excelLoading,
    cancelSearch,
    cancelled,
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
