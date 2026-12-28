import type { Question } from "@/lib/questions";

export default function QuestionTables({
  tables,
}: {
  tables: NonNullable<Question["tables"]>;
}) {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {tables.map((table) => (
        <div
          key={table.name}
          className="min-w-0 overflow-hidden rounded-2xl border border-line bg-bg2"
        >
          <div className="border-b border-line px-3.5 py-2 font-mono text-[13px] font-extrabold text-gold">
            {table.name}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-center text-[13.5px]">
              <thead>
                <tr className="bg-card2">
                  {table.columns.map((column) => (
                    <th
                      key={column}
                      className="border-b border-line px-3.5 py-2 font-mono font-bold text-muted"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className="border-b border-line/60 last:border-0"
                  >
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className={`px-3.5 py-2 font-mono ${
                          cell === "NULL" ? "font-bold text-coral" : "text-ink"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
