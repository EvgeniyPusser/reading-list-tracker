import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ErrorDetail } from "@reading-list/shared";
const initialState = {
  title: "",
  author: "",
  status: "want_to_read",
  fieldErrors: {} as Record<string, string>,
};
const slice = createSlice({
  name: "addBookForm",
  initialState,
  reducers: {
    editField(
      state,
      action: PayloadAction<{
        field: "title" | "author" | "status";
        value: string;
      }>,
    ) {
      state[action.payload.field] = action.payload.value;
      delete state.fieldErrors[action.payload.field];
    },
    setErrors(state, action: PayloadAction<ErrorDetail[]>) {
      state.fieldErrors = Object.fromEntries(
        action.payload.map((detail) => [detail.field, detail.message]),
      );
    },
    resetForm() {
      return initialState;
    },
  },
});
export const { editField, setErrors, resetForm } = slice.actions;
export const formReducer = slice.reducer;
