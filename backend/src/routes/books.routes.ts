import { Router } from "express";
import {
  createBook,
  listBooks,
  updateBookStatus,
} from "../services/book.service";
export const booksRouter = Router();
booksRouter.get("/", async (req, res) => {
  res.json(await listBooks(req.query.status));
});
booksRouter.post("/", async (req, res) => {
  const book = await createBook(req.body);
  res.status(201).location(`/api/books/${book.id}`).json(book);
});
booksRouter.patch("/:id", async (req, res) => {
  res.json(await updateBookStatus(String(req.params.id), req.body.status));
});
