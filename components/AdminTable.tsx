type Props = {
  headers: string[];
  rows: React.ReactNode[][];
  emptyMessage?: string;
};

export default function AdminTable({ headers, rows, emptyMessage }: Props) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-cream-200 bg-white shadow-soft">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-cream-200 bg-cream-100">
            {headers.map((header) => (
              <th
                key={header}
                scope="col"
                className="px-4 py-3 font-semibold text-ink-700"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={headers.length}
                className="px-4 py-8 text-center text-ink-500"
              >
                {emptyMessage ?? "Nothing here yet."}
              </td>
            </tr>
          ) : (
            rows.map((cells, i) => (
              <tr
                key={i}
                className="border-b border-cream-100 last:border-0 hover:bg-cream-50"
              >
                {cells.map((cell, j) => (
                  <td key={j} className="px-4 py-3 align-top text-ink-700">
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
