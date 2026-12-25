export const PAGE_SIZE = 10

export function Pagination({
  page,
  total,
  onPage,
}: {
  page: number
  total: number
  onPage: (page: number) => void
}) {
  const pages = Math.ceil(total / PAGE_SIZE)
  if (pages <= 1) return null
  return (
    <nav className="pagination" aria-label="Results pagination">
      <p>
        <strong>
          {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)}
        </strong>{' '}
        of {total}
      </p>
      <div>
        <button
          type="button"
          className="secondary-button"
          disabled={page === 1}
          onClick={() => onPage(page - 1)}
        >
          Previous
        </button>
        <span className="page-number" aria-label={`Page ${page} of ${pages}`}>
          {page} / {pages}
        </span>
        <button
          type="button"
          className="secondary-button"
          disabled={page === pages}
          onClick={() => onPage(page + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  )
}
