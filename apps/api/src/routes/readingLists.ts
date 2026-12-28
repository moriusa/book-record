import type { Handler } from "hono";
import { lockReader, type Transaction } from "../db/lockReader.js";
import { isAppearance, customDesign } from "../lib/listAppearance.js";
import {
  hasAccess,
  limits,
  membership,
  type Membership,
} from "../services/membership.js";
import { storePolicy } from "../services/storeDeployment.js";
import { StoreError } from "../services/appStore.js";
import { HTTPException } from "hono/http-exception";
import type { Context } from "hono";
import { uuid, ownsBooks, parseOrder, reorder } from "./bookOrder.js";
import { and, asc, eq, max, inArray, count, sql } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/index.js";
import {
  books,
  readingListItems,
  readingLists,
  userBooks,
} from "../db/schema.js";
import { authMiddleware } from "../middleware/auth.js";
import type { AppEnv } from "../types/hono.js";

const readingListsRouter = new Hono<AppEnv>();

// First pass checks quota under the same lock as the write. If a paid
// operation is needed, release the lock, verify, then repeat all checks.
const verify = Symbol("verify");
async function guarded(
  c: Context<AppEnv>,
  write: (
    tx: Transaction,
    member?: Membership,
  ) => Promise<Response | typeof verify>,
) {
  const userId = c.get("user").id;
  const attempt = (m?: Membership) =>
    db.transaction(async (tx) => {
      await lockReader(tx, userId);
      return write(tx, m);
    });
  const result = await attempt();
  if (result !== verify) return result;
  let m: Membership;
  try {
    m = await membership(userId, undefined, c.get("testFlight"));
  } catch (e) {
    if (e instanceof HTTPException && e.status === 401) throw e;
    if (e instanceof StoreError || e instanceof HTTPException)
      return c.json({ code: "LIST_ACCESS_UNAVAILABLE" }, 503);
    throw e;
  }
  const retry = await attempt(m);
  if (retry === verify) return c.json({ code: "LIST_ACCESS_UNAVAILABLE" }, 503);
  return retry;
}

const itemSelection = {
  id: userBooks.id,
  isbn: books.isbn,
  source: books.source,
  title: books.title,
  author: books.author,
  publisher: books.publisher,
  imageUrl: books.imageUrl,
  status: userBooks.status,
  rating: userBooks.rating,
  review: userBooks.review,
  completedAt: userBooks.completedAt,
  readingRevision: userBooks.readingRevision,
  isFavorite: userBooks.isFavorite,
  position: readingListItems.position,
};

const getTitle = (body: unknown) => {
  if (typeof body !== "object" || body === null || !("title" in body)) {
    return null;
  }

  const title = (body as { title?: unknown }).title;
  return typeof title === "string" && title.trim().length > 0
    ? title.trim().slice(0, 80)
    : null;
};

type Reader = Pick<typeof db, "select">;
const compactSelection = {
  id: readingLists.id,
  title: readingLists.title,
  appearance: readingLists.appearance,
  sealCompletion: readingLists.sealCompletion,
};
const owned = (userId: string, id?: string) =>
  and(
    eq(readingLists.userId, userId),
    id ? eq(readingLists.id, id) : undefined,
  );
const missing = { message: "リストが見つかりません" };
const invalid = { message: "指定内容を確認してください。" };

