import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { ManualEntryForm } from "@/features/manual/ManualEntryForm";
import { useManualWorkspace } from "@/features/manual/useManualWorkspace";
import { ResultsPanel } from "@/features/workspace/ResultsPanel";
import { WorkspaceSidebar } from "@/features/workspace/WorkspaceSidebar";
import { useWorkspaceNavigation } from "@/features/workspace/useWorkspaceNavigation";
import { formatAmount } from "@/utils/finance";

const FeaturesPage = () => {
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

  const {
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
  const targetDisplay = lastManualRequest
    ? formatAmount(lastManualRequest.target)
    : sidebarText.rangeUnset;
  const invoiceCountDisplay = lastManualRequest
    ? String(lastManualRequest.invoices.length)
    : sidebarText.rangeUnset;
  const minInvoicesValue = lastManualRequest?.minInvoices;
  const maxInvoicesValue = lastManualRequest?.maxInvoices;
  const hasRange =
    lastManualRequest &&
    (minInvoicesValue !== undefined || maxInvoicesValue !== undefined);
  const rangeDisplay = hasRange
    ? `${minInvoicesValue ?? "—"} - ${maxInvoicesValue ?? "—"}`
    : sidebarText.rangeUnset;
  const requiredIdsList = lastManualRequest?.requiredInvoiceIds ?? [];
  const requiredDisplay =
    requiredIdsList.length > 0 ? requiredIdsList.join(", ") : sidebarText.requiredEmpty;

  const summaryContent = lastManualRequest ? (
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
        {text.manualForm.title}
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
        <Link to="/upload#workspace-primary">{text.excelForm.title}</Link>
      </Button>
    </div>
  );

  const scenariosContent =
    savedScenarios.length === 0 ? (
      <p id="workspace-scenarios" className="text-sm text-slate-500">
        {text.saved.empty}
      </p>
    ) : (
      <div id="workspace-scenarios" className="space-y-3">
        {savedScenarios.map((scenario) => {
          const amountText = formatAmount(Number(scenario.target));
          const isActiveScenario = activeScenarioId === scenario.id;
          return (
            <div
              key={scenario.id}
              className={`rounded-2xl border bg-slate-50 p-4 shadow-sm transition ${
                isActiveScenario ? "border-blue-300 shadow-blue-100" : "border-slate-200"
              }`}
            >
              <div
                className={`flex flex-col gap-2 ${isArabic ? "text-right" : "text-left"} md:flex-row md:items-center md:justify-between`}
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{scenario.name}</p>
                  <p className="text-xs text-slate-500">
                    {(scenario.invoices.length === 1
                      ? text.saved.cardSummarySingle
                      : text.saved.cardSummaryPlural
                    )
                      .replace("{{amount}}", amountText)
                      .replace("{{count}}", String(scenario.invoices.length))}
                  </p>
                  {isActiveScenario && (
                    <span className="mt-1 inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-700">
                      {text.saved.load}
                    </span>
                  )}
                </div>
                <div className={`flex flex-wrap gap-2 ${isArabic ? "justify-end" : "justify-start"}`}>
                  <Button type="button" variant="outline" size="sm" onClick={() => handleLoadScenario(scenario)}>
                    {text.saved.load}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600"
                    onClick={() => handleDeleteScenario(scenario.id)}
                  >
                    {text.saved.delete}
                  </Button>
                </div>
              </div>
              {(scenario.requiredInvoiceIds ?? []).length > 0 && (
                <p className={`mt-2 text-xs text-slate-500 ${isArabic ? "text-right" : "text-left"}`}>
                  {text.saved.requiresPrefix}
                  {(scenario.requiredInvoiceIds ?? []).join(", ")}
                </p>
              )}
            </div>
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

  const mobileSections = [
    { title: sidebarText.lastRunTitle, content: summaryContent },
    { title: sidebarText.quickActionsTitle, content: actionsContent },
    { title: text.saved.title, content: scenariosContent },
    { title: sidebarText.tabShortcuts, content: shortcutsContent },
  ];

  const tabs = [
    { key: "summary", label: sidebarText.tabSummary, content: summaryContent },
    { key: "actions", label: sidebarText.tabActions, content: actionsContent },
    { key: "scenarios", label: sidebarText.tabScenarios, content: scenariosContent },
    { key: "shortcuts", label: sidebarText.tabShortcuts, content: shortcutsContent },
  ];

  return (
    <div className="mx-0 w-full px-4 py-4 sm:px-6 sm:py-5 lg:ml-[252px] lg:w-[calc(100%-252px)] lg:px-4">
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-4">
        <WorkspaceSidebar tabs={tabs} mobileSections={mobileSections} isArabic={isArabic} />

        <div data-workspace-scroll="true" className={`space-y-6 ${isArabic ? "text-right" : ""} lg:col-start-1 lg:pr-1`}>
          <ManualEntryForm
            text={text.manualForm}
            manualTarget={manualTarget}
            manualMinInvoices={manualMinInvoices}
            manualMaxInvoices={manualMaxInvoices}
            manualRequiredIds={manualRequiredIds}
            invoices={invoices}
            manualError={manualError}
            manualLoading={manualLoading}
            onSubmit={handleManualSubmit}
            onTargetChange={setManualTarget}
            onMinChange={setManualMinInvoices}
            onMaxChange={setManualMaxInvoices}
            onRequiredIdsChange={setManualRequiredIds}
            onInvoiceFieldChange={handleInvoiceFieldChange}
            onAddInvoiceField={addInvoiceField}
            onRemoveInvoiceField={removeInvoiceField}
          />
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
            alternateAction={{ to: "/upload#workspace-primary", label: text.excelForm.title }}
          />
        </aside>
      </div>
    </div>
  );
};

export default FeaturesPage;
