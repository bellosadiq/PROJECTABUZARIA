/**
 * DataTable — shared table component used throughout the app.
 *
 * Usage:
 *   <DataTable
 *     columns={[
 *       { key: 'name',   header: 'Name' },
 *       { key: 'status', header: 'Status', render: (row) => <Badge ... /> },
 *       { header: 'Actions', align: 'right', render: (row) => <button … /> },
 *     ]}
 *     data={rows}
 *     keyExtractor={(row) => row.id}
 *     emptyMessage="No items yet."
 *   />
 *
 * columns:
 *   key       – property name on the row object (used as fallback text)
 *   header    – column heading string
 *   render    – optional (row) => ReactNode; overrides key lookup
 *   align     – 'left' (default) | 'right' | 'center'
 *   width     – optional CSS width string, e.g. '120px'
 *   nowrap    – set true to prevent text wrapping
 *
 * Additional props:
 *   className – extra class on the outer wrapper
 */
function DataTable({
  columns = [],
  data = [],
  keyExtractor,
  emptyMessage = 'No records found.',
  className = '',
}) {
  const alignClass = { left: 'text-left', right: 'text-right', center: 'text-center' }

  return (
    <div className={`overflow-x-auto rounded-[1.75rem] border border-sand-200 bg-white shadow-sm ${className}`}>
      <table className="min-w-full border-collapse">
        <thead>
          <tr className="border-b border-sand-200 bg-sand-50">
            {columns.map((col, i) => (
              <th
                key={col.key ?? `col-${i}`}
                className={[
                  'px-5 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] text-ink-800',
                  alignClass[col.align] ?? 'text-left',
                  col.nowrap ? 'whitespace-nowrap' : '',
                ].join(' ')}
                style={col.width ? { width: col.width, minWidth: col.width } : undefined}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-sand-100">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-10 text-center text-sm text-ink-800/50"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIdx) => (
              <tr
                key={keyExtractor ? keyExtractor(row) : rowIdx}
                className="transition-colors hover:bg-sand-50/60"
              >
                {columns.map((col, colIdx) => (
                  <td
                    key={col.key ?? `cell-${colIdx}`}
                    className={[
                      'px-5 py-4 text-sm text-ink-900',
                      alignClass[col.align] ?? 'text-left',
                      col.nowrap ? 'whitespace-nowrap' : '',
                    ].join(' ')}
                  >
                    {col.render ? col.render(row) : (col.key ? String(row[col.key] ?? '—') : '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export { DataTable }
