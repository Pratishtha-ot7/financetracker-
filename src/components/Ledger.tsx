// An empty ruled table, ready for real entries.
export default function Ledger({ columns, rows = 4 }: { columns: string[]; rows?: number }) {
  return (
    <table>
      <thead>
        <tr>
          {columns.map((c, i) => (
            <th key={c} className={i === columns.length - 1 ? "money" : undefined}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }, (_, r) => (
          <tr key={r}>
            {columns.map((c, i) => (
              <td key={c} className={i === columns.length - 1 ? "money" : undefined} />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
