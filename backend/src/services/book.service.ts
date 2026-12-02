import {
  AppError,
  validateBook,
  validateStatus,
  type Book,
} from "@reading-list/shared";
import { BookModel } from "../models/book.model";
function serialize(doc: InstanceType<typeof BookModel>): Book {
  return {
    id: doc._id.toString(),
    title: doc.title,
    author: doc.author,
    status: validateStatus(doc.status),
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
export async function listBooks(status?: unknown) {
  const filter = status === undefined ? {} : { status: validateStatus(status) };
  return {
    items: (await BookModel.find(filter).sort({ createdAt: -1, _id: -1 })).map(
      serialize,
    ),
  };
}
export async function createBook(input: Record<string, unknown>) {
  return serialize(await BookModel.create(validateBook(input)));
}
export async function updateBookStatus(id: string, status: unknown) {
  const validStatus = validateStatus(status);
  const existing = await BookModel.findById(id);
  if (!existing) throw new AppError("BOOK_NOT_FOUND", "Книга не найдена.");
  if (existing.status === validStatus) return serialize(existing);
  const book = await BookModel.findByIdAndUpdate(
    id,
    { $set: { status: validStatus } },
    { new: true, runValidators: true },
  );
  if (!book) throw new AppError("BOOK_NOT_FOUND", "Книга не найдена.");
  return serialize(book);
}
