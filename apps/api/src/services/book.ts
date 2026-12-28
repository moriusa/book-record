import { randomUUID } from "node:crypto";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { lockReader, type BookDatabase } from "../db/lockReader.js";
import { awardStamps, stampsFor } from "./readingStamps.js";
import { completeLists } from "./studySeals.js";
import { books, userBooks } from "../db/schema.js";
import { normalizeRakutenBookGenres } from "../lib/rakutenBookGenres.js";
import type { CatalogBook, ManualBook, RecordUpdate } from "../schemas/book.js";

const bookSelection = {
  id: userBooks.id,
  isbn: books.isbn,
  source: books.source,
  title: books.title,
  author: books.author,
  publisher: books.publisher,
  series: books.series,
  salesDate: books.salesDate,
  imageUrl: books.imageUrl,
  bookFormat: books.bookFormat,
  description: books.description,
  booksGenreId: books.booksGenreId,
  status: userBooks.status,
  rating: userBooks.rating,
  review: userBooks.review,
  completedAt: userBooks.completedAt,
  readingRevision: userBooks.readingRevision,
  isFavorite: userBooks.isFavorite,
  createdAt: userBooks.createdAt,
  updatedAt: userBooks.updatedAt,
};

const catalogBookSelection = {
  isbn: books.isbn,
  title: books.title,
  author: books.author,
  publisherName: books.publisher,
  seriesName: books.series,
  salesDate: books.salesDate,
  largeImageUrl: books.imageUrl,
  size: books.bookFormat,
  itemCaption: books.description,
  booksGenreId: books.booksGenreId,
};

const ownedRecord = (userId: string, id: string) =>
  and(eq(userBooks.userId, userId), eq(userBooks.id, id));

async function findRecord(db: BookDatabase, userId: string, id: string) {
  const [record] = await db
    .select(bookSelection)
    .from(userBooks)
    .innerJoin(books, eq(userBooks.bookId, books.id))
    .where(ownedRecord(userId, id))
    .limit(1);
  return record;
}

const unknownAuthor = "著者・サークル名未登録";
const normalized = (s: string | null) =>
  (s ?? "").normalize("NFKC").trim().toLowerCase();

function readingFields(book: ManualBook | CatalogBook) {
  return {
    status: book.status,
    rating: book.rating ?? null,
    review: book.review ?? null,
    completedAt:
      book.status === "COMPLETED" ? (book.completedAt ?? null) : null,
  };
}

function catalogEntry(input: CatalogBook) {
  return {
    catalog: {
      isbn: input.isbn,
      title: input.title,
      author: input.author,
      publisher: input.publisherName,
      series: input.seriesName,
      salesDate: input.salesDate,
      imageUrl: input.largeImageUrl,
      bookFormat: input.size,
      description: input.itemCaption,
      booksGenreId: normalizeRakutenBookGenres(input.booksGenreId),
    },
    reading: readingFields(input),
  };
}

async function registerCatalog(
  db: BookDatabase,
  userId: string,
  input: CatalogBook[],
  includeRecords: boolean,
  includeStamps: boolean,
) {
  const entries = input.map(catalogEntry);
  const byIsbn = new Map(entries.map((e) => [e.catalog.isbn, e]));
  const requested = [...byIsbn.keys()];
  // Take catalog and shelf locks in ISBN order even for reversed batches.
  const sorted = [...requested].sort();
  return db.transaction(async (tx) => {
    await lockReader(tx, userId);
    await tx
      .insert(books)
      .values(sorted.map((isbn) => byIsbn.get(isbn)!.catalog))
      .onConflictDoUpdate({
        target: books.isbn,
        set: { booksGenreId: sql`excluded.books_genre_id` },
        setWhere: and(
          eq(books.source, "catalog"),
          isNull(books.booksGenreId),
          sql`excluded.books_genre_id is not null`,
        ),
      });
    const rows = await tx
      .select({ id: books.id, isbn: books.isbn })
      .from(books)
      .where(and(eq(books.source, "catalog"), inArray(books.isbn, sorted)))
      .orderBy(books.isbn);
    if (rows.length !== sorted.length) throw new Error("Incomplete catalog");
    const inserted = await tx
      .insert(userBooks)
      .values(
        rows.map((row) => ({
          userId,
          bookId: row.id,
          ...byIsbn.get(row.isbn)!.reading,
        })),
      )
      .onConflictDoNothing({ target: [userBooks.userId, userBooks.bookId] })
      .returning({
        bookId: userBooks.bookId,
        id: userBooks.id,
        status: userBooks.status,
      });
    const added = new Map(inserted.map((x) => [x.bookId, x]));
    const created = new Set(
      rows.filter((row) => added.has(row.id)).map((row) => row.isbn),
    );
    const catalogIds = new Map(rows.map((row) => [row.isbn, row.id]));
    const finished = requested.flatMap((isbn) => {
      const entry = added.get(catalogIds.get(isbn)!);
      return entry?.status === "COMPLETED" ? [entry.id] : [];
    });
    if (finished.length) await awardStamps(tx, userId, finished);
    const result = {
      ...(includeStamps ? { stamps: await stampsFor(tx, userId) } : {}),
      createdIsbns: requested.filter((i) => created.has(i)),
      skippedIsbns: requested.filter((i) => !created.has(i)),
    };
    if (!includeRecords) return { ...result, records: undefined };
    const details = await tx
      .select(bookSelection)
      .from(userBooks)
      .innerJoin(books, eq(books.id, userBooks.bookId))
      .where(and(eq(userBooks.userId, userId), inArray(books.isbn, requested)));
    const records = new Map(details.map((record) => [record.isbn, record]));
    if (records.size !== requested.length) throw new Error("Incomplete shelf");
    return { ...result, records: requested.map((i) => records.get(i)!) };
  });
}

