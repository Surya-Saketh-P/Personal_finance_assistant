const cellClass =
  'w-full min-w-[6rem] rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 text-[13px] text-slate-100 outline-none transition duration-200 focus:border-emerald-500/40 focus:ring-2 focus:ring-emerald-500/15'

export default function EditableJsonTable({ model, onChange }) {
  const updateCell = (rowIdx, colIdx, value) => {
    const rows = model.rows.map((row, ri) =>
      ri === rowIdx
        ? model.columns.map((_, ci) => (ci === colIdx ? value : row[ci] ?? ''))
        : row,
    )
    onChange({ ...model, rows })
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-white/[0.02] shadow-inner shadow-black/20">
      <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-white/[0.06] bg-white/[0.03]">
            {model.columns.map((col) => (
              <th key={col} className="whitespace-nowrap px-4 py-3 text-[12px] font-semibold uppercase tracking-wide text-slate-500">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {model.rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="border-b border-white/[0.05] transition-colors last:border-0 hover:bg-white/[0.02]">
              {model.columns.map((col, colIdx) => (
                <td key={col} className="p-2.5 align-top">
                  <input
                    type="text"
                    aria-label={`${col}, row ${rowIdx + 1}`}
                    className={cellClass}
                    value={row[colIdx] ?? ''}
                    onChange={(e) => updateCell(rowIdx, colIdx, e.target.value)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
