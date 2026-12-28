import { z } from "zod";
import { isValidIsbn } from "../lib/isbn.js";

export const bookId = z.uuid();

const title = z.string().trim().min(1, "タイトルを入力してください").max(255);
const shortText = z.string().max(255).nullish();
const status = z.enum(["WANT_TO_READ", "READING", "COMPLETED", "ON_HOLD"]);
const recordFields = {
  status,
  rating: z.number().int().min(1).max(5).nullish(),
  review: z.string().nullish(),
  completedAt: z
    .union([z.iso.date().refine((s) => !s.startsWith("0000")), z.literal("")])
    .nullish()
    .transform((value) => (value === "" ? null : value)),
};

// Rakuten returns extra metadata. Only pass known fields to the service.
export const catalogBook = z.object({
  isbn: z
    .string()
    .transform((s) => s.replace(/[-\s]/g, "").toUpperCase())
    .refine(isValidIsbn, "ISBNが正しくありません"),
  title,
  author: z.string().max(255),
  publisherName: shortText,
  seriesName: shortText,
  salesDate: z.string().max(20).nullish(),
  largeImageUrl: shortText,
  size: z.string().nullish(),
  itemCaption: z.string().nullish(),
  booksGenreId: z.string().nullish(),
  ...recordFields,
});

export const bulkBooks = z.object({
  books: z
    .array(catalogBook.extend({ status: status.default("WANT_TO_READ") }))
    .min(1, "登録する本を選択してください")
    .max(30, "一度に登録できるのは30冊までです"),
});

export const manualBook = z.object({
  title,
  author: shortText,
  publisherName: shortText,
  ...recordFields,
  status: status.default("WANT_TO_READ"),
});

export const updateBook = z
  .strictObject({
    ...recordFields,
    status: status.optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "更新内容を入力してください",
  );

export type CatalogBook = z.output<typeof catalogBook>;
export type ManualBook = z.output<typeof manualBook>;
export type RecordUpdate = z.output<typeof updateBook>;
