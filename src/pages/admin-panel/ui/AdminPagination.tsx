export function AdminPagination({ page, pageSize, total, onPageChange, ariaLabel = 'Paginación' }: { page: number; pageSize: number; total: number; onPageChange: (page: number) => void; ariaLabel?: string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = total ? (page - 1) * pageSize + 1 : 0
  const to = Math.min(page * pageSize, total)
  return (
    <nav aria-label={ariaLabel} className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-5 py-4 text-sm text-faint">
      <span>{from}–{to} de {total}</span>
      <div className="flex items-center gap-1">
        <button type="button" aria-label="Página anterior" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="focus-ring size-9 rounded-lg border border-line disabled:opacity-40">‹</button>
        {Array.from({ length: pages }, (_, index) => index + 1).filter((number) => Math.abs(number - page) <= 1 || number === 1 || number === pages).map((number, index, numbers) => (
          <span key={number} className="flex items-center gap-1">
            {index > 0 && number - numbers[index - 1]! > 1 && <span className="px-1">…</span>}
            <button type="button" aria-label={`Página ${number}`} aria-current={number === page ? 'page' : undefined} onClick={() => onPageChange(number)} className={`focus-ring size-9 rounded-lg border font-semibold ${number === page ? 'border-ink bg-ink text-white' : 'border-line bg-surface text-muted hover:bg-paper'}`}>{number}</button>
          </span>
        ))}
        <button type="button" aria-label="Página siguiente" disabled={page >= pages} onClick={() => onPageChange(page + 1)} className="focus-ring size-9 rounded-lg border border-line disabled:opacity-40">›</button>
      </div>
    </nav>
  )
}
