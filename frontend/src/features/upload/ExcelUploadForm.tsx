import { useRef } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ExcelFormText = {
  title: string;
  targetLabel: string;
  minLabel: string;
  maxLabel: string;
  requiredLabel: string;
  requiredHelper: string;
  fileLabel: string;
  chooseFile: string;
  changeFile: string;
  fileHint: string;
  selectedFileLabel: string;
  submit: string;
  processing: string;
};

type ExcelUploadFormProps = {
  text: ExcelFormText;
  optionalPlaceholder: string;
  excelTarget: string;
  excelMinInvoices: string;
  excelMaxInvoices: string;
  excelRequiredIds: string;
  excelFile: File | null;
  excelError: string | null;
  excelLoading: boolean;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onTargetChange: (value: string) => void;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  onRequiredIdsChange: (value: string) => void;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export function ExcelUploadForm({
  text,
  optionalPlaceholder,
  excelTarget,
  excelMinInvoices,
  excelMaxInvoices,
  excelRequiredIds,
  excelFile,
  excelError,
  excelLoading,
  onSubmit,
  onTargetChange,
  onMinChange,
  onMaxChange,
  onRequiredIdsChange,
  onFileChange,
}: ExcelUploadFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <Card id="workspace-primary">
      <CardHeader>
        <CardTitle>{text.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-6 sm:mx-auto sm:max-w-2xl" onSubmit={onSubmit}>
          <div className="grid gap-2">
            <Label>{text.targetLabel}</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              value={excelTarget}
              onChange={(event) => onTargetChange(event.target.value)}
              placeholder="e.g. 2500.00"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>{text.minLabel}</Label>
              <Input
                type="number"
                min="1"
                step="1"
                value={excelMinInvoices}
                onChange={(event) => onMinChange(event.target.value)}
                placeholder={optionalPlaceholder}
              />
            </div>
            <div className="grid gap-2">
              <Label>{text.maxLabel}</Label>
              <Input
                type="number"
                min="1"
                step="1"
                value={excelMaxInvoices}
                onChange={(event) => onMaxChange(event.target.value)}
                placeholder={optionalPlaceholder}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-3">
              <Label>{text.requiredLabel}</Label>
              <span className="text-xs text-slate-500">{text.requiredHelper}</span>
            </div>
            <Input
              type="text"
              value={excelRequiredIds}
              onChange={(event) => onRequiredIdsChange(event.target.value)}
              placeholder="INV-001, INV-010"
            />
          </div>

          <div className="grid gap-2">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <Label htmlFor="invoice-file">{text.fileLabel}</Label>
              <span className="text-xs text-slate-500">{text.fileHint}</span>
            </div>
            <Input
              id="invoice-file"
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.tsv"
              onChange={onFileChange}
              className="sr-only"
            />
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-900">{text.fileLabel}</p>
                  <p className="text-xs text-slate-500">{text.fileHint}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {excelFile ? text.changeFile : text.chooseFile}
                </Button>
              </div>
              {excelFile && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{text.selectedFileLabel}</Badge>
                  <span className="text-sm text-slate-700">{excelFile.name}</span>
                </div>
              )}
            </div>
          </div>

          {excelError && (
            <Alert variant="destructive">
              <AlertDescription>{excelError}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-center">
            <Button
              type="submit"
              disabled={excelLoading}
              size="lg"
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {excelLoading ? text.processing : text.submit}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
