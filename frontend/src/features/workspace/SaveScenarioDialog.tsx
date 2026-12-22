import { useEffect, useId, useRef, useState } from "react";
import { BookmarkPlus, CircleCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppContext } from "@/context/AppContext";
import type { LastRequest } from "@/types";
import { formatAmount } from "@/utils/finance";
import { createSavedScenario } from "./scenarioUtils";

type Props = {
  request: LastRequest | null;
  onClose: () => void;
};

export function SaveScenarioDialog({ request, onClose }: Props) {
  const { translations: t, savedScenarios, setSavedScenarios } = useAppContext();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const [name, setName] = useState("");
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState("");
  const suggested = `${t.saved.defaultNamePrefix} ${savedScenarios.length + 1}`;

  useEffect(() => {
    if (!request) return;
    setError(false);
    setSaved("");
    setName(suggested);
    dialog.current?.showModal();
    input.current?.focus();
    const frame = requestAnimationFrame(() => input.current?.select());
    return () => cancelAnimationFrame(frame);
  }, [request, suggested]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(""), 5000);
    return () => window.clearTimeout(timer);
  }, [saved]);

  function close() {
    dialog.current?.close();
    onClose();
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!request || !trimmed) return;
    const next = createSavedScenario(trimmed, request);
    if (!setSavedScenarios([...savedScenarios, next])) {
      setError(true);
      return;
    }
    close();
    setSaved(trimmed);
  }

  return (
    <>
      {request && (
        <dialog ref={dialog} aria-labelledby={titleId} onCancel={close}
          className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-slate-950 shadow-2xl backdrop:bg-slate-950/45 backdrop:backdrop-blur-sm">
          <form onSubmit={submit} className="space-y-5 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <BookmarkPlus aria-hidden className="size-10 shrink-0 rounded-xl bg-blue-50 p-2 text-blue-700" />
              <h2 className="flex-1 text-xl font-bold" id={titleId}>{t.results.saveScenario}</h2>
              <Button type="button" variant="ghost" size="icon" aria-label={t.saved.close} onClick={close}>
                <X aria-hidden className="size-5" />
              </Button>
            </div>
              <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 [overflow-wrap:anywhere]">
                {(request.invoices.length === 1 ? t.saved.cardSummarySingle : t.saved.cardSummaryPlural)
                  .replace("{{amount}}", formatAmount(request.target))
                  .replace("{{count}}", String(request.invoices.length))}
              </p>
            <label className="block text-sm font-semibold">
              {t.saved.prompt}
              <Input ref={input} value={name} onChange={event => setName(event.target.value)}
                autoComplete="off" className="mt-2 font-normal" required />
            </label>
            <p className="text-sm leading-5 text-slate-600">{t.saved.local}</p>
            {error && <p role="alert" className="text-sm text-red-700">{t.saved.failed}</p>}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={close}>{t.cancel}</Button>
              <Button type="submit" disabled={!name.trim()}>{t.results.saveScenario}</Button>
            </div>
          </form>
        </dialog>
      )}
      {saved && (
        <div className="fixed inset-x-4 bottom-5 z-50 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-emerald-200 bg-white p-3 shadow-lg">
          <CircleCheck aria-hidden className="size-5 shrink-0 text-emerald-700" />
          <p role="status" className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900">
            {t.saved.success.replace("{{name}}", () => saved)}
          </p>
          <Button type="button" size="icon" variant="ghost" aria-label={t.saved.close} onClick={() => setSaved("")}>
            <X aria-hidden className="size-4" />
          </Button>
        </div>
      )}
    </>
  );
}
