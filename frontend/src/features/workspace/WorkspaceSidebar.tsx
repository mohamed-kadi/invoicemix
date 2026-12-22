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

type WorkspaceSidebarProps = {
  tabs: WorkspaceTab[];
  isArabic?: boolean;
};

export function WorkspaceSidebar({
  tabs,
  isArabic = false,
}: WorkspaceSidebarProps) {
  return (
    <div
      className={cn(
        "order-last lg:col-span-2 xl:col-span-1 min-w-0 xl:order-first xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto",
        isArabic ? "text-right" : "text-left"
      )}
    >
        <div className="rounded-2xl border border-slate-200 bg-white p-2">
          <Accordion
            type="multiple"
            className="flex w-full flex-col gap-2"
          >
            {tabs.map((tab) => (
              <AccordionItem
                key={tab.key}
                id={"workspace-" + tab.key}
                value={tab.key}
                className="overflow-hidden rounded-2xl border-0 bg-transparent"
              >
                <AccordionTrigger
                  className={cn(
                    "rounded-2xl bg-slate-50 px-4 py-3 text-sm leading-5 hover:no-underline data-[state=open]:bg-blue-50 data-[state=open]:text-blue-700",
                    isArabic ? "text-right" : "text-left"
                  )}
                >
                  {tab.label}
                </AccordionTrigger>
                <AccordionContent>
                  <Card className="border-slate-200 bg-slate-50/70 shadow-none">
                    <CardContent className="break-words p-2 text-sm text-slate-600">{tab.content}</CardContent>
                  </Card>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
    </div>
  );
}