async function getLists(
  conn: Reader,
  userId: string,
  compact: boolean,
  id?: string,
) {
  const lists = await (compact ? conn.select(compactSelection) : conn.select())
    .from(readingLists)
    .where(owned(userId, id))
    .orderBy(asc(readingLists.createdAt));
  if (!lists.length) return [];
  const group = readingListItems.listId;
  const where = inArray(
    group,
    lists.map((l) => l.id),
  );
  const rows = compact
    ? await conn
        .select({
          group,
          id: readingListItems.userBookId,
          position: readingListItems.position,
        })
        .from(readingListItems)
        .where(where)
        .orderBy(readingListItems.position)
    : await conn
        .select({ group, ...itemSelection })
        .from(readingListItems)
        .innerJoin(
          userBooks,
          and(
            eq(readingListItems.userBookId, userBooks.id),
            eq(userBooks.userId, userId),
          ),
        )
        .innerJoin(books, eq(userBooks.bookId, books.id))
        .where(where)
        .orderBy(readingListItems.position);
  const grouped = new Map<string, Omit<(typeof rows)[number], "group">[]>();
  for (const { group, ...item } of rows) {
    const list = grouped.get(group) ?? [];
    list.push(item);
    grouped.set(group, list);
  }
  const ids = lists.flatMap((l) => l.sealCompletion?.ids ?? []);
  const ownedIds = new Set(
    ids.length
      ? (
          await conn
            .select({ id: userBooks.id })
            .from(userBooks)
            .where(
              and(eq(userBooks.userId, userId), inArray(userBooks.id, ids)),
            )
        ).map((b) => b.id)
      : [],
  );
  return lists.map(({ sealCompletion, ...list }) => ({
    ...list,
    ...(sealCompletion
      ? {
          sealCompletion: {
            day: sealCompletion.day,
            ids: sealCompletion.ids.filter((i) => ownedIds.has(i)),
          },
        }
      : {}),
    items: grouped.get(list.id) ?? [],
  }));
}

readingListsRouter.get("/", authMiddleware, async (c) =>
  c.json(
    await getLists(db, c.get("user").id, c.req.query("view") === "compact"),
  ),
);
readingListsRouter.get("/:id", authMiddleware, async (c) => {
  const id = uuid(c.req.param("id"));
  if (!id) return c.json(invalid, 400);
  const [list] = await getLists(
    db,
    c.get("user").id,
    c.req.query("view") === "compact",
    id,
  );
  return list ? c.json(list) : c.json(missing, 404);
});

const saveList: Handler<AppEnv> = async (c) => {
  const create = c.req.method === "POST";
  const id = uuid(c.req.param("id"));
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    (!create && !id)
  )
    return c.json(invalid, 400);
  const title = getTitle(body);
  if ((create || "title" in body || !("appearance" in body)) && !title)
    return c.json({ message: "リスト名を入力してください" }, 400);
  const { appearance } = body;
  if (appearance != null && !isAppearance(appearance))
    return c.json(invalid, 400);
  const userId = c.get("user").id;
  const compact = c.req.query("view") === "compact";
  return guarded(c, async (tx, m) => {
    const policy = storePolicy(process.env);
    if (create && policy.limits) {
      const [{ used }] = await tx
        .select({ used: count() })
        .from(readingLists)
        .where(owned(userId));
      if (used >= limits.lists) {
        if (!m) return verify;
        if (!hasAccess(m))
          return c.json({ code: "LIST_LIMIT", used, listLimits: limits }, 403);
      }
    }
    if (appearance && customDesign(appearance)) {
      if (!create) {
        const [target] = await tx
          .select({ id: readingLists.id })
          .from(readingLists)
          .where(owned(userId, id!));
        if (!target) return c.json(missing, 404);
      }
      if (policy.enabled && !m) return verify;
      if (
        policy.enabled
          ? !m || !hasAccess(m)
          : process.env.LIST_DESIGN_ENABLED !== "true"
      )
        return c.json(
          {
            code: "LIST_DESIGN_REQUIRED",
            message: "この装丁は現在利用できません。",
          },
          403,
        );
    }
    const [saved] = create
      ? await tx
          .insert(readingLists)
          .values({ userId, title: title!, appearance })
          .returning({ id: readingLists.id })
      : await tx
          .update(readingLists)
          .set({ title: title ?? undefined, appearance, updatedAt: new Date() })
          .where(owned(userId, id!))
          .returning({ id: readingLists.id });
    if (!saved) return c.json(missing, 404);
    return c.json(
      (await getLists(tx, userId, compact, saved.id))[0],
      create ? 201 : 200,
    );
  });
};
readingListsRouter.post("/", authMiddleware, saveList);
readingListsRouter.patch("/:id", authMiddleware, saveList);

