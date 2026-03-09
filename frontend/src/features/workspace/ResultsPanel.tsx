import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatAmount } from "@/utils/finance";

type ResultsText = {
  title: string;
  exportCsv: string;
  exporting: string;
  saveScenario: string;
  introIdle: string;
  introEmpty: string;
  introFoundSingle: string;
  introFoundPlural: string;
  combinationLabelPrefix: string;
  totalLabel: string;
  noResultsHelp: string;
};

type ResultsPanelProps = {
  text: ResultsText;
  combinationCount: number | null;
  results: string[][];
  invoiceAmountsById: Record<string, number>;
  isExporting: boolean;
  canExport: boolean;
  canSaveScenario: boolean;
  onExport: () => void;
  onSaveScenario: () => void;
  alternateAction: {
    to: string;
    label: string;
  };
};

export function ResultsPanel({
  text,
  combinationCount,
  results,
  invoiceAmountsById,
  isExporting,
  canExport,
  canSaveScenario,
  onExport,
  onSaveScenario,
  alternateAction,
}: ResultsPanelProps) {
  const introMessage =
    combinationCount === null && results.length === 0
      ? text.introIdle
      : combinationCount === 0
      ? text.introEmpty
      : (combinationCount ?? 0) === 1
      ? text.introFoundSingle
      : text.introFoundPlural.replace("{{count}}", String(combinationCount));

  return (
    <Card id="workspace-results" className="space-y-0">
      <CardHeader className="space-y-2">
        <CardTitle>{text.title}</CardTitle>
        <p className="text-sm text-slate-500">{introMessage}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1">
          <Button
            type="button"
            onClick={onExport}
            disabled={!canExport}
            className="min-w-0 flex-1 whitespace-nowrap bg-emerald-500 hover:bg-emerald-600"
          >
            {isExporting ? text.exporting : text.exportCsv}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onSaveScenario}
            disabled={!canSaveScenario}
            className="min-w-0 flex-1 whitespace-nowrap"
          >
            {text.saveScenario}
          </Button>
          <Button asChild type="button" variant="outline" className="min-w-0 flex-1 whitespace-nowrap">
            <Link to={alternateAction.to}>{alternateAction.label}</Link>
          </Button>
        </div>

        <div className="space-y-3 lg:max-h-[calc(100vh-19rem)] lg:overflow-y-auto lg:pr-1">
          {results.length > 0 &&
            results.map((combination, index) => (
              <article
                key={index}
                className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-slate-50 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                    {`${text.combinationLabelPrefix} ${index + 1}`}
                  </h3>
                  <span className="text-xs font-medium text-slate-500">
                    {text.totalLabel}{" "}
                    {formatAmount(
                      combination.reduce((sum, id) => sum + (invoiceAmountsById[id] ?? 0), 0)
                    )}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {combination.map((invoiceId, itemIndex) => (
                    <span
                      key={`${index}-${itemIndex}-${invoiceId}`}
                      className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                    >
                      <span className="font-semibold">{invoiceId}</span>
                      <span className="ml-1 text-[11px] text-blue-700/80">
                        {formatAmount(invoiceAmountsById[invoiceId])}
                      </span>
                    </span>
                  ))}
                </div>
              </article>
            ))}

          {results.length === 0 && combinationCount === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              {text.noResultsHelp}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
