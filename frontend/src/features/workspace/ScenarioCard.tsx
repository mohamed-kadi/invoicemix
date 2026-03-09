import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { SavedScenario } from "@/types";

type ScenarioCardText = {
  cardSummarySingle: string;
  cardSummaryPlural: string;
  requiresPrefix: string;
  load: string;
  delete: string;
};

type ScenarioCardProps = {
  scenario: SavedScenario;
  amountText: string;
  text: ScenarioCardText;
  isActive?: boolean;
  isArabic?: boolean;
  onLoad?: () => void;
  onDelete?: () => void;
  loadLinkTo?: string;
};

export function ScenarioCard({
  scenario,
  amountText,
  text,
  isActive = false,
  isArabic = false,
  onLoad,
  onDelete,
  loadLinkTo,
}: ScenarioCardProps) {
  return (
    <Card
      className={
        isActive
          ? "border-blue-300 bg-slate-50 shadow-sm shadow-blue-100"
          : "border-slate-200 bg-white shadow-sm"
      }
    >
      <CardContent className="p-4">
        <div
          className={`flex flex-col gap-2 ${isArabic ? "text-right" : "text-left"} md:flex-row md:items-center md:justify-between`}
        >
          <div>
            <p className="text-sm font-semibold text-slate-900">{scenario.name}</p>
            <p className="text-xs text-slate-500">
              {(scenario.invoices.length === 1
                ? text.cardSummarySingle
                : text.cardSummaryPlural
              )
                .replace("{{amount}}", amountText)
                .replace("{{count}}", String(scenario.invoices.length))}
            </p>
            {isActive && (
              <Badge variant="secondary" className="mt-2">
                {text.load}
              </Badge>
            )}
          </div>

          <div className={`flex flex-wrap gap-2 ${isArabic ? "justify-end" : "justify-start"}`}>
            {loadLinkTo ? (
              <Button asChild type="button" variant="outline" size="sm">
                <Link to={loadLinkTo}>{text.load}</Link>
              </Button>
            ) : (
              <Button type="button" variant="outline" size="sm" onClick={onLoad}>
                {text.load}
              </Button>
            )}
            {onDelete && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600"
                onClick={onDelete}
              >
                {text.delete}
              </Button>
            )}
          </div>
        </div>

        {(scenario.requiredInvoiceIds ?? []).length > 0 && (
          <p className={`mt-3 text-xs text-slate-500 ${isArabic ? "text-right" : "text-left"}`}>
            {text.requiresPrefix}
            {scenario.requiredInvoiceIds.join(", ")}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
