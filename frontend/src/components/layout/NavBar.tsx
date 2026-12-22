import { accounts } from "@/features/accounts/copy";
import { Globe, CircleUserRound } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import brandLogo from "@/assets/invoicemix-logo.svg";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppContext } from "@/context/AppContext";
import { cn } from "@/lib/utils";

const routes = [["/", "home"], ["/manual", "manual"], ["/upload", "upload"]] as const;

export function NavBar() {
  const { translations: text, language, setLanguage } = useAppContext();
  const account = accounts[language];
  return (
    <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="page-frame flex h-16 items-center justify-between gap-1">
        <Link to="/" aria-label={text.header.homeLinkAria} className="flex items-center gap-2">
          <img src={brandLogo} alt="" className="size-6 shrink-0 sm:size-7" />
          <span className="hidden text-lg font-bold text-blue-700 lg:block">InvoiceMix</span>
        </Link>
        <div className="flex min-w-0 items-center gap-1 [overflow-wrap:anywhere]">
          {routes.map(([path, key]) => (
            <NavLink key={path} to={path} end className={({ isActive }) => cn(
              "rounded-lg px-0.5 py-3 text-xs font-semibold md:px-3 md:text-sm",
              key === "home" && "hidden min-[400px]:block",
              isActive ? "bg-blue-50 text-blue-800 underline decoration-2 underline-offset-4" : "text-slate-600 hover:bg-slate-100"
            )}>
              {text.nav[key]}
            </NavLink>
          ))}
          <NavLink to="/plans" className="hidden rounded-lg px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 aria-[current=page]:bg-blue-50 aria-[current=page]:text-blue-800 md:block">
            {account.plans}
          </NavLink>
        </div>
        <div className="flex items-center gap-1 md:gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" aria-label={text.languageSelectorAria} className="px-1 sm:px-2">
                <Globe className="size-4" />
                <span className="hidden uppercase sm:inline">{language}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(["en", "fr", "ar"] as const).map(code => (
                <DropdownMenuCheckboxItem key={code} checked={language === code}
                  onCheckedChange={() => setLanguage(code)}>
                  {text.languages[code]}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Link to="/sign-in" aria-label={account.signIn} className="rounded-lg p-1 text-sm font-semibold text-slate-700 hover:bg-slate-100 md:p-2">
            <CircleUserRound aria-hidden className="size-5 md:hidden" />
            <span className="hidden md:inline">{account.signIn}</span>
          </Link>
          <Button asChild size="sm" className="hidden md:inline-flex">
            <Link to="/sign-up">{account.signUp}</Link>
          </Button>
        </div>
      </div>
    </nav>
  );
}
