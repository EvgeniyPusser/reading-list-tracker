import { bookStatusValues as BOOK_STATUSES } from "./api-types";
import type {
  BookStatus,
  CreateBookRequest,
  ErrorDetail,
  ErrorResponse,
} from "./index";
export class AppError extends Error {
  constructor(
    public code: ErrorResponse["code"],
    message: string,
    public details: ErrorDetail[] = [],
  ) {
    super(message);
  }
}
export function validateStatus(value: unknown): BookStatus {
  if (typeof value === "string" && BOOK_STATUSES.includes(value as BookStatus))
    return value as BookStatus;
  throw new AppError("VALIDATION_ERROR", "Проверьте введённые данные.", [
    { field: "status", message: "Выберите статус из списка." },
  ]);
}
export function validateBook(
  input: Record<string, unknown>,
): Required<CreateBookRequest> {
  const details: ErrorDetail[] = [];
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const author = typeof input.author === "string" ? input.author.trim() : "";
  if (!title)
    details.push({ field: "title", message: "Укажите название книги." });
  else if ([...title].length > 200)
    details.push({
      field: "title",
      message: "Название книги не может быть длиннее 200 символов.",
    });
  if (!author)
    details.push({ field: "author", message: "Укажите автора книги." });
  else if ([...author].length > 100)
    details.push({
      field: "author",
      message: "Имя автора не может быть длиннее 100 символов.",
    });
  let status: BookStatus = "want_to_read" as BookStatus;
  try {
    status = validateStatus(
      input.status === undefined ? "want_to_read" : input.status,
    );
  } catch (error) {
    if (error instanceof AppError) details.push(...error.details);
    else throw error;
  }
  if (details.length)
    throw new AppError(
      "VALIDATION_ERROR",
      "Проверьте введённые данные.",
      details,
    );
  return { title, author, status };
}
