import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { booksApi } from "./books-api";
import { formReducer } from "./add-book-form-slice";
export const makeStore = () =>
  configureStore({
    reducer: { booksApi: booksApi.reducer, addBookForm: formReducer },
    middleware: (getDefault) => getDefault().concat(booksApi.middleware),
  });
export type AppStore = ReturnType<typeof makeStore>;
export const useAppDispatch = useDispatch.withTypes<AppStore["dispatch"]>();
export const useAppSelector =
  useSelector.withTypes<ReturnType<AppStore["getState"]>>();
