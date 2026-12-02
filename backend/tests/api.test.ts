import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { createApp } from "../src/app";
import { BookModel } from "../src/models/book.model";

const app = createApp(true);
let mongo: MongoMemoryServer;
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
beforeEach(async () => {
  await BookModel.deleteMany({});
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
const add = (title = " Дюна ") =>
  request(app).post("/api/books").send({ title, author: " Герберт " });
describe("contract validated API", () => {
  it("returns all localized field errors for empty text", async () => {
    const result = await request(app)
      .post("/api/books")
      .send({ title: " ", author: "" });
    expect(result.status).toBe(400);
    expect(result.body.details).toEqual([
      { field: "title", message: "Укажите название книги." },
      { field: "author", message: "Укажите автора книги." },
    ]);
  });
  it("counts unicode characters consistently and trims before checking limits", async () => {
    const result = await request(app)
      .post("/api/books")
      .send({
        title: ` ${"📚".repeat(200)} `,
        author: ` ${"📚".repeat(100)} `,
      });
    expect(result.status).toBe(201);
    expect(result.body.title).toBe("📚".repeat(200));
  });
  it("creates persistent books, permits duplicates and returns Location", async () => {
    const response = await add();
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      title: "Дюна",
      author: "Герберт",
      status: "want_to_read",
    });
    expect(response.headers.location).toBe(`/api/books/${response.body.id}`);
    await add();
    expect((await request(app).get("/api/books")).body.items).toHaveLength(2);
  });
  it("filters, sorts with id tie break, preserves position and supports all transitions", async () => {
    const date = new Date("2026-01-01");
    const firstDoc = await BookModel.create({
      title: "First",
      author: "Герберт",
      status: "want_to_read",
      createdAt: date,
    });
    const secondDoc = await BookModel.create({
      title: "Second",
      author: "Герберт",
      status: "want_to_read",
      createdAt: date,
    });
    const first = { id: firstDoc._id.toString() };
    const second = { id: secondDoc._id.toString() };
    expect(
      (await request(app).get("/api/books")).body.items.map(
        (b: { id: string }) => b.id,
      ),
    ).toEqual([second.id, first.id]);
    for (const status of ["reading", "read", "want_to_read", "want_to_read"]) {
      const changed = await request(app)
        .patch(`/api/books/${first.id}`)
        .send({ status });
      expect(changed.status).toBe(200);
      expect(changed.body).toMatchObject({
        title: "First",
        author: "Герберт",
        status,
        createdAt: "2026-01-01T00:00:00.000Z",
      });
    }
    await request(app)
      .patch(`/api/books/${first.id}`)
      .send({ status: "reading" });
    expect(
      (await request(app).get("/api/books?status=reading")).body.items.map(
        (b: { id: string }) => b.id,
      ),
    ).toEqual([first.id]);
    expect(
      (await request(app).get("/api/books?status=read")).body.items,
    ).toEqual([]);
  });
  it.each([
    {},
    { title: " ", author: "" },
    { title: "x".repeat(201), author: "Y" },
    { title: "X", author: "y".repeat(101) },
    { title: "X", author: "Y", status: "done" },
    { title: "X", author: "Y", $where: "1" },
    { title: 1, author: "Y" },
  ])("rejects invalid create %j", async (input) => {
    const response = await request(app).post("/api/books").send(input);
    expect(response.status).toBe(400);
    expect(response.body.code).toBe("VALIDATION_ERROR");
    expect(await BookModel.countDocuments()).toBe(0);
  });
  it("returns consistent errors for invalid queries, ids, patch bodies and malformed JSON", async () => {
    for (const url of [
      "/api/books?status=done",
      "/api/books?status[$ne]=read",
      "/api/books?extra=1",
    ])
      expect((await request(app).get(url)).status).toBe(400);
    for (const [id, body] of [
      ["bad", { status: "read" }],
      ["0".repeat(24), {}],
      ["0".repeat(24), { status: "read", title: "X" }],
    ])
      expect(
        (await request(app).patch(`/api/books/${id}`).send(body)).status,
      ).toBe(400);
    expect(
      (
        await request(app)
          .patch(`/api/books/${"0".repeat(24)}`)
          .send({ status: "read" })
      ).status,
    ).toBe(404);
    const malformed = await request(app)
      .post("/api/books")
      .set("Content-Type", "application/json")
      .send("{");
    expect(malformed.status).toBe(400);
    expect(malformed.body.code).toBe("VALIDATION_ERROR");
  });
  it("hides internal failures", async () => {
    const { vi } = await import("vitest");
    const spy = vi.spyOn(BookModel, "find").mockImplementationOnce(() => {
      throw new Error("secret");
    });
    const result = await request(app).get("/api/books");
    spy.mockRestore();
    expect(result.status).toBe(500);
    expect(result.body).toEqual({
      code: "INTERNAL_ERROR",
      message: "Что-то пошло не так. Попробуйте ещё раз.",
    });
  });
});
