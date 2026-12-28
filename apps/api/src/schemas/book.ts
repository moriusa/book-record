import { z } from "zod";
import { isbn13 } from "../lib/isbn.js";

export const bookId = z.uuid();

const title = z.string().trim().min(1, "タイトルを入力してください").max(255);
const shortText = z.string().max(255).nullish();
const status = z.enum(["WANT_TO_READ", "READING", "COMPLETED", "ON_HOLD"]);
const recordFields = {
  status: status.default("WANT_TO_READ"),
  rating: z.number().int().min(1).max(5).nullish(),
  review: z.string().nullish(),
  completedAt: z
    .union([z.iso.date().refine((s) => !s.startsWith("0000")), z.literal("")])
    .nullish()
    .transform((value) => (value === "" ? null : value)),
};

// Rakuten returns extra metadata. Only pass known fields to the service.
export const catalogBook = z.object({
  isbn: z.string().transform((input, ctx) => {
    const isbn = isbn13(input);
    if (isbn) return isbn;
    ctx.addIssue({ code: "custom", message: "ISBNが正しくありません" });
    return z.NEVER;
  }),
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
  includeRecords: z.boolean().optional(),
  books: z
    .array(catalogBook)
    .min(1, "登録する本を選択してください")
    .max(30, "一度に登録できるのは30冊までです"),
});

export const manualBook = z.object({
  title,
  author: shortText,
  publisherName: shortText,
  ...recordFields,
});

export const updateBook = z
  .strictObject({
    ...recordFields,
    status: status.optional(),
    expectedRevision: z.number().int().min(0).max(2147483647).optional(),
  })
  .refine(
    (value) => Object.keys(value).some((key) => key !== "expectedRevision"),
    "更新内容を入力してください",
  );

export type CatalogBook = z.output<typeof catalogBook>;
export type ManualBook = z.output<typeof manualBook>;
export type RecordUpdate = z.output<typeof updateBook>;
