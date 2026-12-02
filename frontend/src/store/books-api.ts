import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Book, BookStatus, CreateBookRequest } from "@reading-list/shared";
export const booksApi = createApi({
  reducerPath: "booksApi",
  baseQuery: fetchBaseQuery({
    baseUrl:
      typeof window === "undefined" || import.meta.env.MODE === "test"
        ? "http://localhost:3000/api"
        : "/api",
  }),
  tagTypes: ["Book"],
  endpoints: (build) => ({
    listBooks: build.query<{ items: Book[] }, BookStatus | undefined>({
      query: (status) => ({ url: "books", params: status ? { status } : {} }),
      providesTags: ["Book"],
    }),
    createBook: build.mutation<Book, CreateBookRequest>({
      query: (body) => ({ url: "books", method: "POST", body }),
      invalidatesTags: (_result, error) => (error ? [] : ["Book"]),
    }),
    updateBookStatus: build.mutation<Book, { id: string; status: BookStatus }>({
      query: ({ id, status }) => ({
        url: `books/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_result, error) => (error ? [] : ["Book"]),
    }),
  }),
});
export const {
  useListBooksQuery,
  useCreateBookMutation,
  useUpdateBookStatusMutation,
} = booksApi;
