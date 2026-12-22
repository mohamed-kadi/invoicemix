import { Globe } from "lucide-react";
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
  return (
    <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="page-frame flex h-16 items-center justify-between gap-1">
        <Link to="/" aria-label={text.header.homeLinkAria} className="flex items-center gap-2">
          <img src={brandLogo} alt="" className="size-7 shrink-0" />
          <span className="hidden text-lg font-bold text-blue-700 sm:block">InvoiceMix</span>
        </Link>
        <div className="flex items-center gap-1">
          {routes.map(([path, key]) => (
            <NavLink key={path} to={path} end className={({ isActive }) => cn(
              "rounded-lg px-1 py-3 text-xs font-semibold sm:px-4 sm:text-sm",
              isActive ? "bg-blue-50 text-blue-800 underline decoration-2 underline-offset-4" : "text-slate-600 hover:bg-slate-100"
            )}>
              {text.nav[key]}
            </NavLink>
          ))}
        </div>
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
      </div>
    </nav>
  );
}
