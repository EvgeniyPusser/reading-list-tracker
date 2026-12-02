import { expect, it } from "vitest";
import { parseFilter } from "../src/lib/status";
import {
  formReducer,
  editField,
  setErrors,
  resetForm,
} from "../src/store/add-book-form-slice";
it("parses supported filters and falls back to all", () => {
  for (const status of ["read", "reading", "want_to_read"])
    expect(parseFilter(status)).toBe(status);
  for (const status of [null, "", "unknown"])
    expect(parseFilter(status)).toBeUndefined();
});
it("keeps the draft on failure, clears only edited errors and resets on success", () => {
  let state = formReducer(
    undefined,
    editField({ field: "title", value: "Дюна" }),
  );
  state = formReducer(
    state,
    setErrors([
      { field: "title", message: "Ошибка" },
      { field: "author", message: "Автор" },
    ]),
  );
  expect(state.title).toBe("Дюна");
  state = formReducer(state, editField({ field: "title", value: "Дюна 2" }));
  expect(state.fieldErrors).toEqual({ author: "Автор" });
  expect(formReducer(state, resetForm())).toMatchObject({
    title: "",
    author: "",
    status: "want_to_read",
    fieldErrors: {},
  });
});
