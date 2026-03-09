import { Link } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
  navigationActions: Array<
    | {
        label: string;
        to: string;
        className?: string;
      }
    | {
        label: string;
        onClick: () => void;
        className?: string;
      }
  >;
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
  navigationActions,
}: ResultsPanelProps) {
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
      <CardHeader className="space-y-2">
        <CardTitle>{text.title}</CardTitle>
        <p className="text-sm text-slate-500">{introMessage}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {navigationActions.map((action) =>
            "to" in action ? (
              <Button
                key={action.label}
                asChild
                type="button"
                variant="outline"
                className={action.className ?? actionButtonClass}
              >
                <Link to={action.to}>{action.label}</Link>
              </Button>
            ) : (
              <Button
                key={action.label}
                type="button"
                variant="outline"
                onClick={action.onClick}
                className={action.className ?? actionButtonClass}
              >
                {action.label}
              </Button>
            )
          )}
          <Button
            type="button"
            onClick={onExport}
            disabled={!canExport}
            className={`${actionButtonClass} bg-emerald-500 hover:bg-emerald-600`}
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
        </div>

        <div className="space-y-3 lg:max-h-[calc(100vh-19rem)] lg:overflow-y-auto lg:pr-1">
          {results.length > 0 &&
            results.map((combination, index) => (
              <Card
                key={index}
                className="rounded-2xl border-slate-200 bg-gradient-to-br from-white via-white to-slate-50 shadow-sm"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Badge className="tracking-[0.18em]">
                      {`${text.combinationLabelPrefix} ${index + 1}`}
                    </Badge>
                    <Badge variant="secondary" className="normal-case tracking-normal">
                      {text.totalLabel}{" "}
                      {formatAmount(
                        combination.reduce((sum, id) => sum + (invoiceAmountsById[id] ?? 0), 0)
                      )}
                    </Badge>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {combination.map((invoiceId, itemIndex) => (
                      <Badge
                        key={`${index}-${itemIndex}-${invoiceId}`}
                        variant="secondary"
                        className="gap-1.5 border-blue-100 bg-blue-50 px-2.5 py-1 normal-case tracking-normal text-blue-700"
                      >
                        <span className="font-semibold">{invoiceId}</span>
                        <span className="text-[11px] text-blue-700/80">
                          {formatAmount(invoiceAmountsById[invoiceId])}
                        </span>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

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
