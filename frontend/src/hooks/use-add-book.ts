import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AppError, validateBook } from "@reading-list/shared";
import { useAppDispatch, useAppSelector } from "../store/store";
import { useCreateBookMutation } from "../store/books-api";
import { editField, resetForm, setErrors } from "../store/add-book-form-slice";
import { apiError } from "../lib/api-errors";
export function useAddBook() {
  const draft = useAppSelector((state) => state.addBookForm);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [create, result] = useCreateBookMutation();
  const saving = useRef(false);
  async function save() {
    if (saving.current) return;
    dispatch(setErrors([]));
    try {
      const body = validateBook(draft);
      saving.current = true;
      await create(body).unwrap();
      dispatch(resetForm());
      void navigate("/");
    } catch (error) {
      dispatch(
        setErrors(
          error instanceof AppError
            ? error.details
            : (apiError(error).details ?? []),
        ),
      );
    } finally {
      saving.current = false;
    }
  }
  return {
    draft,
    save,
    isLoading: result.isLoading,
    error: result.error ? apiError(result.error).message : undefined,
    edit: (field: "title" | "author" | "status", value: string) =>
      dispatch(editField({ field, value })),
  };
}
