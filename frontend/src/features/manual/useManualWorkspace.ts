import { useSearchRequest } from "@/features/workspace/useSearchRequest";
import { useState } from "react";
import { API_BASE_URL } from "@/config";
import { exportCombinationsCsv } from "@/features/workspace/exportUtils";
import { findManualCombinations } from "@/services/combinations";
import {
  createSavedScenario,
  promptScenarioName,
} from "@/features/workspace/scenarioUtils";
import type {
  InvoiceFormEntry,
  LastRequest,
  RequestSource,
  SavedScenario,
  Translation,
} from "@/types";
import { normaliseInvoiceAmounts, parseRequiredIds } from "@/utils/finance";

const createEmptyInvoice = (): InvoiceFormEntry => ({ id: "", amount: "" });

type UseManualWorkspaceArgs = {
  translations: Translation;
  savedScenarios: SavedScenario[];
  setSavedScenarios: (next: SavedScenario[]) => void;
  lastRequest: LastRequest | null;
  setLastRequest: (request: LastRequest | null) => void;
  lastRequestSource: RequestSource | null;
  setLastRequestSource: (source: RequestSource | null) => void;
};

export function useManualWorkspace({
  translations,
  savedScenarios,
  setSavedScenarios,
  lastRequest,
  setLastRequest,
  lastRequestSource,
  setLastRequestSource,
}: UseManualWorkspaceArgs) {
  const text = translations;
  const [tolerance, setTolerance] = useState("");
  const [manualTarget, setManualTarget] = useState<string>("");
  const [manualMinInvoices, setManualMinInvoices] = useState<string>("");
  const [manualMaxInvoices, setManualMaxInvoices] = useState<string>("");
  const [manualRequiredIds, setManualRequiredIds] = useState<string>("");
  const [invoices, setInvoices] = useState<InvoiceFormEntry[]>([createEmptyInvoice()]);
  const [results, setResults] = useState<string[][]>([]);
  const [combinationCount, setCombinationCount] = useState<number | null>(null);
  const { loading: manualLoading, cancelled, begin, finish, cancelSearch } = useSearchRequest();
  const [manualError, setManualError] = useState<string | null>(null);
  const [invoiceAmountsById, setInvoiceAmountsById] = useState<Record<string, string>>(
    {}
  );
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleInvoiceFieldChange = (
    index: number,
    field: keyof InvoiceFormEntry,
    value: string
  ) => {
    setInvoices((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const addInvoiceField = () => setInvoices((prev) => [...prev, createEmptyInvoice()]);

  const removeInvoiceField = (index: number) => {
    setInvoices((prev) => {
      if (prev.length === 1) {
        return [createEmptyInvoice()];
      }
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const handleManualSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setManualError(null);

    const targetNumber = Number(manualTarget);
    const normalisedInvoices = invoices
      .map(({ id, amount }) => ({
        id: id.trim(),
        amountRaw: amount.trim(),
      }))
      .filter(({ id, amountRaw }) => id !== "" || amountRaw !== "");

    const minInvoices = manualMinInvoices.trim() ? Number(manualMinInvoices) : undefined;
    if (
      manualMinInvoices.trim() &&
      (!Number.isInteger(minInvoices as number) || (minInvoices as number) <= 0)
    ) {
      setManualError(text.errors.minPositive);
      return;
    }

    const maxInvoices = manualMaxInvoices.trim() ? Number(manualMaxInvoices) : undefined;
    if (
      manualMaxInvoices.trim() &&
      (!Number.isInteger(maxInvoices as number) || (maxInvoices as number) <= 0)
    ) {
      setManualError(text.errors.maxPositive);
      return;
    }

    if (
      minInvoices !== undefined &&
      maxInvoices !== undefined &&
      maxInvoices < minInvoices
    ) {
      setManualError(text.errors.minLessThanMax);
      return;
    }

    const requiredIds = parseRequiredIds(manualRequiredIds);

    if (!Number.isFinite(targetNumber) || targetNumber <= 0) {
      setManualError(text.errors.targetPositive);
      return;
    }

    if (normalisedInvoices.length === 0) {
      setManualError(text.errors.addInvoices);
      return;
    }

    const missingFields = normalisedInvoices.find(
      ({ id, amountRaw }) => id === "" || amountRaw === ""
    );
    if (missingFields) {
      setManualError(text.errors.missingFields);
      return;
    }

    const payload = normalisedInvoices.map(({ id, amountRaw }) => ({
      id,
      amount: amountRaw,
    }));

    if (payload.some(({ amount }) => !Number.isFinite(Number(amount)) || Number(amount) <= 0)) {
      setManualError(text.errors.numbersPositive);
      return;
    }

    const duplicateId = payload
      .map(({ id }) => id)
      .find((id, idx, arr) => arr.indexOf(id) !== idx);
    if (duplicateId) {
      setManualError(text.errors.duplicateIdTemplate.replace("{{id}}", duplicateId));
      return;
    }

    setResults([]);
    setCombinationCount(null);
    const signal = begin();
    setInvoiceAmountsById({});

    try {
      const data = await findManualCombinations(API_BASE_URL, {
        signal,
        target: manualTarget,
        tolerance,
        invoices: payload,
        minInvoices,
        maxInvoices,
        requiredInvoiceIds: requiredIds,
        errors: text.errors,
      });
      if (signal.aborted) return;
      const normalisedAmounts = normaliseInvoiceAmounts(data.decimalAmounts ?? data.invoiceAmounts);

      setResults(data.combinations);
      setCombinationCount(data.combinationCount);
      setInvoiceAmountsById(normalisedAmounts);
      setLastRequest({
        target: manualTarget,
        tolerance,
        invoices: normalisedInvoices.map(({ id, amountRaw }) => ({
          id,
          amount: amountRaw,
        })),
        minInvoices,
        maxInvoices,
        requiredInvoiceIds: requiredIds,
      });
      setLastRequestSource("manual");
      setActiveScenarioId(null);
    } catch (fetchError) {
      if (signal.aborted) return;
      if (fetchError instanceof Error && fetchError.message) {
        setManualError(fetchError.message);
      } else {
        setManualError(text.errors.manualUnexpected);
      }
      setResults([]);
      setCombinationCount(null);
    } finally {
      finish(signal);
    }
  };

  const handleSaveScenario = () => {
    if (!lastRequest) {
      setManualError(text.errors.runSearchBeforeSave);
      return;
    }

    setManualError(null);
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

  const handleLoadScenario = async (scenario: SavedScenario) => {
    setManualTarget(scenario.target);
    setTolerance(scenario.tolerance ?? "");
    setInvoices(
      scenario.invoices.length > 0
        ? scenario.invoices.map((invoice) => ({ ...invoice }))
        : [createEmptyInvoice()]
    );
    setManualMinInvoices(
      scenario.minInvoices !== undefined ? scenario.minInvoices.toString() : ""
    );
    setManualMaxInvoices(
      scenario.maxInvoices !== undefined ? scenario.maxInvoices.toString() : ""
    );
    const requiredList = scenario.requiredInvoiceIds ?? [];
    setManualRequiredIds(requiredList.join(", "));
    setActiveScenarioId(scenario.id);
    setLastRequest({
      target: scenario.target,
      tolerance: scenario.tolerance,
      invoices: scenario.invoices.map((invoice) => ({ ...invoice })),
      minInvoices: scenario.minInvoices,
      maxInvoices: scenario.maxInvoices,
      requiredInvoiceIds: [...requiredList],
    });
    setLastRequestSource("manual");

    const targetNumber = Number(scenario.target);
    if (!Number.isFinite(targetNumber) || targetNumber <= 0) {
      setManualError(text.errors.targetPositive);
      return;
    }

    const invoicePayload = scenario.invoices
      .map(({ id, amount }) => ({
        id: id.trim(),
        amount,
      }))
      .filter(({ id, amount }) => id !== "" && Number.isFinite(Number(amount)) && Number(amount) > 0);

    if (invoicePayload.length === 0) {
      setManualError(text.errors.addInvoices);
      return;
    }

    const signal = begin();
    setManualError(null);
    setResults([]);
    setCombinationCount(null);
    setInvoiceAmountsById({});

    try {
      const data = await findManualCombinations(API_BASE_URL, {
        signal,
        target: scenario.target,
        tolerance: scenario.tolerance,
        invoices: invoicePayload,
        minInvoices: scenario.minInvoices,
        maxInvoices: scenario.maxInvoices,
        requiredInvoiceIds: scenario.requiredInvoiceIds,
        errors: text.errors,
      });
      if (signal.aborted) return;
      const normalisedAmounts = normaliseInvoiceAmounts(data.decimalAmounts ?? data.invoiceAmounts);

      setResults(data.combinations);
      setCombinationCount(data.combinationCount);
      setInvoiceAmountsById(normalisedAmounts);
      setLastRequest({
        target: scenario.target,
        tolerance: scenario.tolerance,
        invoices: scenario.invoices.map((invoice) => ({ ...invoice })),
        minInvoices: scenario.minInvoices,
        maxInvoices: scenario.maxInvoices,
        requiredInvoiceIds: [...requiredList],
      });
      setLastRequestSource("manual");
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof Error && error.message) {
        setManualError(error.message);
      } else {
        setManualError(text.errors.manualUnexpected);
      }
    } finally {
      finish(signal);
    }
  };

  const handleDeleteScenario = (id: string) => {
    setSavedScenarios(savedScenarios.filter((scenario) => scenario.id !== id));
    setActiveScenarioId((current) => (current === id ? null : current));
  };

  const handleExport = async () => {
    if (!lastRequest || lastRequestSource !== "manual") {
      setManualError(text.errors.runSearchBeforeExport);
      return;
    }

    setIsExporting(true);
    setManualError(null);
    const result = await exportCombinationsCsv(API_BASE_URL, lastRequest, text.errors);
    if (!result.ok) {
      setManualError(result.error);
    }
    setIsExporting(false);
  };

  const canSaveScenario = Boolean(lastRequest) && lastRequestSource === "manual" && combinationCount !== null;
  const canExport =
    Boolean(lastRequest) && results.length > 0 && lastRequestSource === "manual" && !isExporting;

  return {
    tolerance, setTolerance,
    manualTarget,
    setManualTarget,
    manualMinInvoices,
    setManualMinInvoices,
    manualMaxInvoices,
    setManualMaxInvoices,
    manualRequiredIds,
    setManualRequiredIds,
    invoices,
    results,
    combinationCount,
    manualLoading,
    cancelSearch,
    cancelled,
    manualError,
    invoiceAmountsById,
    activeScenarioId,
    isExporting,
    canSaveScenario,
    canExport,
    handleInvoiceFieldChange,
    addInvoiceField,
    removeInvoiceField,
    handleManualSubmit,
    handleSaveScenario,
    handleLoadScenario,
    handleDeleteScenario,
    handleExport,
  };
}
