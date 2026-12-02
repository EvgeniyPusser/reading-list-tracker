import { describe, expect, it } from "vitest";
import { validateBook } from "../../packages/shared/src/book-rules";

describe("book validation", () => {
  it("trims outer whitespace, keeps inner spaces and defaults the status", () => {
    expect(
      validateBook({ title: "  Война  и мир ", author: " Толстой " }),
    ).toEqual({
      title: "Война  и мир",
      author: "Толстой",
      status: "want_to_read",
    });
  });
  it.each(["want_to_read", "reading", "read"])("accepts %s", (status) => {
    expect(validateBook({ title: "X", author: "Y", status }).status).toBe(
      status,
    );
  });
  it("accepts exact limits after trimming", () => {
    expect(
      validateBook({ title: ` ${"x".repeat(200)} `, author: "y".repeat(100) })
        .title,
    ).toHaveLength(200);
  });
  it.each([
    {},
    { title: "", author: "" },
    { title: "  ", author: " " },
    { title: "x".repeat(201), author: "y".repeat(101) },
  ])("reports both field errors for %j", (input) => {
    try {
      validateBook(input);
      throw new Error("accepted");
    } catch (error) {
      expect(error).toMatchObject({
        code: "VALIDATION_ERROR",
        details: [{ field: "title" }, { field: "author" }],
      });
    }
  });
  it.each(["done", "", "Читаю", null, 1])("rejects status %j", (status) => {
    expect(() => validateBook({ title: "X", author: "Y", status })).toThrow();
  });
});
