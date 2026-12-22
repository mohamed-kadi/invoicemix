import { useAppContext } from "@/context/AppContext";
import { SearchFields } from "@/features/workspace/SearchFields";
import { SearchControls } from "@/features/workspace/SearchControls";
import type { InvoiceFormEntry } from "@/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ManualFormText = {
  title: string;
  targetLabel: string;
  minLabel: string;
  maxLabel: string;
  requiredLabel: string;
  requiredHelper: string;
  invoiceSectionLabel: string;
  addInvoice: string;
  invoicePlaceholderLabel: string;
  amountPlaceholder: string;
  remove: string;
  submit: string;
  submitting: string;
};

type ManualEntryFormProps = {
  text: ManualFormText;
  manualTarget: string;
  manualMinInvoices: string;
  manualMaxInvoices: string;
  manualRequiredIds: string;
  invoices: InvoiceFormEntry[];
  manualError: string | null;
  manualLoading: boolean;
  tolerance: string;
  setTolerance: (value: string) => void;
  onCancel: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onTargetChange: (value: string) => void;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  onRequiredIdsChange: (value: string) => void;
  onInvoiceFieldChange: (index: number, field: keyof InvoiceFormEntry, value: string) => void;
  onAddInvoiceField: () => void;
  onRemoveInvoiceField: (index: number) => void;
};

export function ManualEntryForm({
  text,
  manualTarget,
  manualMinInvoices,
  manualMaxInvoices,
  manualRequiredIds,
  invoices,
  manualError,
  manualLoading,
  tolerance, setTolerance,
  onCancel,
  onSubmit,
  onTargetChange,
  onMinChange,
  onMaxChange,
  onRequiredIdsChange,
  onInvoiceFieldChange,
  onAddInvoiceField,
  onRemoveInvoiceField,
}: ManualEntryFormProps) {
  const { translations } = useAppContext();
  const ids = invoices.map(invoice => invoice.id.trim());
  const duplicate = ids.find((id, i) => id && ids.indexOf(id) !== i);
  return (
    <Card id="workspace-primary" aria-labelledby="manual-entry-heading">
      <CardHeader>
        <h1 id="manual-entry-heading" className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
          {text.title}
        </h1>
      </CardHeader>
      <CardContent>
        <form className="flex w-full flex-col gap-6 sm:mx-auto sm:max-w-2xl md:max-w-3xl" onSubmit={onSubmit}>
          <SearchFields tolerance={tolerance} setTolerance={setTolerance} text={text} target={manualTarget} min={manualMinInvoices} max={manualMaxInvoices}
            requiredIds={manualRequiredIds} onTargetChange={onTargetChange} onMinChange={onMinChange}
            onMaxChange={onMaxChange} onRequiredIdsChange={onRequiredIdsChange} />
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <Label>{text.invoiceSectionLabel}</Label>
              <Button type="button" variant="ghost" size="sm" onClick={onAddInvoiceField}>
                {text.addInvoice}
              </Button>
            </div>

            <table className="w-full table-fixed text-sm">
              <thead><tr className="text-slate-600">
                <th className="p-1 text-start">{text.invoicePlaceholderLabel} ID</th>
                <th className="p-1 text-start">{text.amountPlaceholder}</th>
                <th className="w-10"><span className="sr-only">{text.remove}</span></th>
              </tr></thead>
              <tbody>
                {invoices.map((value, index) => (
                  <tr key={index} className="border-t">
                    <td className="p-1"><Input type="text" value={value.id}
                      aria-label={`${text.invoicePlaceholderLabel} ${index + 1}`}
                      aria-invalid={Boolean(ids[index] && ids.indexOf(ids[index]) !== ids.lastIndexOf(ids[index]))}
                      className="aria-invalid:border-red-600" placeholder={`INV-${index + 1}`}
                      onChange={e => onInvoiceFieldChange(index, "id", e.target.value)} /></td>
                    <td className="p-1"><Input type="number" min="0" step="any" inputMode="decimal"
                      aria-label={`${text.amountPlaceholder} ${index + 1}`} value={value.amount}
                      placeholder="0.00" onChange={e => onInvoiceFieldChange(index, "amount", e.target.value)} /></td>
                    <td><Button type="button" size="icon" variant="ghost" disabled={invoices.length === 1}
                      aria-label={`${text.remove} ${index + 1}`} onClick={() => onRemoveInvoiceField(index)}>
                      <Trash2 className="size-4" /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {duplicate && <p role="alert" className="break-all text-sm text-red-700">
              {translations.errors.duplicateIdTemplate.replace("{{id}}", duplicate)}
            </p>}
          </div>

          {manualError && !duplicate && (
            <Alert variant="destructive">
              <AlertDescription>{manualError}</AlertDescription>
            </Alert>
          )}

          <SearchControls loading={manualLoading} submit={text.submit} onCancel={onCancel} />
        </form>
      </CardContent>
    </Card>
  );
}
