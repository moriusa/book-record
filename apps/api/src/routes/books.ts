import { Hono, type Context, type MiddlewareHandler } from "hono";
import type { z } from "zod";
import {
  bookId,
  bulkBooks,
  catalogBook,
  manualBook,
  updateBook,
} from "../schemas/book.js";
import { createBookService, type BookDatabase } from "../services/book.js";
import type { AppEnv } from "../types/hono.js";

const notFound = (c: Context<AppEnv>) =>
  c.json({ message: "Book not found" }, 404);
const invalidId = (c: Context<AppEnv>) =>
  c.json({ message: "本のIDが正しくありません" }, 400);

async function readBody<T>(c: Context<AppEnv>, schema: z.ZodType<T>) {
  const raw: unknown = await c.req.json().catch(() => undefined);
  const result = schema.safeParse(raw, {
    error: () => "入力内容を確認してください",
  });
  if (!result.success) {
    const { message, path } = result.error.issues[0];
    return {
      ok: false,
      response: c.json({ message, field: path.join(".") }, 400),
    } as const;
  }
  return { ok: true, data: result.data } as const;
}

export function createBooksRouter(
  db: BookDatabase,
  auth: MiddlewareHandler<AppEnv>,
) {
  const router = new Hono<AppEnv>();
  const service = createBookService(db);

  router.onError((error, c) => {
    // Drizzle errors can include query parameters such as private reviews.
    console.error("Books API failed", c.req.method, error.name);
    return c.json({ message: "本棚の処理に失敗しました" }, 500);
  });

  router.get("/", auth, async (c) =>
    c.json(await service.list(c.get("user").id, c.req.query("isbn"))),
  );

  router.get("/catalog", async (c) => c.json(await service.catalog()));
  router.get("/catalog/:isbn", async (c) => {
    const book = await service.catalogEntry(c.req.param("isbn"));
    return book ? c.json(book) : notFound(c);
  });

  router.post("/bulk", auth, async (c) => {
    const input = await readBody(c, bulkBooks);
    if (!input.ok) return input.response;
    const result = await service.registerMany(
      c.get("user").id,
      input.data.books,
    );
    return c.json(result, 201);
  });

  router.post("/manual", auth, async (c) => {
    const input = await readBody(c, manualBook);
    if (!input.ok) return input.response;
    const book = await service.register(c.get("user").id, input.data);
    return c.json(book, 201);
  });

  router.post("/", auth, async (c) => {
    const input = await readBody(c, catalogBook);
    if (!input.ok) return input.response;
    const book = await service.register(c.get("user").id, input.data);
    if (!book)
      return c.json({ message: "この本はすでに本棚に登録されています" }, 409);
    return c.json(book, 201);
  });

  router.get("/:id", auth, async (c) => {
    const id = bookId.safeParse(c.req.param("id"));
    if (!id.success) return invalidId(c);
    const book = await service.get(c.get("user").id, id.data);
    return book ? c.json(book) : notFound(c);
  });

  router.patch("/:id", auth, async (c) => {
    const id = bookId.safeParse(c.req.param("id"));
    if (!id.success) return invalidId(c);
    const input = await readBody(c, updateBook);
    if (!input.ok) return input.response;
    const book = await service.update(c.get("user").id, id.data, input.data);
    return book ? c.json(book) : notFound(c);
  });

  router.delete("/:id", auth, async (c) => {
    const id = bookId.safeParse(c.req.param("id"));
    if (!id.success) return invalidId(c);
    const book = await service.remove(c.get("user").id, id.data);
    return book ? c.json(book) : notFound(c);
  });

  return router;
}
