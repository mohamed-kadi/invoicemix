import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Trash2 } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { formatAmount } from "@/utils/finance";
import type { SavedScenario } from "@/types";

type Props = {
  scenario: SavedScenario;
  active: boolean;
  onLoad?: () => void;
  onDelete: () => void;
};

export function ScenarioCard({ scenario, active, onLoad, onDelete }: Props) {
  const { translations: { saved, cancel } } = useAppContext();
  const [confirm, setConfirm] = useState(false);
  const summary = scenario.invoices.length === 1 ? saved.cardSummarySingle : saved.cardSummaryPlural;
  const action = "inline-flex min-h-8 items-center rounded-lg px-2 text-xs font-semibold";
  const loadStyle = action + " bg-blue-50 text-blue-800 hover:bg-blue-100";
  return (
    <li className="space-y-1 px-1 py-3 first:pt-1 last:pb-0">
      <p className="font-semibold text-slate-950">
        {active && <CheckCircle2 className="me-1 inline size-4 text-emerald-700" aria-label={saved.active} />}
        {scenario.name}
      </p>
      <p className="text-xs leading-5 text-slate-600">
        {summary.replace("{{amount}}", formatAmount(scenario.target)).replace("{{count}}", String(scenario.invoices.length))}
      </p>
      {scenario.requiredInvoiceIds.length > 0 && (
        <p className="text-xs text-slate-600">{saved.requiresPrefix}{scenario.requiredInvoiceIds.join(", ")}</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-1 pt-1">
        {confirm ? (
          <>
            <button type="button" className={action + " bg-red-700 text-white"} onClick={onDelete}>{saved.delete}</button>
            <button type="button" className={action + " text-slate-700"} onClick={() => setConfirm(false)}>{cancel}</button>
          </>
        ) : (
          <>
            {onLoad ? <button className={loadStyle} type="button" onClick={onLoad}>{saved.load}</button> :
              <Link className={loadStyle} to="/manual#workspace-primary" state={{ scenarioId: scenario.id }}>{saved.load}</Link>}
            <button type="button" className={action + " text-slate-600 hover:bg-red-50 hover:text-red-700"}
              aria-label={saved.delete + " " + scenario.name} onClick={() => setConfirm(true)}>
              <Trash2 size={15} aria-hidden />
            </button>
          </>
        )}
      </div>
    </li>
  );
}
