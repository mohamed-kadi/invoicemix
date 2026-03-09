import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

export type WorkspaceTab = {
  key: string;
  label: string;
  content: React.ReactNode;
};

export type MobileSection = {
  title: string;
  content: React.ReactNode;
};

type WorkspaceSidebarProps = {
  tabs: WorkspaceTab[];
  mobileSections: MobileSection[];
  isArabic?: boolean;
};

export function WorkspaceSidebar({
  tabs,
  mobileSections,
  isArabic = false,
}: WorkspaceSidebarProps) {
  return (
    <aside
      className={cn(
        "flex flex-col gap-6 lg:fixed lg:bottom-0 lg:left-0 lg:top-16 lg:z-20 lg:w-[252px] lg:overflow-y-auto lg:border-r lg:border-white/70 lg:bg-white/80 lg:px-3 lg:pb-5 lg:pt-4 lg:backdrop-blur-sm",
        isArabic ? "text-right" : "text-left"
      )}
    >
      <div className="hidden w-full lg:block">
        <div className="rounded-3xl bg-slate-100/80 p-3">
          <Accordion
            type="single"
            collapsible
            defaultValue={tabs[0]?.key}
            className="flex w-full flex-col gap-2"
          >
            {tabs.map((tab) => (
              <AccordionItem
                key={tab.key}
                value={tab.key}
                className="overflow-hidden rounded-2xl border-0 bg-transparent"
              >
                <AccordionTrigger
                  className={cn(
                    "rounded-2xl bg-transparent px-4 py-3 text-sm leading-5 hover:no-underline data-[state=open]:bg-blue-50 data-[state=open]:text-blue-700",
                    isArabic ? "text-right" : "text-left"
                  )}
                >
                  {tab.label}
                </AccordionTrigger>
                <AccordionContent>
                  <Card className="border-slate-200 bg-slate-50/70 shadow-none">
                    <CardContent className="p-4 text-sm text-slate-600">{tab.content}</CardContent>
                  </Card>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>

      <div className="space-y-4 lg:hidden">
        {mobileSections.map((section) => (
          <Card key={section.title}>
            <CardContent className="p-6">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {section.title}
              </h2>
              <div className="mt-3">{section.content}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </aside>
  );
}
