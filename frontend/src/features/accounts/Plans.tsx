import { Check, Laptop, Cloud, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { accounts } from "./copy";

const icons = [Laptop, Cloud, Users];

export function Plans({ standalone = false }: { standalone?: boolean }) {
  const { language } = useAppContext();
  const t = accounts[language];
  const Heading = standalone ? "h1" : "h2";
  const Title = standalone ? "h2" : "h3";
  return (
    <section aria-labelledby="plans-heading" className="page-frame py-12 sm:py-16">
      <Heading id="plans-heading" className="text-center text-3xl font-bold tracking-tight text-slate-950">{t.heading}</Heading>
      <p className="mx-auto mt-3 max-w-2xl text-center leading-6 text-slate-600">{t.intro}</p>
      <div className="mt-9 grid gap-5 md:grid-cols-3">
        {t.tiers.map(([name, summary, ...features], i) => {
          const Icon = icons[i];
          const available = i === 0;
          return (
            <article key={name} className={`flex min-w-0 flex-col rounded-2xl border bg-white p-5 shadow-sm lg:p-7 ${available ? "border-blue-600 ring-1 ring-blue-600" : "border-slate-200"}`}>
              <div className="flex items-center justify-between gap-2">
                <Icon aria-hidden className="size-6 text-blue-700" />
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${available ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>{available ? t.now : t.soon}</span>
              </div>
              <Title className="mt-5 text-2xl font-bold text-slate-950">{name}</Title>
              <p className="mt-1 text-sm text-slate-600">{summary}</p>
              <ul className="my-6 flex-1 space-y-3 border-t pt-5">
                {features.map(feature => (
                  <li key={feature} className="flex gap-2 text-sm leading-6 text-slate-700">
                    <Check aria-hidden className="mt-1 size-4 shrink-0 text-blue-700" />{feature}
                  </li>
                ))}
              </ul>
              <Button asChild variant={available ? "default" : "outline"} className="h-auto min-h-11 whitespace-normal text-center">
                <Link to={available ? "/manual#workspace-primary" : i === 1 ? "/sign-up" : "/sign-up?plan=pro"}>
                  {available ? t.guest : t.review}
                </Link>
              </Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
