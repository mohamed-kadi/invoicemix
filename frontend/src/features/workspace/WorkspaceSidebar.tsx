import { Link, useLocation } from "react-router-dom";
import { ArrowDownToLine, ArrowUpRight, Bookmark, BookmarkPlus, ChartNoAxesColumn, FileSpreadsheet, Keyboard, ListChecks, Zap } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useAppContext } from "@/context/AppContext";
import type { LastRequest, SavedScenario } from "@/types";
import { formatAmount } from "@/utils/finance";
import { ScenarioCard } from "./ScenarioCard";
import { useWorkspaceNavigation } from "./useWorkspaceNavigation";

export type SidebarProps = {
  request: LastRequest | null;
  canSave: boolean;
  canExport: boolean;
  exporting: boolean;
  save: () => void;
  download: () => void;
  activeId?: string | null;
  load?: (scenario: SavedScenario) => void;
  remove?: (id: string) => void;
};

const row = "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-start text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:text-slate-500 disabled:hover:bg-transparent";

export function WorkspaceSidebar({ request, canSave, canExport, exporting, save, download, activeId, load, remove }: SidebarProps) {
  const { translations: t, savedScenarios, setSavedScenarios } = useAppContext();
  const { hash } = useLocation();
  const { handleFeatureNavigate: jump } = useWorkspaceNavigation(hash);
  const s = t.sidebar;
  const SwitchIcon = load ? FileSpreadsheet : Keyboard;
  const range = request?.minInvoices || request?.maxInvoices
    ? `${request.minInvoices ?? 1} – ${request.maxInvoices ?? request.invoices.length}`
    : s.rangeUnset;

  const sections = [
    {
      key: "summary", label: s.tabSummary, icon: ChartNoAxesColumn,
      content: request ? (
        <dl className="space-y-2.5 text-sm">
          <div className="rounded-xl bg-blue-50 px-3 py-2">
            <dt className="text-xs font-medium text-blue-800">{s.targetLabel}</dt>
            <dd className="text-xl font-bold tabular-nums text-blue-950">
              {formatAmount(request.target)}
              {request.tolerance && <span className="text-sm"> ± {formatAmount(request.tolerance)}</span>}
            </dd>
          </div>
          {[[s.invoiceCountLabel, request.invoices.length], [s.rangeLabel, range],
            [s.requiredLabel, request.requiredInvoiceIds.join(", ") || s.requiredEmpty]].map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-x-3 px-1">
              <dt className="text-slate-600">{label}</dt>
              <dd className="font-semibold text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>
      ) : <p className="px-1 text-sm leading-6 text-slate-600">{s.lastRunEmpty}</p>,
    },
    {
      key: "actions", label: s.tabActions, icon: Zap,
      content: (
        <>
          <Link className={row} to={load ? "/upload#workspace-primary" : "/manual#workspace-primary"}>
            <SwitchIcon size={16} aria-hidden />{load ? t.excelForm.title : t.manualForm.title}
          </Link>
          <button type="button" className={row} disabled={!canSave} onClick={save}>
            <BookmarkPlus size={16} aria-hidden />{t.results.saveScenario}
          </button>
          <button type="button" className={row} disabled={!canExport} onClick={download}>
            <ArrowDownToLine size={16} aria-hidden />{exporting ? t.results.exporting : t.results.exportCsv}
          </button>
        </>
      ),
    },
    {
      key: "scenarios", label: s.tabScenarios, icon: Bookmark,
      content: savedScenarios.length ? (
        <ul className="divide-y divide-slate-200">
          {savedScenarios.map(scenario => (
            <ScenarioCard key={scenario.id} scenario={scenario} active={activeId === scenario.id}
              onLoad={load && (() => { load(scenario); jump("workspace-primary"); })}
              onDelete={() => {
                if (remove) remove(scenario.id);
                else setSavedScenarios(savedScenarios.filter(item => item.id !== scenario.id));
              }} />
          ))}
        </ul>
      ) : <p className="px-1 text-sm leading-6 text-slate-600">{t.saved.empty}</p>,
    },
    {
      key: "shortcuts", label: s.tabShortcuts, icon: ListChecks,
      content: t.sidebarLeft.features.map(feature => (
        <button key={feature.id} type="button" className={row + " justify-between"} onClick={() => jump(feature.id)}>
          {feature.title}<ArrowUpRight size={16} aria-hidden className="text-blue-700 rtl:-scale-x-100" />
        </button>
      )),
    },
  ];

  return (
    <aside aria-label={s.tools} className="order-last min-w-0 lg:col-span-2 xl:order-first xl:sticky xl:top-20 xl:col-span-1 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto">
      <Accordion type="multiple" defaultValue={hash === "#workspace-scenarios" ? ["scenarios"] : ["summary"]}
        className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-2 shadow-sm [overflow-wrap:anywhere]">
        {sections.map(({ key, label, icon: Icon, content }) => (
          <AccordionItem key={key} id={"workspace-" + key} value={key} className="rounded-none border-0 bg-transparent py-1.5">
            <AccordionTrigger className="gap-2 rounded-xl px-2 py-2.5 text-start hover:bg-slate-50 hover:no-underline data-[state=open]:bg-blue-50 data-[state=open]:text-blue-800">
              <Icon size={17} aria-hidden className="shrink-0 text-blue-700" />
              <span className="min-w-0 flex-1">{label}</span>
              {key === "scenarios" && <span className="rounded-md bg-slate-100 px-2 text-xs leading-5 text-slate-700">{savedScenarios.length}</span>}
            </AccordionTrigger>
            <AccordionContent className="[&>div]:px-2 [&>div]:pb-2 [&>div]:pt-2">{content}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </aside>
  );
}
