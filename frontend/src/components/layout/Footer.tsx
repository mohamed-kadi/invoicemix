import { Link } from "react-router-dom";
import { useAppContext } from "@/context/AppContext";
import brandLogo from "@/assets/invoicemix-logo.svg";

export function Footer() {
  const { translations } = useAppContext();
  const footer = translations.footer;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/70 bg-white/70 backdrop-blur-sm">
      <div className="page-frame flex flex-col items-center gap-4 py-5 text-center md:flex-row md:gap-6 md:text-start">
        <Link to="/" aria-label={translations.header.homeLinkAria}
          className="inline-flex shrink-0 items-center gap-2 rounded-md font-bold text-blue-700">
          <img src={brandLogo} alt="" className="size-6" />
          InvoiceMix
        </Link>
        <div className="flex-1 space-y-1">
          <p className="text-sm font-medium text-slate-700">{translations.guest}</p>
          <p className="text-xs text-slate-600">
            {footer.copyright.replace("{{year}}", String(year))}
          </p>
        </div>
        <div className="flex shrink-0 justify-center gap-5 text-sm font-medium text-blue-700">
          <Link to="/tips">{translations.nav.tips}</Link>
          <Link to="/about">{translations.nav.about}</Link>
        </div>
      </div>
    </footer>
  );
}
