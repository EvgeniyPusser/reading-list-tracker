import { BOOK_STATUSES, type Book } from "@reading-list/shared";
import { statusLabels, parseFilter } from "../lib/status";
import { apiError } from "../lib/api-errors";
import { useUpdateBookStatusMutation } from "../store/books-api";
export function BookItem({ book }: { book: Book }) {
  const [update, result] = useUpdateBookStatusMutation();
  return (
    <li className="book">
      <div className={`book-spine ${book.status}`} aria-hidden="true">
        Ч
      </div>
      <div className="book-info">
        <h2>{book.title}</h2>
        <p>{book.author}</p>
      </div>
      <div className="book-status">
        <label className="sr-only" htmlFor={`status-${book.id}`}>
          Статус книги «{book.title}»
        </label>
        <select
          id={`status-${book.id}`}
          value={book.status}
          disabled={result.isLoading}
          aria-describedby={result.error ? `error-${book.id}` : undefined}
          onChange={(event) => {
            const status = parseFilter(event.target.value);
            if (status && status !== book.status)
              void update({ id: book.id, status });
          }}
        >
          {BOOK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {statusLabels[status]}
            </option>
          ))}
        </select>
        {result.isLoading && <span role="status">Сохраняем…</span>}
        {result.error && (
          <p id={`error-${book.id}`} role="alert">
            {apiError(result.error).message}
          </p>
        )}
      </div>
    </li>
  );
}
