import mongoose from "mongoose";
import { BOOK_STATUSES } from "@reading-list/shared";
const schema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      validate: (value: string) => [...value].length <= 200,
    },
    author: {
      type: String,
      required: true,
      validate: (value: string) => [...value].length <= 100,
    },
    status: { type: String, required: true, enum: BOOK_STATUSES },
  },
  { timestamps: true, strict: "throw", versionKey: false },
);
export const BookModel = mongoose.model("Book", schema);
