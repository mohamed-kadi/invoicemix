import { Link, useSearchParams } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppContext } from "@/context/AppContext";
import { accounts } from "./copy";

export function AccountPreview({ signup = false }: { signup?: boolean }) {
  const { language } = useAppContext();
  const t = accounts[language];
  const [params] = useSearchParams();
  const pro = params.get("plan") === "pro";
  const [name, summary, ...features] = t.tiers[pro ? 2 : 1];
  const title = signup ? t.signUp : t.signIn;

  return (
    <div className="mx-auto grid grid-cols-1 max-w-4xl px-4 py-8 sm:py-16 md:grid-cols-2">
      <section className="flex flex-col justify-center rounded-t-2xl bg-slate-950 p-6 text-white sm:p-10 md:rounded-none md:rounded-s-2xl">
        <p className="flex items-center gap-2 text-sm font-medium text-blue-200">
          <LockKeyhole aria-hidden className="size-4" />{t.preview}
        </p>
        <h1 className="my-4 text-3xl font-bold">{title}</h1>
        <p className="leading-7 text-slate-200">{t.notice}</p>
        <Button asChild size="lg" className="mt-7 h-auto min-h-11 whitespace-normal px-3 text-center"><Link to="/manual#workspace-primary">{t.guest}</Link></Button>
        <Link className="mt-4 text-center text-sm underline underline-offset-4" to="/plans">{t.compare}</Link>
      </section>
      <div className="rounded-b-2xl border bg-white p-6 sm:p-10 md:rounded-none md:rounded-e-2xl">
        {signup && (
          <div className="mb-6">
            <div className="flex gap-2">
              {[1, 2].map(i => (
                <Link key={i} to={i === 2 ? "/sign-up?plan=pro" : "/sign-up"}
                  aria-current={i === (pro ? 2 : 1) ? "page" : undefined}
                  className="flex-1 rounded-lg border p-2 text-center text-sm font-semibold aria-[current=page]:border-blue-700 aria-[current=page]:bg-blue-50 aria-[current=page]:text-blue-800">
                  {t.tiers[i][0]}
                </Link>
              ))}
            </div>
            <p className="mt-4 font-semibold">{name} · {t.soon}</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">{summary}. {features[1]}.</p>
          </div>
        )}
        <fieldset disabled className="space-y-4">
          <legend className="sr-only">{t.preview}</legend>
          {(signup ? [t.name, t.email, t.password] : [t.email, t.password]).map(label => (
            <label key={label} className="block text-sm font-medium text-slate-700">
              {label}
              <Input disabled autoComplete="off" className="mt-2 bg-slate-50" type={label === t.password ? "password" : label === t.email ? "email" : "text"} />
            </label>
          ))}
          <Button type="button" disabled className="w-full">{title}</Button>
        </fieldset>
        <p className="mt-6 text-center text-sm text-slate-600">
          {signup ? t.switchIn : t.switchUp}{" "}
          <Link className="font-semibold text-blue-700 underline" to={signup ? "/sign-in" : "/sign-up"}>
            {signup ? t.signIn : t.signUp}
          </Link>
        </p>
      </div>
    </div>
  );
}
