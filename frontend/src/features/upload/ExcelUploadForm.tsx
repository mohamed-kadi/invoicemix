import { ImportPreview, type ImportProps } from "./ImportPreview";
import { useAppContext } from "@/context/AppContext";
import { SearchFields } from "@/features/workspace/SearchFields";
import { SearchControls } from "@/features/workspace/SearchControls";
import { useRef } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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

type ExcelUploadFormProps = ImportProps & {
  text: ExcelFormText;
  excelTarget: string;
  excelMinInvoices: string;
  excelMaxInvoices: string;
  excelRequiredIds: string;
  excelFile: File | null;
  excelError: string | null;
  excelLoading: boolean;
  tolerance: string;
  setTolerance: (value: string) => void;
  onCancel: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onTargetChange: (value: string) => void;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  onRequiredIdsChange: (value: string) => void;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export function ExcelUploadForm({
  text,
  excelTarget,
  excelMinInvoices,
  excelMaxInvoices,
  excelRequiredIds,
  excelFile, preview, mapping, setMapping,
  excelError,
  excelLoading,
  tolerance, setTolerance,
  onCancel,
  onSubmit,
  onTargetChange,
  onMinChange,
  onMaxChange,
  onRequiredIdsChange,
  onFileChange,
}: ExcelUploadFormProps) {
  const { translations } = useAppContext();
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <Card id="workspace-primary">
      <CardHeader>
        <h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">{text.title}</h1>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-6 sm:mx-auto sm:max-w-2xl" onSubmit={onSubmit}>
          <SearchFields tolerance={tolerance} setTolerance={setTolerance} text={text} target={excelTarget} min={excelMinInvoices} max={excelMaxInvoices}
            requiredIds={excelRequiredIds} onTargetChange={onTargetChange} onMinChange={onMinChange}
            onMaxChange={onMaxChange} onRequiredIdsChange={onRequiredIdsChange} />
          <div className="relative grid grid-cols-1 gap-2">
            <Input
              id="invoice-file"
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.tsv"
              onChange={onFileChange}
              className="sr-only" tabIndex={-1}
            />
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <Label htmlFor="invoice-file">{text.fileLabel}</Label>
                  <p className="text-xs text-slate-600">{text.fileHint}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="h-auto w-full whitespace-normal sm:w-auto"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {excelFile ? text.changeFile : text.chooseFile}
                </Button>
              </div>
              {excelFile && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{text.selectedFileLabel}</Badge>
                  <span className="break-all text-sm text-slate-700">{excelFile.name}</span>
                </div>
              )}
            </div>
          </div>

          {excelFile && !preview && !excelError && <p role="status">{translations.previewing}</p>}
          {preview && <ImportPreview preview={preview} mapping={mapping} setMapping={setMapping} />}
          {excelError && (
            <Alert variant="destructive">
              <AlertDescription>{excelError}</AlertDescription>
            </Alert>
          )}

          <SearchControls disabled={Boolean(excelFile && (!preview || preview.columns < 2 || mapping.idColumn === mapping.amountColumn))} loading={excelLoading} submit={text.submit} onCancel={onCancel} />
        </form>
      </CardContent>
    </Card>
  );
}
