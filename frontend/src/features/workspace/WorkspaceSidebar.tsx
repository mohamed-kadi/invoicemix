import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  const [activeTab, setActiveTab] = useState<string | null>(tabs[0]?.key ?? null);

  return (
    <aside
      className={cn(
        "flex flex-col gap-6 lg:fixed lg:bottom-0 lg:left-0 lg:top-16 lg:z-20 lg:w-[252px] lg:overflow-y-auto lg:border-r lg:border-white/70 lg:bg-white/80 lg:px-3 lg:pb-5 lg:pt-4 lg:backdrop-blur-sm",
        isArabic ? "text-right" : "text-left"
      )}
    >
      <div className="hidden w-full lg:block">
        <nav className="flex w-full flex-col gap-4">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <div key={tab.key} className="w-full">
                <Button
                  type="button"
                  variant={isActive ? "secondary" : "ghost"}
                  onClick={() => setActiveTab((prev) => (prev === tab.key ? null : tab.key))}
                  className={cn(
                    "w-full justify-start rounded-full px-4 py-2.5 text-sm",
                    isActive && "bg-blue-50 text-blue-700 ring-1 ring-blue-100"
                  )}
                >
                  {tab.label}
                </Button>
                {isActive && (
                  <Card className="mt-2 border-slate-200 bg-slate-50/70 shadow-none">
                    <CardContent className="p-4 text-sm text-slate-600">{tab.content}</CardContent>
                  </Card>
                )}
              </div>
            );
          })}
        </nav>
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
