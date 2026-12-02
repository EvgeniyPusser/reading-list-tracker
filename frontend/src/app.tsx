import { Link, Routes, Route, useSearchParams } from "react-router-dom";
import { BOOK_STATUSES } from "@reading-list/shared";
import { parseFilter, statusLabels } from "./lib/status";
import { useListBooksQuery } from "./store/books-api";
import { useAddBook } from "./hooks/use-add-book";
import { BookItem } from "./components/book-item";
function BookListPage() {
  const [params] = useSearchParams();
  const status = parseFilter(params.get("status"));
  const {
    currentData: data,
    isFetching,
    error,
    refetch,
  } = useListBooksQuery(status, { refetchOnMountOrArgChange: true });
  return (
    <>
      <div className="page-title">
        <div>
          <p className="eyebrow">ВАША ЛИЧНАЯ КНИЖНАЯ ПОЛКА</p>
          <h1>
            Список чтения<span>.</span>
          </h1>
          <p>Для историй, к которым хочется вернуться.</p>
        </div>
        <Link className="button" to="/books/new">
          + Добавить книгу
        </Link>
      </div>
      <nav className="filters" aria-label="Фильтр по статусу">
        {[undefined, ...BOOK_STATUSES].map((value) => (
          <Link
            key={value ?? "all"}
            to={value ? `/?status=${value}` : "/"}
            aria-current={status === value ? "page" : undefined}
          >
            {value ? statusLabels[value] : "Все"}
          </Link>
        ))}
      </nav>
      <section aria-label="Книги" aria-busy={isFetching}>
        {isFetching && <p role="status">Загружаем книги…</p>}
        {error ? (
          <div role="alert">
            <p>Не удалось загрузить книги.</p>
            <button onClick={() => void refetch()}>Повторить</button>
          </div>
        ) : (
          data && (
            <>
              {data.items.length ? (
                <>
                  <p className="count">Книг в списке: {data.items.length}</p>
                  <ul className="books">
                    {data.items.map((book) => (
                      <BookItem key={book.id} book={book} />
                    ))}
                  </ul>
                </>
              ) : (
                <div className="empty">
                  <span aria-hidden="true">⌑</span>
                  <h2>
                    {status
                      ? "Нет книг с этим статусом."
                      : "Ваш список пока пуст."}
                  </h2>
                  <p>Следующая история начинается с одной книги.</p>
                  <Link to="/books/new">Добавить первую книгу →</Link>
                </div>
              )}
            </>
          )
        )}
      </section>
    </>
  );
}
function AddBookPage() {
  const { draft, save, edit, isLoading, error } = useAddBook();
  return (
    <div className="form-page">
      <Link to="/">← Назад к списку</Link>
      <p className="eyebrow">НОВАЯ ИСТОРИЯ</p>
      <h1>
        Добавить книгу<span>.</span>
      </h1>
      <p>Сохраните то, что хотите прочитать.</p>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
        aria-describedby={error ? "save-error" : undefined}
      >
        {(["title", "author"] as const).map((field) => (
          <div className="field" key={field}>
            <label htmlFor={field}>
              {field === "title" ? "Название" : "Автор"}
            </label>
            <input
              id={field}
              value={draft[field]}
              disabled={isLoading}
              aria-invalid={!!draft.fieldErrors[field]}
              aria-describedby={
                draft.fieldErrors[field] ? `${field}-error` : undefined
              }
              onChange={(event) => edit(field, event.target.value)}
            />
            {draft.fieldErrors[field] && (
              <p className="error" id={`${field}-error`} role="alert">
                {draft.fieldErrors[field]}
              </p>
            )}
          </div>
        ))}
        <div className="field">
          <label htmlFor="status">Статус</label>
          <select
            id="status"
            disabled={isLoading}
            value={draft.status}
            onChange={(event) => edit("status", event.target.value)}
            aria-describedby={
              draft.fieldErrors.status ? "status-error" : undefined
            }
          >
            {BOOK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>
          {draft.fieldErrors.status && (
            <p id="status-error" role="alert">
              {draft.fieldErrors.status}
            </p>
          )}
        </div>
        {error && (
          <p id="save-error" role="alert">
            {error}
          </p>
        )}
        <button className="button" disabled={isLoading}>
          {isLoading ? "Сохраняем…" : "Сохранить"}
        </button>
      </form>
    </div>
  );
}
export function App() {
  return (
    <>
      <header>
        <Link className="brand" to="/">
          читалка<span> / </span>reading list
        </Link>
        <span className="header-note">Книга за книгой</span>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<BookListPage />} />
          <Route path="/books/new" element={<AddBookPage />} />
          <Route
            path="*"
            element={
              <>
                <h1>Страница не найдена</h1>
                <Link to="/">Назад к списку</Link>
              </>
            }
          />
        </Routes>
      </main>
      <footer>Место для ваших будущих любимых книг.</footer>
    </>
  );
}
