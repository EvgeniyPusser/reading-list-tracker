import { BOOK_STATUSES, type BookStatus } from "@reading-list/shared";
export const statusLabels: Record<BookStatus, string> = {
  want_to_read: "Хочу прочитать",
  reading: "Читаю",
  read: "Прочитано",
};
export function parseFilter(value: string | null): BookStatus | undefined {
  return BOOK_STATUSES.find((status) => status === value);
}
