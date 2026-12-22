import type { ReactNode } from "react";
import { WorkspaceSidebar, type SidebarProps } from "./WorkspaceSidebar";

type WorkspaceLayoutProps = {
  sidebar: SidebarProps;
  children: ReactNode;
  results: ReactNode;
};

export function WorkspaceLayout({ sidebar, children, results }: WorkspaceLayoutProps) {
  return (
    <div className="page-frame grid grid-cols-1 items-start gap-4 py-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[272px_minmax(0,1fr)_340px]">
      <div className="min-w-0">{children}</div>
      <aside aria-labelledby="results-title" className="min-w-0 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto">
        {results}
      </aside>
      <WorkspaceSidebar {...sidebar} />
    </div>
  );
}
