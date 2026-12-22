import { Plans } from "@/features/accounts/Plans";
import { Files, ListFilter, Download } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { HomeHero } from "@/features/home/HomeHero";

const icons = [Files, ListFilter, Download];

export default function HomePage() {
  const { translations: { header } } = useAppContext();
  return (
    <>
      <HomeHero />
      <section className="border-t border-slate-200 bg-white" aria-labelledby="how">
        <div className="page-frame py-10 sm:py-14">
          <h2 id="how" className="text-2xl font-bold tracking-tight text-slate-950">{header.how}</h2>
          <ol className="mt-7 grid gap-7 md:grid-cols-3 md:gap-10">
            {header.steps.map(([title, detail], i) => {
              const Icon = icons[i];
              return (
                <li key={title} className="flex items-start gap-4">
                  <span className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold text-slate-950">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
      <Plans />
    </>
  );
}
