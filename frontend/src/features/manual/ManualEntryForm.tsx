import type { InvoiceFormEntry } from "@/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  optionalPlaceholder: string;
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
  onSubmit,
  onTargetChange,
  onMinChange,
  onMaxChange,
  onRequiredIdsChange,
  onInvoiceFieldChange,
  onAddInvoiceField,
  onRemoveInvoiceField,
}: ManualEntryFormProps) {
  return (
    <Card id="workspace-primary" aria-labelledby="manual-entry-heading">
      <CardHeader>
        <CardTitle id="manual-entry-heading" className="text-center">
          {text.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form className="flex w-full flex-col gap-6 sm:mx-auto sm:max-w-2xl md:max-w-3xl" onSubmit={onSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>{text.targetLabel}</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                inputMode="decimal"
                value={manualTarget}
                onChange={(event) => onTargetChange(event.target.value)}
                placeholder="e.g. 2500.00"
              />
            </div>
            <div className="grid gap-2">
              <Label>{text.minLabel}</Label>
              <Input
                type="number"
                min="1"
                step="1"
                value={manualMinInvoices}
                onChange={(event) => onMinChange(event.target.value)}
                placeholder={text.optionalPlaceholder}
              />
            </div>
            <div className="grid gap-2">
              <Label>{text.maxLabel}</Label>
              <Input
                type="number"
                min="1"
                step="1"
                value={manualMaxInvoices}
                onChange={(event) => onMaxChange(event.target.value)}
                placeholder={text.optionalPlaceholder}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>{text.requiredLabel}</Label>
            <Input
              type="text"
              value={manualRequiredIds}
              onChange={(event) => onRequiredIdsChange(event.target.value)}
              placeholder="INV-001, INV-010"
            />
            <p className="text-xs text-slate-500">{text.requiredHelper}</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>{text.invoiceSectionLabel}</Label>
              <Button type="button" variant="ghost" size="sm" onClick={onAddInvoiceField}>
                {text.addInvoice}
              </Button>
            </div>

            <div className="space-y-2">
              {invoices.map((value, index) => (
                <Card key={index} className="rounded-2xl border-slate-200 bg-slate-50/80 shadow-none">
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <Badge variant="secondary" className="normal-case tracking-normal">
                        {`${text.invoicePlaceholderLabel} ${index + 1}`}
                      </Badge>
                      {invoices.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveInvoiceField(index)}
                        >
                          {text.remove}
                        </Button>
                      )}
                    </div>
                    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                      <Input
                        type="text"
                        value={value.id}
                        onChange={(event) => onInvoiceFieldChange(index, "id", event.target.value)}
                        placeholder={`${text.invoicePlaceholderLabel} ${index + 1}`}
                      />
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        inputMode="decimal"
                        value={value.amount}
                        onChange={(event) =>
                          onInvoiceFieldChange(index, "amount", event.target.value)
                        }
                        placeholder={text.amountPlaceholder}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {manualError && (
            <Alert variant="destructive">
              <AlertDescription>{manualError}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-center">
            <Button type="submit" disabled={manualLoading} size="lg">
              {manualLoading ? text.submitting : text.submit}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
