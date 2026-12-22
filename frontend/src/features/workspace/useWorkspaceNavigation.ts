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

      const trigger = element.querySelector<HTMLButtonElement>("button[aria-expanded='false']");
      if (targetId === "workspace-scenarios") trigger?.click();
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : behavior });

      const firstInput = element.querySelector("input, textarea, select");
      if (firstInput instanceof HTMLElement) {
        window.setTimeout(
          () => firstInput.focus({ preventScroll: true }),
          behavior === "smooth" ? 260 : 0
        );
      }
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
