import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/index.js";
import { lockReader } from "../db/lockReader.js";
import {
  bookCollectionItems as links,
  bookCollections as groups,
  books,
  userBooks,
} from "../db/schema.js";
import { authMiddleware } from "../middleware/auth.js";
import type { AppEnv } from "../types/hono.js";
import { uuid, ownsBooks, parseOrder, reorder } from "./bookOrder.js";

const collectionsRouter = new Hono<AppEnv>();
const missing = { message: "10選に登録されていません" };
const invalid = { message: "本棚に登録済みの本を指定してください" };

async function getCollection(
  conn: Pick<typeof db, "select">,
  userId: string,
  compact: boolean,
) {
  const [group] = await (
    compact ? conn.select({ id: groups.id }) : conn.select()
  )
    .from(groups)
    .where(eq(groups.userId, userId));
  if (!group) return null;
  const where = eq(links.collectionId, group.id);
  const items = compact
    ? await conn
        .select({ id: links.userBookId, position: links.position })
        .from(links)
        .where(where)
        .orderBy(links.position)
    : await conn
        .select({
          id: userBooks.id,
          isbn: books.isbn,
          title: books.title,
          author: books.author,
          imageUrl: books.imageUrl,
          position: links.position,
        })
        .from(links)
        .innerJoin(
          userBooks,
          and(eq(links.userBookId, userBooks.id), eq(userBooks.userId, userId)),
        )
        .innerJoin(books, eq(userBooks.bookId, books.id))
        .where(where)
        .orderBy(links.position);
  return compact && !items.length ? null : { ...group, items };
}

collectionsRouter.get("/", authMiddleware, async (c) => {
  const group = await getCollection(
    db,
    c.get("user").id,
    c.req.query("view") === "compact",
  );
  return c.json(group ? [group] : []);
});

collectionsRouter.post("/items", authMiddleware, async (c) => {
  const userId = c.get("user").id;
  const book = uuid((await c.req.json().catch(() => null))?.userBookId);
  if (!book) return c.json(invalid, 400);
  return db.transaction(async (tx) => {
    await lockReader(tx, userId);
    if (!(await ownsBooks(tx, userId, [book]))) return c.json(invalid, 400);
    const [existing] = await tx
      .select({ id: groups.id })
      .from(groups)
      .where(eq(groups.userId, userId));
    const group =
      existing ??
      (
        await tx.insert(groups).values({ userId }).returning({ id: groups.id })
      )[0];
    const current = await tx
      .select()
      .from(links)
      .where(eq(links.collectionId, group.id))
      .orderBy(links.position);
    if (current.some((i) => i.userBookId === book))
      return c.json({ message: "この本はすでに10選に追加されています" }, 409);
    if (current.length >= 10)
      return c.json({ message: "名刺代わりの本10選は10冊までです" }, 409);
    await tx.insert(links).values({
      collectionId: group.id,
      userBookId: book,
      position: (current.at(-1)?.position ?? 0) + 1,
    });
    await tx
      .update(groups)
      .set({ updatedAt: new Date() })
      .where(eq(groups.id, group.id));
    return c.json(
      await getCollection(tx, userId, c.req.query("view") === "compact"),
      201,
    );
  });
});

collectionsRouter.delete("/items/:userBookId", authMiddleware, async (c) => {
  const userId = c.get("user").id,
    book = uuid(c.req.param("userBookId"));
  if (!book) return c.json(invalid, 400);
  return db.transaction(async (tx) => {
    await lockReader(tx, userId);
    const [group] = await tx
      .select({ id: groups.id })
      .from(groups)
      .where(eq(groups.userId, userId));
    if (!group) return c.json(missing, 404);
    const where = eq(links.collectionId, group.id);
    const [removed] = await tx
      .delete(links)
      .where(and(where, eq(links.userBookId, book)))
      .returning({ id: links.userBookId });
    if (!removed) return c.json(missing, 404);
    const [left] = await tx
      .select({ id: links.userBookId })
      .from(links)
      .where(where)
      .limit(1);
    if (!left) {
      await tx.delete(groups).where(eq(groups.id, group.id));
      return c.json(null);
    }
    await tx
      .update(groups)
      .set({ updatedAt: new Date() })
      .where(eq(groups.id, group.id));
    return c.json(
      await getCollection(tx, userId, c.req.query("view") === "compact"),
    );
  });
});

collectionsRouter.put("/:id/order", authMiddleware, async (c) => {
  const userId = c.get("user").id,
    id = uuid(c.req.param("id"));
  const order = parseOrder(await c.req.json().catch(() => null), true);
  if (!id || !order)
    return c.json({ message: "並び順を確認してください。" }, 400);
  return db.transaction(async (tx) => {
    await lockReader(tx, userId);
    const where = and(eq(groups.id, id), eq(groups.userId, userId));
    const [group] = await tx
      .select({ id: groups.id })
      .from(groups)
      .where(where);
    if (!group) return c.json(missing, 404);
    const state = await reorder(tx, userId, "ten", id, order);
    if (state === "invalid") return c.json(invalid, 400);
    if (state === "conflict")
      return c.json({ message: "10選が更新されました。" }, 409);
    if (state === "saved")
      await tx.update(groups).set({ updatedAt: new Date() }).where(where);
    return c.json(
      await getCollection(tx, userId, c.req.query("view") === "compact"),
    );
  });
});

export default collectionsRouter;
