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

      const scrollContainer = element.closest("[data-workspace-scroll='true']");
      const canScrollContainer =
        scrollContainer instanceof HTMLElement &&
        scrollContainer.scrollHeight > scrollContainer.clientHeight + 1;

      if (canScrollContainer && scrollContainer instanceof HTMLElement) {
        const containerRect = scrollContainer.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();
        const nextTop =
          scrollContainer.scrollTop + (elementRect.top - containerRect.top) - 12;
        scrollContainer.scrollTo({ top: Math.max(nextTop, 0), behavior });
      } else {
        const navOffset = 72;
        const nextTop = window.scrollY + element.getBoundingClientRect().top - navOffset;
        window.scrollTo({ top: Math.max(nextTop, 0), behavior });
      }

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
    if (!targetId) {
      return;
    }

    const timer = window.setTimeout(() => {
      handleFeatureNavigate(targetId, "auto");
    }, 0);

    return () => window.clearTimeout(timer);
  }, [hash, handleFeatureNavigate]);

  return { handleFeatureNavigate };
}
