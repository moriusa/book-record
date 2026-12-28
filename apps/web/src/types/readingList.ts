import type { BookStatus, BookSource } from "./book";

export type ReadingListItem = {
  id: string;
  isbn: string;
  source: BookSource;
  title: string;
  author: string;
  publisher: string | null;
  imageUrl: string | null;
  status: BookStatus;
  readingRevision?: number;
  completedAt?: string | null;
  rating: number | null;
  review: string | null;
  isFavorite: boolean;
  position: number;
};

export type ListAppearance = {
  binding: "cloth" | "leather" | "stars";
  color: "auto" | "jade" | "navy" | "berry" | "amber" | "olive" | "violet";
  motif: "auto" | "moon" | "ship" | "flower" | "lantern" | "forest" | "star";
};
export type ReadingList = {
  appearance?: ListAppearance | null;
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  items: ReadingListItem[];
};
