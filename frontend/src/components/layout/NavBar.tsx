import { Globe, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import brandLogo from "@/assets/invoicemix-logo.svg";
import { AuthDialog } from "@/components/layout/AuthDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { clearSession, loadSession, type SessionUser } from "@/utils/auth";
import { useAppContext } from "@/context/AppContext";
import type { Language } from "@/types";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { path: "/", labelKey: "home" as const },
  { path: "/manual", labelKey: "manual" as const },
  { path: "/upload", labelKey: "upload" as const },
  { path: "/about", labelKey: "about" as const },
  { path: "/tips", labelKey: "tips" as const },
];

const LANGUAGE_CODES: Language[] = ["en", "fr", "ar"];

type AuthMode = "sign-in" | "sign-up" | null;

export function NavBar() {
  const { translations, language, setLanguage, isArabic } = useAppContext();
  const location = useLocation();
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(() => loadSession());

  const currentPath = location.pathname;
  const text = translations.nav;
  const hasDesktopRail = currentPath === "/manual" || currentPath === "/upload";

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAuthMode(null);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSignOut = () => {
    clearSession();
    setSessionUser(null);
  };

  return (
    <>
      <nav className="sticky top-0 z-30 border-b border-white/70 bg-white/85 backdrop-blur-xl">
        <div
          className={cn(
            "mx-0 w-full px-4 sm:px-6",
            hasDesktopRail ? "lg:px-0" : "max-w-[1320px] lg:px-4"
          )}
        >
          <div
            className={cn(
              "flex h-16 items-center justify-between gap-3",
              isArabic && "flex-row-reverse",
              hasDesktopRail && "lg:grid lg:grid-cols-[252px_minmax(0,1fr)_auto] lg:gap-0"
            )}
          >
            <div
              className={cn(
                "flex items-center",
                isArabic ? "justify-end" : "justify-start",
                hasDesktopRail && "lg:h-16 lg:px-3"
              )}
            >
              <Link
                to="/"
                className={cn(
                  "inline-flex items-center gap-3 rounded-2xl px-2 py-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]",
                  hasDesktopRail && "lg:w-full lg:px-3"
                )}
                aria-label={translations.header.homeLinkAria}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-[0_10px_25px_rgba(37,99,235,0.15)] ring-1 ring-blue-100">
                  <img src={brandLogo} alt="InvoiceMix logo" className="h-6 w-6" />
                </span>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold tracking-[0.35em] text-blue-600">
                    INVOICEMIX
                  </p>
                  <p className="text-xs text-slate-500">Finance workflow studio</p>
                </div>
              </Link>
            </div>

            <div
              className={cn(
                "flex flex-wrap items-center gap-1 sm:gap-2",
                isArabic ? "justify-end text-right" : "justify-start",
                hasDesktopRail && "lg:col-start-2 lg:pl-6"
              )}
            >
              {NAV_ITEMS.map((item) => (
                <Button
                  key={item.path}
                  asChild
                  variant={currentPath === item.path ? "secondary" : "ghost"}
                  size="sm"
                  className={cn(
                    "rounded-full px-4",
                    currentPath === item.path &&
                      "bg-blue-50 text-blue-700 ring-1 ring-blue-100"
                  )}
                >
                  <Link to={item.path} aria-current={currentPath === item.path ? "page" : undefined}>
                    {text[item.labelKey]}
                  </Link>
                </Button>
              ))}
            </div>

            <div
              className={cn(
                "flex items-center gap-2",
                hasDesktopRail && "lg:col-start-3 lg:pr-4"
              )}
            >
              {sessionUser ? (
                <>
                  <Badge variant="secondary" className="hidden normal-case tracking-normal sm:inline-flex">
                    {sessionUser.name}
                  </Badge>
                  <Button type="button" variant="outline" size="sm" onClick={handleSignOut}>
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Button type="button" variant="outline" size="sm" onClick={() => setAuthMode("sign-in")}>
                    Sign in
                  </Button>
                  <Button type="button" size="sm" onClick={() => setAuthMode("sign-up")}>
                    Sign up
                  </Button>
                </>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={translations.languageSelectorAria}
                    className="rounded-full"
                  >
                    <Globe className="h-4 w-4" />
                    <span className="sr-only">{text.languageLabel}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {LANGUAGE_CODES.map((code) => (
                    <DropdownMenuCheckboxItem
                      key={code}
                      checked={language === code}
                      onCheckedChange={() => setLanguage(code)}
                    >
                      {translations.languages[code]}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </nav>
      <AuthDialog mode={authMode} onModeChange={setAuthMode} onSuccess={setSessionUser} />
    </>
  );
}
