import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppContext } from "@/context/AppContext";

type Props = {
  text: Record<"targetLabel" | "minLabel" | "maxLabel" | "requiredLabel" | "requiredHelper", string>;
  target: string;
  tolerance: string;
  setTolerance: (value: string) => void;
  min: string;
  max: string;
  requiredIds: string;
  onTargetChange: (value: string) => void;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  onRequiredIdsChange: (value: string) => void;
};

export function SearchFields({ tolerance, setTolerance, text, target, min, max, requiredIds, onTargetChange,
  onMinChange, onMaxChange, onRequiredIdsChange }: Props) {
  const { translations } = useAppContext();
  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="target">{text.targetLabel}</Label>
        <Input id="target" type="number" step="any" min="0" inputMode="decimal"
          required value={target} onChange={e => onTargetChange(e.target.value)}
          placeholder="0.00" className="h-12 text-lg font-semibold" />
      </div>
      <details className="rounded-xl border bg-slate-50 p-4" open={Boolean(min || max || requiredIds || tolerance) || undefined}>
        <summary className="cursor-pointer text-sm font-semibold text-slate-700">{translations.filters}</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="min">{text.minLabel}</Label>
            <Input id="min" type="number" min="1" value={min} onChange={e => onMinChange(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="max">{text.maxLabel}</Label>
            <Input id="max" type="number" min="1" value={max} onChange={e => onMaxChange(e.target.value)} />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="required">{text.requiredLabel}</Label>
            <Input id="required" value={requiredIds} onChange={e => onRequiredIdsChange(e.target.value)}
              placeholder="INV-001, INV-010" aria-describedby="required-help" />
            <p id="required-help" className="text-xs text-slate-600">{text.requiredHelper}</p>
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="tolerance">{translations.tolerance}</Label>
            <Input id="tolerance" type="number" step="any" min="0" value={tolerance}
              placeholder="0.00" onChange={e => setTolerance(e.target.value)} />
          </div>
        </div>
      </details>
    </>
  );
}
