import { SaveScenarioDialog } from "@/features/workspace/SaveScenarioDialog";
import type { LastRequest } from "@/types";
import { useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { ExcelUploadForm } from "@/features/upload/ExcelUploadForm";
import { useUploadWorkspace } from "@/features/upload/useUploadWorkspace";
import { ResultsPanel } from "@/features/workspace/ResultsPanel";
import { WorkspaceLayout } from "@/features/workspace/WorkspaceLayout";

const UploadPage = () => {
  const {
    translations,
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
  } = useUploadWorkspace({
    translations,
    lastRequest,
    setLastRequest,
    lastRequestSource,
    setLastRequestSource,
  });

  const hasExcelLastRequest = Boolean(lastRequest) && lastRequestSource === "excel";
  const lastExcelRequest = hasExcelLastRequest ? lastRequest : null;
  return (
    <WorkspaceLayout
      sidebar={{
        request: lastExcelRequest,
        canSave: canSaveScenario,
        canExport,
        exporting: isExporting,
        save: handleSaveScenario,
        download: handleExport,
      }}
      results={
          <ResultsPanel
            key={combinationCount === null ? "idle" : "completed"}
            target={lastExcelRequest?.target} tolerance={lastExcelRequest?.tolerance}
            text={text.results}
            combinationCount={combinationCount}
            results={results}
            invoiceAmountsById={invoiceAmountsById}
            isExporting={isExporting}
            canExport={canExport}
            canSaveScenario={canSaveScenario}
            onExport={handleExport}
            onSaveScenario={handleSaveScenario}
            loading={excelLoading}
            cancelled={cancelled}
          />
      }
    >
      <ExcelUploadForm
        tolerance={tolerance} setTolerance={setTolerance}
        text={text.excelForm}
        excelTarget={excelTarget}
        excelMinInvoices={excelMinInvoices}
        excelMaxInvoices={excelMaxInvoices}
        excelRequiredIds={excelRequiredIds}
        preview={preview} mapping={mapping} setMapping={setMapping}
        excelFile={excelFile}
        excelError={excelError}
        excelLoading={excelLoading}
        onCancel={cancelSearch}
        onSubmit={handleExcelSubmit}
        onTargetChange={setExcelTarget}
        onMinChange={setExcelMinInvoices}
        onMaxChange={setExcelMaxInvoices}
        onRequiredIdsChange={setExcelRequiredIds}
        onFileChange={handleExcelFileChange}
      />
      <SaveScenarioDialog request={saving} onClose={() => setSaving(null)} />
    </WorkspaceLayout>
  );
};

export default UploadPage;
