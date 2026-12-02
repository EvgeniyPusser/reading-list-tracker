// @vitest-environment jsdom
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, useLocation } from "react-router-dom";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { App } from "../src/app";
import { makeStore } from "../src/store/store";
import type { Book } from "@reading-list/shared";
const sample: Book = {
  id: "6743a1f2c9e77b0012a4d5e1",
  title: "Дюна",
  author: "Герберт",
  status: "want_to_read",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};
let books: Book[] = [];
let writes = 0;
const server = setupServer(
  http.get("http://localhost:3000/api/books", ({ request }) => {
    const status = new URL(request.url).searchParams.get("status");
    return HttpResponse.json({
      items: books.filter((b) => !status || b.status === status),
    });
  }),
  http.post("http://localhost:3000/api/books", async ({ request }) => {
    writes++;
    books.push({ ...sample, ...((await request.json()) as object) });
    return HttpResponse.json(books[0], { status: 201 });
  }),
  http.patch("http://localhost:3000/api/books/:id", async ({ request }) => {
    books[0] = { ...books[0], ...((await request.json()) as object) };
    return HttpResponse.json(books[0]);
  }),
);
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  books = [];
  writes = 0;
});
afterAll(() => server.close());
function Location() {
  return <output aria-label="Адрес">{useLocation().search}</output>;
}
function setup(path = "/") {
  render(
    <Provider store={makeStore()}>
      <MemoryRouter initialEntries={[path]}>
        <App />
        <Location />
      </MemoryRouter>
    </Provider>,
  );
  return userEvent.setup();
}
it("adds a book using the keyboard, validates and returns to the list", async () => {
  const user = setup("/books/new");
  await user.click(screen.getByRole("button", { name: "Сохранить" }));
  expect(screen.getByText("Укажите название книги.")).toBeTruthy();
  screen.getByLabelText("Название").focus();
  await user.keyboard("Дюна");
  await user.tab();
  await user.keyboard("Герберт");
  await user.tab();
  await user.tab();
  await user.keyboard("{Enter}");
  expect(await screen.findByRole("heading", { name: "Дюна" })).toBeTruthy();
  expect(writes).toBe(1);
});
it("filters through URL and removes a book after a confirmed status change", async () => {
  books = [{ ...sample, status: "reading" }];
  const user = setup("/?status=reading");
  await screen.findByRole("heading", { name: "Дюна" });
  expect(screen.getByLabelText("Адрес").textContent).toBe("?status=reading");
  await user.selectOptions(
    screen.getByLabelText("Статус книги «Дюна»"),
    "read",
  );
  expect(await screen.findByText("Нет книг с этим статусом.")).toBeTruthy();
  await user.click(screen.getByRole("link", { name: "Прочитано" }));
  expect(await screen.findByRole("heading", { name: "Дюна" })).toBeTruthy();
});
it("retains entered values and displays server field errors", async () => {
  server.use(
    http.post("http://localhost:3000/api/books", () =>
      HttpResponse.json(
        {
          code: "VALIDATION_ERROR",
          message: "Проверьте введённые данные.",
          details: [{ field: "title", message: "Ошибка названия" }],
        },
        { status: 400 },
      ),
    ),
  );
  const user = setup("/books/new");
  await user.type(screen.getByLabelText("Название"), "Дюна");
  await user.type(screen.getByLabelText("Автор"), "Герберт");
  await user.click(screen.getByRole("button", { name: "Сохранить" }));
  expect(await screen.findByText("Ошибка названия")).toBeTruthy();
  expect((screen.getByLabelText("Название") as HTMLInputElement).value).toBe(
    "Дюна",
  );
});
it("keeps saved status on network failure and allows retry", async () => {
  books = [{ ...sample }];
  server.use(
    http.patch("http://localhost:3000/api/books/:id", () =>
      HttpResponse.error(),
    ),
  );
  const user = setup();
  await screen.findByRole("heading", { name: "Дюна" });
  await user.selectOptions(
    screen.getByLabelText("Статус книги «Дюна»"),
    "read",
  );
  await screen.findByRole("alert");
  await waitFor(() =>
    expect(
      (screen.getByLabelText("Статус книги «Дюна»") as HTMLSelectElement).value,
    ).toBe("want_to_read"),
  );
});
it("shows load errors with retry and an unknown page with navigation", async () => {
  server.use(
    http.get("http://localhost:3000/api/books", () => HttpResponse.error()),
  );
  setup();
  expect(await screen.findByRole("button", { name: "Повторить" })).toBeTruthy();
  cleanup();
  setup("/unknown");
  expect(screen.getByText("Страница не найдена")).toBeTruthy();
});
