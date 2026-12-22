import { SaveScenarioDialog } from "@/features/workspace/SaveScenarioDialog";
import type { LastRequest } from "@/types";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppContext } from "@/context/AppContext";
import { ManualEntryForm } from "@/features/manual/ManualEntryForm";
import { useManualWorkspace } from "@/features/manual/useManualWorkspace";
import { ResultsPanel } from "@/features/workspace/ResultsPanel";
import { WorkspaceLayout } from "@/features/workspace/WorkspaceLayout";

const ManualPage = () => {
  const {
    translations,
    savedScenarios,
    setSavedScenarios,
    lastRequest,
    setLastRequest,
    lastRequestSource,
    setLastRequestSource,
  } = useAppContext();
  const text = translations;
  const [saving, setSaving] = useState<LastRequest | null>(null);
  const handleSaveScenario = () => setSaving(lastRequest);

  const {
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
    handleLoadScenario,
    handleDeleteScenario,
    handleExport,
  } = useManualWorkspace({
    translations,
    savedScenarios,
    setSavedScenarios,
    lastRequest,
    setLastRequest,
    lastRequestSource,
    setLastRequestSource,
  });

  const hasManualLastRequest = Boolean(lastRequest) && lastRequestSource === "manual";
  const lastManualRequest = hasManualLastRequest ? lastRequest : null;
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const id = location.state?.scenarioId;
    if (!id) return;
    const scenario = savedScenarios.find(item => item.id === id);
    // Consume the navigation intent once, even when StrictMode replays effects.
    const timer = window.setTimeout(() => {
      navigate("/manual#workspace-primary", { replace: true, state: null });
      if (scenario) handleLoadScenario(scenario);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [location.state, savedScenarios, navigate, handleLoadScenario]);

  return (
    <WorkspaceLayout
      sidebar={{
        request: lastManualRequest,
        canSave: canSaveScenario,
        canExport,
        exporting: isExporting,
        save: handleSaveScenario,
        download: handleExport,
        activeId: activeScenarioId,
        load: handleLoadScenario,
        remove: handleDeleteScenario,
      }}
      results={
          <ResultsPanel
            key={combinationCount === null ? "idle" : "completed"}
            target={lastManualRequest?.target} tolerance={lastManualRequest?.tolerance}
            text={text.results}
            combinationCount={combinationCount}
            results={results}
            invoiceAmountsById={invoiceAmountsById}
            isExporting={isExporting}
            canExport={canExport}
            canSaveScenario={canSaveScenario}
            onExport={handleExport}
            onSaveScenario={handleSaveScenario}
            loading={manualLoading}
            cancelled={cancelled}
          />
      }
    >
      <ManualEntryForm
        tolerance={tolerance} setTolerance={setTolerance}
        text={text.manualForm}
        manualTarget={manualTarget}
        manualMinInvoices={manualMinInvoices}
        manualMaxInvoices={manualMaxInvoices}
        manualRequiredIds={manualRequiredIds}
        invoices={invoices}
        manualError={manualError}
        manualLoading={manualLoading}
        onCancel={cancelSearch}
        onSubmit={handleManualSubmit}
        onTargetChange={setManualTarget}
        onMinChange={setManualMinInvoices}
        onMaxChange={setManualMaxInvoices}
        onRequiredIdsChange={setManualRequiredIds}
        onInvoiceFieldChange={handleInvoiceFieldChange}
        onAddInvoiceField={addInvoiceField}
        onRemoveInvoiceField={removeInvoiceField}
      />
      <SaveScenarioDialog request={saving} onClose={() => setSaving(null)} />
    </WorkspaceLayout>
  );
};

export default ManualPage;
