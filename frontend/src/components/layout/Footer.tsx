import { useLocation } from "react-router-dom";
import { useAppContext } from "@/context/AppContext";
import { cn } from "@/lib/utils";

export function Footer() {
  const { translations, isArabic } = useAppContext();
  const location = useLocation();
  const footer = translations.footer;
  const year = new Date().getFullYear();
  const normalizedPath = location.pathname.replace(/\/+$/, "") || "/";
  const hasDesktopRail = normalizedPath === "/manual" || normalizedPath === "/upload";

  return (
    <footer className="border-t border-white/70 bg-white/70 backdrop-blur-sm">
      <div
        className={cn(
          "mx-0 flex w-full flex-col gap-3 px-4 py-5 text-center sm:px-6 md:flex-row md:items-center md:justify-between lg:px-4",
          hasDesktopRail ? "lg:ml-[252px] lg:w-[calc(100%-252px)]" : "max-w-[1320px]",
          isArabic ? "md:flex-row-reverse md:text-right" : "md:text-left"
        )}
      >
        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-700">{footer.tagline}</p>
          <p className="text-xs text-slate-400">
            {footer.copyright.replace("{{year}}", String(year))}
          </p>
        </div>
      </div>
    </footer>
  );
}
