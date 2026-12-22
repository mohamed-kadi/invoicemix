import { useState } from "react";
import { Check, CircleCheck, Landmark, Minus, RefreshCw } from "lucide-react";
import { useAppContext } from "@/context/AppContext";

const invoices = [1200, 850, 2700, 950];
const examples = [[0, 1, 2], [1, 3], [0, 3]];

export function PaymentExample() {
  const { language, translations: { header } } = useAppContext();
  const [index, setIndex] = useState(0);
  const selected = examples[index];
  const payment = selected.reduce((sum, i) => sum + invoices[i], 0);
  const money = new Intl.NumberFormat(language, { style: "currency", currency: "USD" });

  return (
    <section aria-label={header.sample} className="relative mx-auto w-full max-w-lg">
      <div aria-hidden className="absolute -inset-1 -z-10 rotate-1 sm:-inset-3 sm:rotate-2 rounded-3xl bg-blue-100/70" />
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-blue-950/10">
        <div className="flex items-center justify-between gap-2 bg-slate-950 px-4 py-4 text-white sm:px-7">
          <h2 className="text-sm font-semibold">{header.sample}</h2>
          <button type="button" className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium hover:bg-white/20 focus-visible:outline focus-visible:outline-white"
            onClick={() => setIndex((index + 1) % examples.length)}>
            <RefreshCw aria-hidden className="size-3.5 shrink-0" />{header.next}
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true" className="p-4 sm:px-7 sm:py-6">
          <div className="flex items-center gap-3">
            <Landmark aria-hidden className="size-11 shrink-0 rounded-xl bg-blue-50 p-2.5 text-blue-700" />
            <div>
              <p className="text-sm text-slate-600">{header.payment}</p>
              <bdi className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{money.format(payment)}</bdi>
            </div>
          </div>
          <ul className="my-5 space-y-2">
            {invoices.map((amount, i) => {
              const included = selected.includes(i);
              const Icon = included ? Check : Minus;
              return (
                <li key={amount} className={`flex items-center gap-2 rounded-lg px-2 py-2.5 text-sm sm:gap-3 sm:px-4 ${included ? "bg-blue-50 text-blue-950" : "bg-slate-50 text-slate-600"}`}>
                  <Icon aria-hidden className={`size-5 shrink-0 rounded-full p-1 ${included ? "bg-blue-700 text-white" : "bg-slate-200"}`} />
                  <span className="sr-only">{included ? header.included : header.excluded}</span>
                  <bdi dir="ltr">INV-10{i + 1}</bdi>
                  <bdi className="ms-auto font-semibold tabular-nums">{money.format(amount)}</bdi>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-slate-300 pt-4 font-semibold text-emerald-800">
            <span className="flex items-center gap-2 text-sm"><CircleCheck aria-hidden className="size-5" />{header.match}</span>
            <bdi>{money.format(payment)}</bdi>
          </div>
        </div>
      </div>
    </section>
  );
}
