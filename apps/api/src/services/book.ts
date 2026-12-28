import { randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { books, userBooks } from "../db/schema.js";
import { normalizeRakutenBookGenres } from "../lib/rakutenBookGenres.js";
import type { CatalogBook, ManualBook, RecordUpdate } from "../schemas/book.js";

export type BookDatabase = PgDatabase<PgQueryResultHKT>;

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

async function resolveCatalogBook(tx: BookDatabase, book: CatalogBook) {
  const booksGenreId = normalizeRakutenBookGenres(book.booksGenreId);
  const [inserted] = await tx
    .insert(books)
    .values({
      isbn: book.isbn,
      title: book.title,
      author: book.author,
      publisher: book.publisherName,
      series: book.seriesName,
      salesDate: book.salesDate,
      imageUrl: book.largeImageUrl,
      bookFormat: book.size,
      description: book.itemCaption,
      booksGenreId,
    })
    .onConflictDoNothing({ target: books.isbn })
    .returning({ id: books.id });
  if (inserted) return inserted.id;

  const [existing] = await tx
    .select({ id: books.id })
    .from(books)
    .where(and(eq(books.isbn, book.isbn), eq(books.source, "catalog")))
    .limit(1);
  if (!existing)
    throw new Error("Catalog book not found after insert conflict");
  if (booksGenreId) {
    await tx
      .update(books)
      .set({ booksGenreId })
      .where(and(eq(books.id, existing.id), isNull(books.booksGenreId)));
  }
  return existing.id;
}

async function insertRecord(
  tx: BookDatabase,
  userId: string,
  bookId: string,
  book: CatalogBook | ManualBook,
) {
  const [record] = await tx
    .insert(userBooks)
    .values({
      userId,
      bookId,
      status: book.status,
      rating: book.rating,
      review: book.review,
      completedAt: book.status === "COMPLETED" ? book.completedAt : null,
    })
    .onConflictDoNothing({
      target: [userBooks.userId, userBooks.bookId],
    })
    .returning({ id: userBooks.id });
  return record;
}

export function createBookService(db: BookDatabase) {
  return {
    list(userId: string, isbn?: string) {
      return db
        .select(bookSelection)
        .from(userBooks)
        .innerJoin(books, eq(userBooks.bookId, books.id))
        .where(
          and(
            eq(userBooks.userId, userId),
            isbn ? eq(books.isbn, isbn) : undefined,
          ),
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

    register(userId: string, book: CatalogBook | ManualBook) {
      return db.transaction(async (tx) => {
        const bookId =
          "isbn" in book
            ? await resolveCatalogBook(tx, book)
            : (
                await tx
                  .insert(books)
                  .values({
                    isbn: `manual-${randomUUID()}`,
                    source: "manual",
                    ownerUserId: userId,
                    title: book.title,
                    author: book.author?.trim() || "著者・サークル名未登録",
                    publisher: book.publisherName?.trim() || null,
                  })
                  .returning({ id: books.id })
              )[0].id;

        const record = await insertRecord(tx, userId, bookId, book);
        if (!record) {
          if ("isbn" in book) return null;
          throw new Error("Manual record could not be created");
        }
        return findRecord(tx, userId, record.id);
      });
    },

    registerMany(userId: string, input: CatalogBook[]) {
      const unique = new Map(input.map((book) => [book.isbn, book]));
      return db.transaction(async (tx) => {
        const createdIsbns: string[] = [];
        const skippedIsbns: string[] = [];
        for (const book of unique.values()) {
          const bookId = await resolveCatalogBook(tx, book);
          const record = await insertRecord(tx, userId, bookId, book);
          if (record) createdIsbns.push(book.isbn);
          else skippedIsbns.push(book.isbn);
        }
        return { createdIsbns, skippedIsbns };
      });
    },

    update(userId: string, id: string, patch: RecordUpdate) {
      return db.transaction(async (tx) => {
        const [record] = await tx
          .update(userBooks)
          .set({
            ...patch,
            completedAt:
              patch.status && patch.status !== "COMPLETED"
                ? null
                : patch.completedAt,
            updatedAt: new Date(),
          })
          .where(ownedRecord(userId, id))
          .returning({ id: userBooks.id });
        return record && findRecord(tx, userId, record.id);
      });
    },

    async remove(userId: string, id: string) {
      const [record] = await db
        .delete(userBooks)
        .where(ownedRecord(userId, id))
        .returning();
      return record;
    },
  };
}
