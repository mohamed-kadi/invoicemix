import { useAppContext } from "@/context/AppContext";

export type Mapping = { idColumn: number; amountColumn: number; header: boolean };
export type Preview = { columns: number; rows: string[][]; header: boolean };
export type ImportProps = {
  preview: Preview | null;
  mapping: Mapping;
  setMapping: (mapping: Mapping) => void;
};

export function ImportPreview({ preview, mapping, setMapping }: ImportProps) {
  const { translations: t } = useAppContext();
  if (!preview) return null;
  const { rows, columns } = preview;
  const keys = ["idColumn", "amountColumn"] as const;
  return (
    <section className="min-w-0 space-y-3 rounded-xl border p-3 text-sm">
      <h2 className="font-semibold">{t.preview}</h2>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={mapping.header}
          onChange={e => setMapping({ ...mapping, header: e.target.checked })} />
        {t.headerRow}
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        {keys.map(key => (
          <label key={key} className="grid min-w-0 gap-1">
            {t[key]}
            <select className="w-full rounded-lg border bg-white p-2" value={mapping[key]}
              onChange={e => setMapping({ ...mapping, [key]: Number(e.target.value) })}>
              {Array.from({ length: columns }, (_, i) => (
                <option key={i} value={i + 1}>{i + 1} · {rows[0][i]?.slice(0, 60)}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {(columns < 2 || mapping.idColumn === mapping.amountColumn) &&
        <p role="alert" className="text-red-700">{t.distinct}</p>}
      <table className="w-full table-fixed text-start">
        <thead><tr>{keys.map(key => <th key={key} className="p-1 text-start">{t[key]}</th>)}</tr></thead>
        <tbody>
          {rows.slice(mapping.header ? 1 : 0).map((row, i) => (
            <tr key={i} className="border-t">{keys.map(key =>
              <td key={key} className="break-all p-1">{row[mapping[key] - 1] || "—"}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
