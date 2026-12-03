import Button from './Button.jsx'

export default function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null
  return (
    <div className="pagination">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Précédent</Button>
      <span>Page {page} / {pageCount}</span>
      <Button variant="secondary" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>Suivant</Button>
    </div>
  )
}