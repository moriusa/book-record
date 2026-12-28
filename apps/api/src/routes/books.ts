import { Hono, type Context, type MiddlewareHandler } from "hono";
import type { z } from "zod";
import type { BookDatabase } from "../db/lockReader.js";
import { isbn13 } from "../lib/isbn.js";
import { searchBooks } from "./search.js";
import { handleError } from "../middleware/requestLog.js";
import { createBookService } from "../services/book.js";
import type { AppEnv } from "../types/hono.js";

// Public catalog and shelf reads don't need to initialize the write schemas.
// The bundled module is initialized once, after auth, on a route that uses it.
const bookSchemas = () => import("../schemas/book.js");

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

  router.onError(handleError);
  const wantsStamps = (c: Context<AppEnv>) =>
    c.req.query("include") === "stamps";
  router.get("/search", auth, searchBooks);
  router.get("/", auth, async (c) => {
    const raw = c.req.query("isbn");
    // Legacy catalog entries can carry a non-ISBN product number. Allow exact lookup only.
    const isbn = isbn13(raw) ?? (raw && /^\d{13}$/.test(raw) ? raw : null);
    if (raw !== undefined && !isbn)
      return c.json({ message: "ISBNを確認してください。" }, 400);

    return c.json(
      await service.shelf(c.get("user").id, isbn ?? undefined, wantsStamps(c)),
    );
  });

  router.get("/catalog", async (c) => c.json(await service.catalog()));
  router.get("/catalog/:isbn", async (c) => {
    const book = await service.catalogEntry(c.req.param("isbn"));
    return book ? c.json(book) : notFound(c);
  });

  router.post("/bulk", auth, async (c) => {
    const { bulkBooks } = await bookSchemas();
    const input = await readBody(c, bulkBooks);
    if (!input.ok) return input.response;
    const result = await service.registerMany(
      c.get("user").id,
      input.data.books,
      input.data.includeRecords === true,
      wantsStamps(c),
    );
    return c.json(result, 201);
  });

  router.on(["PUT", "POST"], "/manual", auth, async (c) => {
    const { manualBook } = await bookSchemas();
    const input = await readBody(c, manualBook);
    if (!input.ok) return input.response;
    const result = await service.registerManual(
      c.get("user").id,
      input.data,
      wantsStamps(c),
    );
    if (c.req.method === "POST") {
      if (!result.created)
        return c.json(
          { message: "同じタイトル・著者・出版社の本がすでに本棚にあります。" },
          409,
        );
      return c.json(result.book, 201);
    }
    return c.json(result, result.created ? 201 : 200);
  });

  router.post("/", auth, async (c) => {
    const { catalogBook } = await bookSchemas();
    const input = await readBody(c, catalogBook);
    if (!input.ok) return input.response;
    const book = await service.register(
      c.get("user").id,
      input.data,
      wantsStamps(c),
    );
    if (!book)
      return c.json({ message: "この本はすでに本棚に登録されています" }, 409);
    return c.json(book, 201);
  });

  router.get("/:id", auth, async (c) => {
    const { bookId } = await bookSchemas();
    const id = bookId.safeParse(c.req.param("id"));
    if (!id.success) return invalidId(c);
    const book = await service.get(c.get("user").id, id.data);
    return book ? c.json(book) : notFound(c);
  });

  router.patch("/:id", auth, async (c) => {
    const { bookId, updateBook } = await bookSchemas();
    const id = bookId.safeParse(c.req.param("id"));
    if (!id.success) return invalidId(c);
    const input = await readBody(c, updateBook);
    if (!input.ok) return input.response;
    const { saved, book, stamps } = await service.update(
      c.get("user").id,
      id.data,
      input.data,
      wantsStamps(c),
    );
    if (!book) return notFound(c);
    if (!saved) {
      return c.json(
        {
          message: "読書記録が更新されました。最新の内容を確認してください。",
          current: book,
          stamps,
        },
        409,
      );
    }
    return c.json({ ...book, stamps });
  });

  router.delete("/:id", auth, async (c) => {
    const { bookId } = await bookSchemas();
    const id = bookId.safeParse(c.req.param("id"));
    if (!id.success) return invalidId(c);
    const book = await service.remove(c.get("user").id, id.data);
    return book ? c.json(book) : notFound(c);
  });

  return router;
}
