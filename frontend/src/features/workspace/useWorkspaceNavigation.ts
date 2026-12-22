import { useCallback, useEffect } from "react";

export function useWorkspaceNavigation(hash: string) {
  const handleFeatureNavigate = useCallback(
    (targetId: string, behavior: ScrollBehavior = "smooth") => {
      if (typeof document === "undefined") {
        return;
      }

      const element = document.getElementById(targetId);
      if (!element) {
        return;
      }

      const trigger = element.querySelector<HTMLButtonElement>("h2 button[aria-expanded]");
      if (trigger?.getAttribute("aria-expanded") === "false") trigger.click();
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : behavior });

      const destination = trigger ?? element.querySelector<HTMLElement>("input, #results-title");
      destination?.focus({ preventScroll: true });
    },
    []
  );

  useEffect(() => {
    if (!hash) {
      return;
    }

    const targetId = hash.replace("#", "");
    if (!targetId.startsWith("workspace-")) {
      return;
    }

    const timer = window.setTimeout(() => {
      handleFeatureNavigate(targetId, "auto");
    }, 0);

    return () => window.clearTimeout(timer);
  }, [hash, handleFeatureNavigate]);

  return { handleFeatureNavigate };
}
