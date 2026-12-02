import type { ErrorResponse } from "@reading-list/shared";
export function apiError(error: unknown): ErrorResponse {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data;
    if (
      typeof data === "object" &&
      data !== null &&
      "code" in data &&
      "message" in data &&
      typeof data.message === "string"
    )
      return data as ErrorResponse;
  }
  return {
    code: "INTERNAL_ERROR",
    message: "Что-то пошло не так. Попробуйте ещё раз.",
  };
}
