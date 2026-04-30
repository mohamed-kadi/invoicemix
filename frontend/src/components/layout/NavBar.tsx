import { Globe, LogOut, Menu, X } from "lucide-react";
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
  DropdownMenuItem,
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const currentPath = location.pathname;
  const text = translations.nav;
  const hasDesktopRail = currentPath === "/manual" || currentPath === "/upload";

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAuthMode(null);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [currentPath]);

  const handleSignOut = () => {
    clearSession();
    setSessionUser(null);
    setIsMobileMenuOpen(false);
  };

  const openAuthDialog = (mode: Exclude<AuthMode, null>) => {
    setAuthMode(mode);
    setIsMobileMenuOpen(false);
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
                "hidden flex-wrap items-center gap-1 sm:gap-2 md:flex",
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
              <div className="hidden items-center gap-2 md:flex">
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
                    <Button type="button" variant="outline" size="sm" onClick={() => openAuthDialog("sign-in")}>
                      Sign in
                    </Button>
                    <Button type="button" size="sm" onClick={() => openAuthDialog("sign-up")}>
                      Sign up
                    </Button>
                  </>
                )}
              </div>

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

              <DropdownMenu open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={isMobileMenuOpen ? text.closeMenuLabel : text.openMenuLabel}
                    aria-expanded={isMobileMenuOpen}
                    className="rounded-full md:hidden"
                  >
                    {isMobileMenuOpen ? (
                      <X className="h-4 w-4" />
                    ) : (
                      <Menu className="h-4 w-4" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align={isArabic ? "start" : "end"}
                  className="w-[min(calc(100vw-2rem),18rem)] p-2 md:hidden"
                >
                  <div className="grid gap-1">
                    {NAV_ITEMS.map((item) => (
                      <DropdownMenuItem
                        key={`mobile-${item.path}`}
                        asChild
                        className={cn(
                          "h-10 cursor-pointer rounded-xl px-3 font-medium",
                          currentPath === item.path &&
                            "bg-blue-50 text-blue-700 focus:bg-blue-50 focus:text-blue-700"
                        )}
                      >
                        <Link
                          to={item.path}
                          aria-current={currentPath === item.path ? "page" : undefined}
                        >
                          {text[item.labelKey]}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </div>

                  <div className="mt-2 border-t border-slate-100 pt-2">
                    {sessionUser ? (
                      <div className="grid gap-2">
                        <p className="truncate px-3 text-sm font-semibold text-slate-700">
                          {sessionUser.name}
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleSignOut}
                          className="w-full justify-start rounded-xl"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Sign out
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openAuthDialog("sign-in")}
                          className="rounded-xl"
                        >
                          Sign in
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => openAuthDialog("sign-up")}
                          className="rounded-xl"
                        >
                          Sign up
                        </Button>
                      </div>
                    )}
                  </div>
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
