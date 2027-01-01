import { sql } from "drizzle-orm";
import type { ListAppearance } from "../lib/listAppearance.js";
import {
  pgTable,
  check,
  index,
  smallint,
  text,
  timestamp,
  uuid,
  varchar,
  date,
  boolean,
  primaryKey,
  integer,
  jsonb,
  unique,
} from "drizzle-orm/pg-core";
import type { RecentBook } from "../lib/recentBooks.js";

export const recentBookFeeds = pgTable("recent_book_feeds", {
  id: text("id").primaryKey(),
  books: jsonb("books").$type<RecentBook[]>().notNull(),
  nextRecord: integer("next_record").notNull(),
  refreshedOn: date("refreshed_on").notNull(),
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  cognitoSub: text("cognito_sub").notNull().unique(),
  email: varchar("email", { length: 255 }).unique(),
  name: varchar("name", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const recentBookRecommendations = pgTable(
  "recent_book_recommendations",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    shownOn: date("shown_on").notNull(),
    shownIsbns: jsonb("shown_isbns").$type<string[]>().notNull(),
    previousIsbns: jsonb("previous_isbns").$type<string[]>().notNull(),
  },
);

export const books = pgTable(
  "books",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    isbn: varchar("isbn", { length: 64 }).notNull(),
    source: varchar("source", { length: 20 }).notNull().default("catalog"),
    ownerUserId: uuid("owner_user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    title: varchar("title", { length: 255 }).notNull(),
    author: varchar("author", { length: 255 }).notNull(),
    publisher: varchar("publisher", { length: 255 }),
    series: varchar("series", { length: 255 }),
    salesDate: varchar("sales_date", { length: 20 }),
    imageUrl: varchar("image_url", { length: 255 }),
    bookFormat: text("bookFormat"),
    description: text("description"),
    booksGenreId: text("books_genre_id"),
  },
  (table) => [unique("books_isbn_unique").on(table.isbn)],
);

export const userBooks = pgTable(
  "user_books",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),

    bookId: uuid("book_id")
      .notNull()
      .references(() => books.id),

    status: varchar("status", { length: 30 }).notNull(),
    rating: smallint("rating"),
    review: text("review"),
    completedAt: date("completed_at"),
    readingRevision: integer("reading_revision").notNull().default(0),
    isFavorite: boolean("is_favorite").notNull().default(false),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    unique("user_books_user_id_book_id_unique").on(table.userId, table.bookId),
  ],
);

export const studySubscriptions = pgTable(
  "study_subscriptions",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    environment: varchar("environment", { length: 12 }).notNull(),
    // NULL denotes a pre-0027 link from the original app for this environment.
    bundleId: text("bundle_id"),
    originalTransactionId: text("original_transaction_id").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.environment, t.originalTransactionId] }),
    index("study_subscriptions_reader").on(t.userId, t.environment),
    check(
      "study_environment",
      sql`${t.environment} in ('Sandbox','Production')`,
    ),
  ],
);

export type SealMemory = { ids: string[]; fact?: string; listId?: string };
export type SealMemoryV2 = {
  version: 2;
  userBookIds: string[];
  intervalDays?: number;
  keyword?: string;
  keywordPair?: [string, string];
  initial?: string;
  registeredOn?: string;
  completedOn?: string;
  completionDates?: [string, string];
  registeredMonth?: string;
  completedMonth?: string;
  newYear?: number;
  listIds?: string[];
  decade?: string;
};
export type ListCompletion = { day: string; ids: string[] };

export const stampTracking = pgTable("stamp_tracking", {
  name: text("name").primaryKey(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
});

export const studyAnniversaries = pgTable(
  "study_anniversaries",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    environment: text("environment").notNull(),
    bundleId: text("bundle_id").notNull(),
    day: smallint("day").notNull(),
    earnedAt: timestamp("earned_at", { withTimezone: true }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.environment, t.bundleId, t.day] }),
    check("anniversary_day", sql`${t.day} in (1,30,100,180,270,365,450,540,630,730)`),
    check("anniversary_environment", sql`${t.environment} in ('Sandbox','Production')`),
  ],
);

export const readingStamps = pgTable(
  "reading_stamps",
  {
    memory: jsonb("memory").$type<SealMemory | SealMemoryV2>(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 64 }).notNull(),
    earnedOn: date("earned_on"),
    earnedAt: timestamp("earned_at", { withTimezone: true }).default(sql`statement_timestamp()`),
    userBookId: uuid("user_book_id").references(() => userBooks.id, {
      onDelete: "set null",
    }),
    finishedCount: integer("finished_count").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.code] }),
    check(
      "reading_stamps_finished_count_check",
      sql`${table.finishedCount} >= 0`,
    ),
    index("reading_stamps_user_book_idx").on(table.userBookId),
  ],
);

export const readingLists = pgTable("reading_lists", {
  sealCompletion: jsonb("seal_completion").$type<ListCompletion>(),
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 80 }).notNull(),
  appearance: jsonb("appearance").$type<ListAppearance>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const readingListItems = pgTable(
  "reading_list_items",
  {
    listId: uuid("list_id")
      .notNull()
      .references(() => readingLists.id, { onDelete: "cascade" }),
    userBookId: uuid("user_book_id")
      .notNull()
      .references(() => userBooks.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.listId, table.userBookId] }),
    index("reading_list_items_book_list_idx").on(table.userBookId, table.listId),
    unique("reading_list_items_list_position_unique").on(
      table.listId,
      table.position,
    ),
  ],
);

export const bookCollections = pgTable(
  "book_collections",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [unique("book_collections_user_id_unique").on(table.userId)],
);

export const bookCollectionItems = pgTable(
  "book_collection_items",
  {
    collectionId: uuid("collection_id")
      .notNull()
      .references(() => bookCollections.id, { onDelete: "cascade" }),
    userBookId: uuid("user_book_id")
      .notNull()
      .references(() => userBooks.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.collectionId, table.userBookId] }),
    unique("book_collection_items_collection_position_unique").on(
      table.collectionId,
      table.position,
    ),
  ],
);

// Deliberately independent of users. A deleted subject must stay fenced while
// Cognito is unavailable and until every old access token has expired.
export const accountDeletions = pgTable(
  "account_deletions",
  {
    subjectKey: varchar("subject_key", { length: 64 }).primaryKey(),
    receiptHash: varchar("receipt_hash", { length: 64 }).notNull().unique(),
    directoryUsername: text("directory_username"),
    state: text("state")
      .$type<"pending" | "blocked" | "done">()
      .notNull()
      .default("pending"),
    requestedAt: timestamp("requested_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    attempts: integer("attempts").notNull().default(0),
    nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [
    check(
      "deletion_state",
      sql`(${t.state} = 'done' AND ${t.directoryUsername} IS NULL AND ${t.completedAt} IS NOT NULL) OR (${t.state} IN ('pending','blocked') AND ${t.directoryUsername} IS NOT NULL AND ${t.completedAt} IS NULL)`,
    ),
    index("deletion_due")
      .on(t.nextAttemptAt)
      .where(sql`${t.state} = 'pending'`),
  ],
);

// A cutoff survives app account deletion so an old Apple session cannot
// authorize requests against the next registration. No email or raw ID.
export const appleRevocations = pgTable(
  "apple_revocations",
  {
    subjectKey: varchar("subject_key", { length: 64 }).primaryKey(),
    revokedThrough: timestamp("revoked_through", {
      withTimezone: true,
    }).notNull(),
  },
  (t) => [index("apple_revocations_expiry").on(t.revokedThrough)],
);
