function DataTable({ columns, rows, emptyMessage = 'No records found.' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max text-left text-sm">
        <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
          <tr>{columns.map((column) => <th key={column.key} scope="col" className="px-4 py-3">{column.header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-gray-700">
          {rows.length ? rows.map((row, index) => (
            <tr key={row.id ?? row.key ?? index} className="hover:bg-gray-50/70">
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3.5">
                  {column.render ? column.render(row[column.key], row) : row[column.key]}
                </td>
              ))}
            </tr>
          )) : (
            <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-gray-500">{emptyMessage}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