export function createBookService(db: BookDatabase) {
  function list(conn: BookDatabase, userId: string, isbn?: string) {
    return conn
      .select(bookSelection)
      .from(userBooks)
      .innerJoin(books, eq(userBooks.bookId, books.id))
      .where(
        and(
          eq(userBooks.userId, userId),
          isbn ? eq(books.isbn, isbn) : undefined,
        ),
      );
  }

  return {
    async shelf(
      userId: string,
      isbn: string | undefined,
      includeStamps: boolean,
    ) {
      if (!includeStamps) return list(db, userId, isbn);
      // Return the shelf and stamps from one consistent snapshot.
      return db.transaction(
        async (tx) => ({
          books: await list(tx, userId, isbn),
          stamps: await stampsFor(tx, userId),
        }),
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );
    },

    get(userId: string, id: string) {
      return findRecord(db, userId, id);
    },

    catalog() {
      return db
        .select({ isbn: books.isbn })
        .from(books)
        .where(eq(books.source, "catalog"));
    },

    async catalogEntry(isbn: string) {
      const [book] = await db
        .select(catalogBookSelection)
        .from(books)
        .where(and(eq(books.isbn, isbn), eq(books.source, "catalog")))
        .limit(1);
      return book;
    },

    registerMany(
      userId: string,
      books: CatalogBook[],
      includeRecords: boolean,
      includeStamps: boolean,
    ) {
      return registerCatalog(db, userId, books, includeRecords, includeStamps);
    },
    async register(userId: string, book: CatalogBook, includeStamps: boolean) {
      const result = await registerCatalog(
        db,
        userId,
        [book],
        true,
        includeStamps,
      );
      if (result.skippedIsbns.length) return null;
      if (!result.records?.length) throw new Error("Missing book");
      return { ...result.records[0], stamps: result.stamps };
    },
    registerManual(userId: string, body: ManualBook, includeStamps: boolean) {
      const title = body.title,
        author = body.author?.trim() || unknownAuthor,
        publisher = body.publisherName?.trim() || null;
      const reading = readingFields(body);
      return db.transaction(async (tx) => {
        await lockReader(tx, userId);
        const existing = await tx
          .select({
            id: userBooks.id,
            title: books.title,
            author: books.author,
            publisher: books.publisher,
          })
          .from(userBooks)
          .innerJoin(books, eq(userBooks.bookId, books.id))
          .where(
            and(
              eq(userBooks.userId, userId),
              eq(books.ownerUserId, userId),
              eq(books.source, "manual"),
            ),
          )
          .orderBy(userBooks.createdAt, userBooks.id);
        const match = existing.find(
          (row) =>
            normalized(row.title) === normalized(title) &&
            normalized(row.author.trim() || unknownAuthor) ===
              normalized(author) &&
            normalized(row.publisher) === normalized(publisher),
        );
        let id = match?.id;
        if (!id) {
          const [book] = await tx
            .insert(books)
            .values({
              isbn: "manual-" + randomUUID(),
              source: "manual",
              ownerUserId: userId,
              title,
              author,
              publisher,
            })
            .returning({ id: books.id });
          const [added] = await tx
            .insert(userBooks)
            .values({ userId, bookId: book.id, ...reading })
            .returning({ id: userBooks.id });
          id = added.id;
          if (reading.status === "COMPLETED")
            await awardStamps(tx, userId, [id]);
        }
        const book = await findRecord(tx, userId, id);
        if (!book) throw new Error("Missing manual book");
        return {
          created: !match,
          book: includeStamps
            ? { ...book, stamps: await stampsFor(tx, userId) }
            : book,
        };
      });
    },
    update(
      userId: string,
      id: string,
      patch: RecordUpdate,
      includeStamps: boolean,
    ) {
      const { expectedRevision, status, rating, review, completedAt } = patch;
      return db.transaction(async (tx) => {
        await lockReader(tx, userId);
        const [before] =
          status === "COMPLETED"
            ? await tx
                .select({ status: userBooks.status })
                .from(userBooks)
                .where(ownedRecord(userId, id))
            : [];
        const [saved] = await tx
          .update(userBooks)
          .set({
            status,
            rating,
            review,
            completedAt: status && status !== "COMPLETED" ? null : completedAt,
            readingRevision: sql`${userBooks.readingRevision} + 1`,
            updatedAt: sql`now()`,
          })
          .where(
            and(
              ownedRecord(userId, id),
              expectedRevision === undefined
                ? undefined
                : eq(userBooks.readingRevision, expectedRevision),
            ),
          )
          .returning({ id: userBooks.id });
        const book = await findRecord(tx, userId, id);
        if (saved && book?.status === "COMPLETED") {
          if (before && before.status !== "COMPLETED")
            await completeLists(tx, userId, id);
          await awardStamps(tx, userId, [book.id]);
        }
        const stamps =
          book && includeStamps ? await stampsFor(tx, userId) : undefined;
        return { saved, book, stamps };
      });
    },
    remove(userId: string, id: string) {
      return db.transaction(async (tx) => {
        await lockReader(tx, userId);
        const [record] = await tx
          .delete(userBooks)
          .where(ownedRecord(userId, id))
          .returning();
        return record;
      });
    },
  };
}
