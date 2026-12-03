export default function Table({ columns, rows, empty = 'Aucun élément.' }) {
  if (!rows.length) return <div className="card">{empty}</div>
  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="table">
        <thead><tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id ?? row.id}>
              {columns.map((c) => <td key={c.label}>{c.render(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}