import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContext } from "@/context/AppContext";
import { ExcelUploadForm } from "@/features/upload/ExcelUploadForm";
import { useUploadWorkspace } from "@/features/upload/useUploadWorkspace";
import { ResultsPanel } from "@/features/workspace/ResultsPanel";
import { WorkspaceSidebar } from "@/features/workspace/WorkspaceSidebar";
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
  const navText = translations.nav;

  const {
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
        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {sidebarText.targetLabel}
        </dt>
        <dd className="text-sm font-semibold text-slate-900">{targetDisplay}</dd>
      </div>
      <div className={`flex items-baseline justify-between gap-3 ${isArabic ? "flex-row-reverse" : ""}`}>
        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {sidebarText.invoiceCountLabel}
        </dt>
        <dd className="text-sm font-semibold text-slate-900">{invoiceCountDisplay}</dd>
      </div>
      <div className={`flex items-baseline justify-between gap-3 ${isArabic ? "flex-row-reverse" : ""}`}>
        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {sidebarText.rangeLabel}
        </dt>
        <dd className="text-sm font-semibold text-slate-900">{rangeDisplay}</dd>
      </div>
      <div className={`flex flex-col gap-1 ${isArabic ? "items-end" : ""}`}>
        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {sidebarText.requiredLabel}
        </dt>
        <dd className="text-sm font-medium text-slate-900">{requiredDisplay}</dd>
      </div>
    </dl>
  ) : (
    <p className="text-sm text-slate-500">{sidebarText.lastRunEmpty}</p>
  );

  const actionsContent = (
    <div className={`flex flex-col gap-3 ${isArabic ? "items-stretch text-right" : "text-left"}`}>
      <Button type="button" onClick={() => handleFeatureNavigate("workspace-primary")}>
        {text.excelForm.title}
      </Button>
      <Button
        type="button"
        onClick={handleExport}
        disabled={!canExport}
        className="bg-emerald-500 hover:bg-emerald-600"
      >
        {isExporting ? text.results.exporting : text.results.exportCsv}
      </Button>
      <Button type="button" variant="outline" onClick={handleSaveScenario} disabled={!canSaveScenario}>
        {text.results.saveScenario}
      </Button>
      <Button asChild type="button" variant="outline">
        <Link to="/#workspace-primary">{text.manualForm.title}</Link>
      </Button>
    </div>
  );

  const scenariosContent =
    savedScenarios.length === 0 ? (
      <p className="text-sm text-slate-500">{text.saved.empty}</p>
    ) : (
      <div className="space-y-3">
        {savedScenarios.slice(0, 6).map((scenario) => {
          const amountText = formatAmount(Number(scenario.target));
          return (
            <article
              key={scenario.id}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
            >
              <p className="text-sm font-semibold text-slate-900">{scenario.name}</p>
              <p className="mt-1 text-xs text-slate-500">
                {(scenario.invoices.length === 1
                  ? text.saved.cardSummarySingle
                  : text.saved.cardSummaryPlural
                )
                  .replace("{{amount}}", amountText)
                  .replace("{{count}}", String(scenario.invoices.length))}
              </p>
              {(scenario.requiredInvoiceIds ?? []).length > 0 && (
                <p className="mt-1 text-xs text-slate-500">
                  {text.saved.requiresPrefix}
                  {scenario.requiredInvoiceIds.join(", ")}
                </p>
              )}
              <Button asChild type="button" variant="outline" size="sm" className="mt-3">
                <Link to="/#workspace-primary">{text.saved.load}</Link>
              </Button>
            </article>
          );
        })}
      </div>
    );

  const shortcutsContent = (
    <div className={`space-y-3 text-sm text-slate-600 ${isArabic ? "text-right" : "text-left"}`}>
      {sidebarLeftText.features.map((feature) => (
        <button
          key={feature.id}
          type="button"
          onClick={() => handleFeatureNavigate(feature.id)}
          className={`w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-800 transition hover:border-blue-200 hover:bg-white ${isArabic ? "text-right" : "text-left"}`}
        >
          <div className="text-sm">{feature.title}</div>
          <p className="mt-1 text-xs font-normal text-slate-500">{feature.description}</p>
        </button>
      ))}
    </div>
  );

  const tabs = [
    { key: "summary", label: sidebarText.tabSummary, content: summaryContent },
    { key: "actions", label: sidebarText.tabActions, content: actionsContent },
    { key: "scenarios", label: sidebarText.tabScenarios, content: scenariosContent },
    { key: "shortcuts", label: sidebarText.tabShortcuts, content: shortcutsContent },
  ];

  const mobileSections = [
    { title: sidebarText.lastRunTitle, content: summaryContent },
    { title: sidebarText.quickActionsTitle, content: actionsContent },
    { title: sidebarText.tabShortcuts, content: shortcutsContent },
  ];

  return (
    <div className="mx-0 w-full px-4 py-4 sm:px-6 sm:py-5 lg:ml-[252px] lg:w-[calc(100%-252px)] lg:px-4">
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-4">
        <WorkspaceSidebar tabs={tabs} mobileSections={mobileSections} isArabic={isArabic} />

        <div data-workspace-scroll="true" className={`space-y-6 ${isArabic ? "text-right" : ""} lg:col-start-1 lg:pr-1`}>
          <ExcelUploadForm
            text={text.excelForm}
            optionalPlaceholder={text.manualForm.optionalPlaceholder}
            excelTarget={excelTarget}
            excelMinInvoices={excelMinInvoices}
            excelMaxInvoices={excelMaxInvoices}
            excelRequiredIds={excelRequiredIds}
            excelFile={excelFile}
            excelError={excelError}
            excelLoading={excelLoading}
            onSubmit={handleExcelSubmit}
            onTargetChange={setExcelTarget}
            onMinChange={setExcelMinInvoices}
            onMaxChange={setExcelMaxInvoices}
            onRequiredIdsChange={setExcelRequiredIds}
            onFileChange={handleExcelFileChange}
          />

          <Card id="workspace-scenarios">
            <CardHeader>
              <CardTitle>{text.saved.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-500">{sidebarText.savedCta}</p>
              <Button asChild type="button" variant="outline" className="mt-4">
                <Link to="/#workspace-primary">{navText.features}</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <aside className="lg:col-start-2 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
          <ResultsPanel
            text={text.results}
            combinationCount={combinationCount}
            results={results}
            invoiceAmountsById={invoiceAmountsById}
            isExporting={isExporting}
            canExport={canExport}
            canSaveScenario={canSaveScenario}
            onExport={handleExport}
            onSaveScenario={handleSaveScenario}
            alternateAction={{ to: "/#workspace-primary", label: text.manualForm.title }}
          />
        </aside>
      </div>
    </div>
  );
};

export default UploadPage;