readingListsRouter.delete("/:id", authMiddleware, async (c) => {
  const userId = c.get("user").id,
    id = uuid(c.req.param("id"));
  if (!id) return c.json(invalid, 400);
  return db.transaction(async (tx) => {
    await lockReader(tx, userId);
    const [deleted] = await tx
      .delete(readingLists)
      .where(owned(userId, id))
      .returning({ id: readingLists.id });
    return deleted ? c.json(null) : c.json(missing, 404);
  });
});

readingListsRouter.put("/favorites/:userBookId", authMiddleware, async (c) => {
  const user = c.get("user");
  const raw = await c.req.text();
  let desired: boolean | undefined;
  if (raw.length !== 0) {
    const body = await c.req.json().catch(() => null);
    if (typeof body?.isFavorite !== "boolean") {
      return c.json(
        { message: "isFavorite は true または false で指定してください。" },
        400,
      );
    }
    desired = body.isFavorite;
  }
  const owned = and(
    eq(userBooks.id, c.req.param("userBookId")),
    eq(userBooks.userId, user.id),
  );
  const result = await db.transaction(async (tx) => {
    const fields = { isFavorite: userBooks.isFavorite };
    const [current] = await tx
      .select(fields)
      .from(userBooks)
      .where(owned)
      .for("update");
    if (!current || current.isFavorite === desired) return current;

    // Only a genuinely empty body from a legacy client toggles the locked row.
    const [updated] = await tx
      .update(userBooks)
      .set({
        isFavorite: desired ?? !current.isFavorite,
        updatedAt: new Date(),
      })
      .where(owned)
      .returning(fields);
    return updated;
  });
  if (!result) return c.json({ message: "本が見つかりません" }, 404);
  return c.json(result);
});

const editItems: Handler<AppEnv> = async (c) => {
  const userId = c.get("user").id,
    id = uuid(c.req.param("id")),
    book = uuid(c.req.param("userBookId"));
  const order = book
    ? null
    : parseOrder(await c.req.json().catch(() => null), false);
  if (
    !id ||
    (!book && !order) ||
    (!book && c.req.param("userBookId") !== undefined)
  )
    return c.json(invalid, 400);
  return guarded(c, async (tx, m) => {
    const [list] = await tx
      .select({ id: readingLists.id })
      .from(readingLists)
      .where(owned(userId, id));
    if (!list) return c.json(missing, 404);
    if (order) {
      const state = await reorder(tx, userId, "list", id, order);
      if (state === "invalid") return c.json(invalid, 400);
      if (state === "conflict")
        return c.json({ message: "リストが更新されました。" }, 409);
      if (state === "saved")
        await tx
          .update(readingLists)
          .set({ updatedAt: new Date() })
          .where(owned(userId, id));
    } else if (book) {
      if (!(await ownsBooks(tx, userId, [book]))) return c.json(invalid, 400);
      const group = eq(readingListItems.listId, id);
      if (c.req.method === "DELETE") {
        await tx
          .delete(readingListItems)
          .where(and(group, eq(readingListItems.userBookId, book)));
      } else {
        const [last] = await tx
          .select({
            position: max(readingListItems.position),
            used: count(),
            duplicate: sql<boolean>`coalesce(bool_or(${readingListItems.userBookId}=${book}::uuid),false)`,
          })
          .from(readingListItems)
          .where(group);
        if (
          !last.duplicate &&
          storePolicy(process.env).limits &&
          last.used >= limits.books
        ) {
          if (!m) return verify;
          if (!hasAccess(m))
            return c.json(
              { code: "LIST_BOOK_LIMIT", used: last.used, listLimits: limits },
              403,
            );
        }
        await tx
          .insert(readingListItems)
          .values({
            listId: id,
            userBookId: book,
            position: (last.position ?? 0) + 1,
          })
          .onConflictDoNothing({
            target: [readingListItems.listId, readingListItems.userBookId],
          });
      }
    }
    return c.json(
      (await getLists(tx, userId, c.req.query("view") === "compact", id))[0],
    );
  });
};
readingListsRouter.put("/:id/order", authMiddleware, editItems);
readingListsRouter.on(
  ["PUT", "DELETE"],
  "/:id/items/:userBookId",
  authMiddleware,
  editItems,
);
export default readingListsRouter;
