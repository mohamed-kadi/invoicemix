import { Globe, LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import brandLogo from "@/assets/invoicemix-logo.svg";
import { AuthDialog } from "@/components/layout/AuthDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { clearSession, loadSession, type SessionUser } from "@/utils/auth";
import { useAppContext } from "@/context/AppContext";
import type { Language } from "@/types";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { path: "/", labelKey: "features" as const },
  { path: "/upload", labelKey: "upload" as const },
  { path: "/about", labelKey: "about" as const },
  { path: "/tips", labelKey: "tips" as const },
];

const LANGUAGE_CODES: Language[] = ["en", "fr", "ar"];

type AuthMode = "sign-in" | "sign-up" | null;

export function NavBar() {
  const { translations, language, setLanguage, isArabic } = useAppContext();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(() => loadSession());
  const menuRef = useRef<HTMLDivElement>(null);

  const currentPath = location.pathname;
  const text = translations.nav;
  const hasDesktopRail = currentPath === "/" || currentPath === "/upload";

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, language]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setAuthMode(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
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

              <div className="relative" ref={menuRef}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  aria-haspopup="true"
                  aria-expanded={isMenuOpen}
                  aria-label={translations.languageSelectorAria}
                  className="rounded-full"
                >
                  <Globe className="h-4 w-4" />
                  <span className="sr-only">{text.languageLabel}</span>
                </Button>
                {isMenuOpen && (
                  <div
                    className="absolute right-0 z-50 mt-2 min-w-[9rem] overflow-hidden rounded-2xl border border-white/70 bg-white/95 shadow-[0_18px_45px_rgba(15,23,42,0.14)]"
                    role="menu"
                  >
                    {LANGUAGE_CODES.map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setLanguage(code)}
                        className={cn(
                          "flex w-full items-center justify-between px-3 py-2 text-sm transition",
                          language === code
                            ? "bg-blue-600 text-white"
                            : "text-slate-600 hover:bg-slate-100"
                        )}
                        role="menuitem"
                      >
                        <span>{translations.languages[code]}</span>
                        {language === code && <span>•</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
      <AuthDialog mode={authMode} onModeChange={setAuthMode} onSuccess={setSessionUser} />
    </>
  );
}
