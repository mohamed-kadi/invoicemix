import type { ReactNode } from "react";
import { useAppContext } from "@/context/AppContext";
import { WorkspaceSidebar, type WorkspaceTab } from "./WorkspaceSidebar";

type WorkspaceLayoutProps = {
  tabs: WorkspaceTab[];
  children: ReactNode;
  results: ReactNode;
};

export function WorkspaceLayout({ tabs, children, results }: WorkspaceLayoutProps) {
  const { isArabic } = useAppContext();

  return (
    <div className="page-frame grid grid-cols-1 items-start gap-4 py-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[244px_minmax(0,1fr)_340px]">
      <div className="min-w-0">{children}</div>
      <aside aria-labelledby="results-title" className="min-w-0 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto">
        {results}
      </aside>
      <WorkspaceSidebar tabs={tabs} isArabic={isArabic} />
    </div>
  );
}
