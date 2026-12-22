import { useAppContext } from "@/context/AppContext";

export function HomeHero() {
  const { translations: { header } } = useAppContext();
  return (
    <header className="mx-auto max-w-3xl px-5 pt-10 text-center sm:pt-16">
      <h1 className="text-balance text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">
        {header.tagline}
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-pretty leading-7 text-slate-600">{header.description}</p>
    </header>
  );
}
