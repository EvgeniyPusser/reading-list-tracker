import { bookStatusValues } from "./api-types";
import type { components } from "./api-types";
export type BookStatus = components["schemas"]["BookStatus"];
export type Book = components["schemas"]["Book"];
export type CreateBookRequest = components["schemas"]["CreateBookRequest"];
export type ErrorResponse = components["schemas"]["ErrorResponse"];
export type ErrorDetail = components["schemas"]["ErrorDetail"];
export const BOOK_STATUSES = bookStatusValues;
export { AppError, validateBook, validateStatus } from "./book-rules";
