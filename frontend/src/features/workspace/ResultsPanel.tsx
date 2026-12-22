import { useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Layers } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatAmount, sumAmounts } from "@/utils/finance";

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
  target?: string;
  tolerance?: string;
  combinationCount: number | null;
  results: string[][];
  invoiceAmountsById: Record<string, string>;
  isExporting: boolean;
  canExport: boolean;
  canSaveScenario: boolean;
  onExport: () => void;
  onSaveScenario: () => void;
  loading: boolean;
  cancelled: boolean;
};

export function ResultsPanel({
  text, target, tolerance,
  combinationCount,
  results,
  invoiceAmountsById,
  isExporting,
  canExport,
  canSaveScenario,
  onExport,
  onSaveScenario,
  loading,
  cancelled,
}: ResultsPanelProps) {
  const { translations } = useAppContext();
  const [visible, setVisible] = useState(25);
  const actionButtonClass =
    "h-auto min-h-11 flex-1 whitespace-normal px-3 py-3 text-center leading-5";

  const introMessage =
    combinationCount === null && results.length === 0
      ? text.introIdle
      : combinationCount === 0
      ? text.introEmpty
      : (combinationCount ?? 0) === 1
      ? text.introFoundSingle
      : text.introFoundPlural.replace("{{count}}", String(combinationCount));

  return (
    <Card
      id="workspace-results"
      className="space-y-0 overflow-hidden border-slate-200 bg-white shadow-none backdrop-blur-none [background-clip:padding-box]"
    >
      <CardHeader className="space-y-2 p-4 sm:p-5">
        <CardTitle id="results-title" tabIndex={-1}>{text.title}</CardTitle>
        <p role="status" className="text-sm text-slate-600">
          {loading ? translations.searching : cancelled ? translations.cancelled : introMessage}
        </p>
        {combinationCount !== null && target && (
          <p className="break-all text-sm font-medium">{translations.sidebar.targetLabel} {formatAmount(target)}
            {tolerance && " ± " + formatAmount(tolerance)}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4 px-4 pb-4 sm:px-5 sm:pb-5">
        {combinationCount !== null && <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            onClick={onExport}
            disabled={!canExport}
            className={`${actionButtonClass} bg-emerald-700 hover:bg-emerald-800`}
          >
            {isExporting ? text.exporting : text.exportCsv}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onSaveScenario}
            disabled={!canSaveScenario}
            className={actionButtonClass}
          >
            {text.saveScenario}
          </Button>
        </div>}

        <div className="space-y-3">
          {results.slice(0, visible).map((combination, index) => {
            const heading = `combination-${index + 1}`;
            const total = sumAmounts(combination.map(id => invoiceAmountsById[id]));
            return (
              <article key={heading} aria-labelledby={heading}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white [overflow-wrap:anywhere]">
                <h3 id={heading} className="flex items-center gap-2 border-b border-blue-100 bg-blue-50 px-3 py-2.5 text-sm font-semibold text-blue-900">
                  <Layers aria-hidden className="size-4 shrink-0 text-blue-700" />
                  {text.combinationLabelPrefix} {index + 1}
                </h3>
                <table aria-labelledby={heading} className="w-full table-fixed text-sm tabular-nums">
                  <thead className="text-xs font-medium text-slate-600">
                    <tr>
                      <th scope="col" className="ps-3 pe-1 pt-3 pb-1 text-start font-medium">{translations.idColumn}</th>
                      <th scope="col" className="ps-1 pe-3 pt-3 pb-1 text-end font-medium">{translations.amountColumn}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {combination.map(id => (
                      <tr key={id}>
                        <th scope="row" className="ps-3 pe-1 py-2 text-start font-normal text-slate-700"><bdi>{id}</bdi></th>
                        <td className="ps-1 pe-3 py-2 text-end font-medium text-slate-950"><bdi>{formatAmount(invoiceAmountsById[id])}</bdi></td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t border-slate-200 bg-slate-50">
                    <tr>
                      <th scope="row" className="ps-3 pe-1 py-2.5 text-start font-semibold text-slate-800">{text.totalLabel}</th>
                      <td className="ps-1 pe-3 py-2.5 text-end font-bold text-emerald-800"><bdi>{formatAmount(total)}</bdi></td>
                    </tr>
                  </tfoot>
                </table>
              </article>
            );
          })}

          {results.length > visible && (
            <Button variant="outline" onClick={() => setVisible(visible + 25)}>
              {translations.more} ({visible} / {results.length})
            </Button>
          )}
          {results.length === 0 && combinationCount === 0 && (
            <Alert>
              <AlertDescription>{text.noResultsHelp}</AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
