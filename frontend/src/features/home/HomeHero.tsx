import { accounts } from "@/features/accounts/copy";
import { ArrowRight, FileSpreadsheet } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { PaymentExample } from "./PaymentExample";

export function HomeHero() {
  const { translations: { header, saved }, language, savedScenarios } = useAppContext();
  return (
    <header className="page-frame grid grid-cols-1 items-center [overflow-wrap:anywhere] gap-10 py-10 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:py-20">
      <div>
        <p className="flex items-center gap-2 text-sm font-semibold text-blue-700">
          <span className="h-0.5 w-7 bg-blue-600" />{header.category}
        </p>
        <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl xl:text-6xl">
          {header.tagline} <span className="text-blue-700">{header.highlight}</span>
        </h1>
        <p className="mt-5 max-w-xl text-pretty leading-7 text-slate-600 sm:text-lg">{header.description}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button className="h-auto min-h-11 whitespace-normal text-center" size="lg" asChild>
            <Link to="/manual#workspace-primary">{header.manual}<ArrowRight aria-hidden className="size-4 rtl:rotate-180" /></Link>
          </Button>
          <Button className="h-auto min-h-11 whitespace-normal text-center" size="lg" variant="outline" asChild>
            <Link to="/upload#workspace-primary"><FileSpreadsheet aria-hidden className="size-4" />{header.upload}</Link>
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-600">
          {header.free}
          <Link to="/plans" className="font-semibold text-blue-700 underline underline-offset-4">{accounts[language].compare}</Link>
          {savedScenarios.length > 0 && (
            <Link className="font-semibold text-blue-700 underline underline-offset-4" to="/manual#workspace-scenarios">
              {saved.title}
            </Link>
          )}
        </div>
      </div>
      <PaymentExample />
    </header>
  );
}
