import { ChevronLeft, ChevronRight } from 'lucide-react';

function pageList(page, pages) {
  const set = new Set([1, pages, page, page - 1, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((number) => number <= pages && set.add(number));
  if (page >= pages - 2) {
    [pages - 1, pages - 2, pages - 3].forEach((number) => number >= 1 && set.add(number));
  }
  const sorted = [...set].filter((number) => number >= 1 && number <= pages).sort((a, b) => a - b);

  const withDots = [];
  sorted.forEach((number, index) => {
    if (index > 0 && number - sorted[index - 1] > 1) withDots.push('…');
    withDots.push(number);
  });
  return withDots;
}

export default function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="page-btn"
      >
        <ChevronLeft size={16} />
      </button>

      {pageList(page, pages).map((item, index) =>
        item === '…' ? (
          <span key={`gap-${index}`} className="page-gap">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={`page-btn ${item === page ? 'active' : ''}`}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
        className="page-btn"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}
