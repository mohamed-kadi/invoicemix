import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { ExcelUploadForm } from "@/features/upload/ExcelUploadForm";
import { useUploadWorkspace } from "@/features/upload/useUploadWorkspace";
import { ResultsPanel } from "@/features/workspace/ResultsPanel";
import { ScenarioCard } from "@/features/workspace/ScenarioCard";
import { WorkspaceLayout } from "@/features/workspace/WorkspaceLayout";
import { useWorkspaceNavigation } from "@/features/workspace/useWorkspaceNavigation";
import { formatAmount } from "@/utils/finance";

const UploadPage = () => {
  const {
    translations,
    savedScenarios,
    setSavedScenarios,
    lastRequest,
    setLastRequest,
    lastRequestSource,
    setLastRequestSource,
    isArabic,
  } = useAppContext();
  const location = useLocation();
  const { handleFeatureNavigate } = useWorkspaceNavigation(location.hash);

  const text = translations;
  const sidebarText = translations.sidebar;
  const sidebarLeftText = translations.sidebarLeft;
  const manualEntryButtonClass =
    "h-auto min-h-11 border-sky-200 bg-sky-50 px-3 py-3 whitespace-normal text-center leading-5 text-sky-900 hover:border-sky-300 hover:bg-sky-100 hover:text-sky-950";
  const actionButtonClass = "h-auto min-h-11 px-3 py-3 whitespace-normal text-center leading-5";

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
    handleSaveScenario,
  } = useUploadWorkspace({
    translations,
    savedScenarios,
    setSavedScenarios,
    lastRequest,
    setLastRequest,
    lastRequestSource,
    setLastRequestSource,
  });

  const hasExcelLastRequest = Boolean(lastRequest) && lastRequestSource === "excel";
  const lastExcelRequest = hasExcelLastRequest ? lastRequest : null;
  const targetDisplay = lastExcelRequest
    ? formatAmount(lastExcelRequest.target)
    : sidebarText.rangeUnset;
  const invoiceCountDisplay = lastExcelRequest
    ? String(lastExcelRequest.invoices.length)
    : sidebarText.rangeUnset;
  const minInvoicesValue = lastExcelRequest?.minInvoices;
  const maxInvoicesValue = lastExcelRequest?.maxInvoices;
  const hasRange =
    lastExcelRequest &&
    (minInvoicesValue !== undefined || maxInvoicesValue !== undefined);
  const rangeDisplay = hasRange
    ? `${minInvoicesValue ?? "—"} - ${maxInvoicesValue ?? "—"}`
    : sidebarText.rangeUnset;
  const requiredIdsList = lastExcelRequest?.requiredInvoiceIds ?? [];
  const requiredDisplay =
    requiredIdsList.length > 0 ? requiredIdsList.join(", ") : sidebarText.requiredEmpty;

  const summaryContent = lastExcelRequest ? (
    <dl className={`space-y-4 text-sm text-slate-600 ${isArabic ? "text-right" : "text-left"}`}>
      <div className={`flex items-baseline justify-between gap-3 ${isArabic ? "flex-row-reverse" : ""}`}>
        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          {sidebarText.targetLabel}
        </dt>
        <dd className="text-sm font-semibold text-slate-900">{targetDisplay}</dd>
      </div>
      <div className={`flex items-baseline justify-between gap-3 ${isArabic ? "flex-row-reverse" : ""}`}>
        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          {sidebarText.invoiceCountLabel}
        </dt>
        <dd className="text-sm font-semibold text-slate-900">{invoiceCountDisplay}</dd>
      </div>
      <div className={`flex items-baseline justify-between gap-3 ${isArabic ? "flex-row-reverse" : ""}`}>
        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          {sidebarText.rangeLabel}
        </dt>
        <dd className="text-sm font-semibold text-slate-900">{rangeDisplay}</dd>
      </div>
      <div className={`flex flex-col gap-1 ${isArabic ? "items-end" : ""}`}>
        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          {sidebarText.requiredLabel}
        </dt>
        <dd className="text-sm font-medium text-slate-900">{requiredDisplay}</dd>
      </div>
    </dl>
  ) : (
    <p className="text-sm text-slate-600">{sidebarText.lastRunEmpty}</p>
  );

  const actionsContent = (
    <div className={`flex flex-col gap-3 ${isArabic ? "items-stretch text-right" : "text-left"}`}>
      <Button asChild type="button" variant="outline" className={manualEntryButtonClass}>
        <Link to="/manual#workspace-primary">{text.manualForm.title}</Link>
      </Button>
      <Button
        type="button"
        onClick={() => handleFeatureNavigate("workspace-primary")}
        className={actionButtonClass}
      >
        {text.excelForm.title}
      </Button>
      <Button
        type="button"
        onClick={handleExport}
        disabled={!canExport}
        className={`${actionButtonClass} bg-emerald-700 hover:bg-emerald-800`}
      >
        {isExporting ? text.results.exporting : text.results.exportCsv}
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={handleSaveScenario}
        disabled={!canSaveScenario}
        className={actionButtonClass}
      >
        {text.results.saveScenario}
      </Button>
    </div>
  );

  const scenariosContent =
    savedScenarios.length === 0 ? (
      <p className="text-sm text-slate-600">{text.saved.empty}</p>
    ) : (
      <div className="space-y-3">
        {savedScenarios.slice(0, 6).map((scenario) => {
          const amountText = formatAmount(scenario.target);
          return (
            <ScenarioCard
              key={scenario.id}
              scenario={scenario}
              amountText={amountText}
              text={text.saved}
              isArabic={isArabic}
              loadLinkTo="/manual#workspace-scenarios"
            />
          );
        })}
      </div>
    );

  const shortcutsContent = (
    <div className={`space-y-3 text-sm text-slate-600 ${isArabic ? "text-right" : "text-left"}`}>
      {sidebarLeftText.features
        .filter((feature) => feature.id !== "workspace-scenarios")
        .map((feature) => (
          <Button
            key={feature.id}
            type="button"
            variant="outline"
            onClick={() => handleFeatureNavigate(feature.id)}
            className={`h-auto w-full flex-col items-start justify-start whitespace-normal rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-800 hover:border-blue-200 hover:bg-white ${isArabic ? "text-right" : "text-left"}`}
          >
            <div className="w-full text-sm">{feature.title}</div>
            <p className="mt-1 w-full text-xs font-normal text-slate-600">{feature.description}</p>
          </Button>
        ))}
    </div>
  );

  const tabs = [
    { key: "summary", label: sidebarText.tabSummary, content: summaryContent },
    { key: "actions", label: sidebarText.tabActions, content: actionsContent },
    { key: "scenarios", label: sidebarText.tabScenarios, content: scenariosContent },
    { key: "shortcuts", label: sidebarText.tabShortcuts, content: shortcutsContent },
  ];


  return (
    <WorkspaceLayout
      tabs={tabs}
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
    </WorkspaceLayout>
  );
};

export default UploadPage;
