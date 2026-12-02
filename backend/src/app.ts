import express, { type ErrorRequestHandler } from "express";
import * as OpenApiValidator from "express-openapi-validator";
import { fileURLToPath } from "node:url";
import { AppError, validateBook, type ErrorDetail } from "@reading-list/shared";
import { booksRouter } from "./routes/books.routes";
export function createApp(validateResponses = false) {
  const app = express();
  app.use(express.json({ limit: "32kb" }));
  app.use(
    OpenApiValidator.middleware({
      apiSpec: fileURLToPath(
        new URL("../../packages/shared/openapi.json", import.meta.url),
      ),
      validateRequests: { allowUnknownQueryParameters: false },
      validateResponses,
    }),
  );
  app.use("/api/books", booksRouter);
  const errors: ErrorRequestHandler = (error: unknown, req, res, _next) => {
    void _next;
    if (error instanceof AppError) {
      res
        .status(error.code === "BOOK_NOT_FOUND" ? 404 : 400)
        .json({
          code: error.code,
          message: error.message,
          ...(error.details.length ? { details: error.details } : {}),
        });
      return;
    }
    const status =
      typeof error === "object" && error !== null && "status" in error
        ? Number(error.status)
        : 500;
    if (status >= 400 && status < 500) {
      let details: ErrorDetail[] = [];
      if (req.method === "POST" && req.path === "/api/books") {
        try {
          validateBook(
            typeof req.body === "object" && req.body !== null ? req.body : {},
          );
        } catch (validation) {
          if (validation instanceof AppError) details = validation.details;
        }
      }
      res
        .status(400)
        .json({
          code: "VALIDATION_ERROR",
          message: "Проверьте введённые данные.",
          ...(details.length ? { details } : {}),
        });
      return;
    }
    res
      .status(500)
      .json({
        code: "INTERNAL_ERROR",
        message: "Что-то пошло не так. Попробуйте ещё раз.",
      });
  };
  app.use(errors);
  return app;
}
