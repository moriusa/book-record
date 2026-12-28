import { inArray, sql } from "drizzle-orm";
import {
  recentBookPreferenceStatusWeights,
  type PreferenceBook,
} from "../lib/recommendRecentBooks.js";
import { books, recentBookRecommendations, userBooks } from "./schema.js";

export type RecommendationInputs = {
  preferences: PreferenceBook[];
  owned: string[];
  history: Omit<typeof recentBookRecommendations.$inferSelect, "userId"> | null;
};

// One statement and one connection per reader. The 120-book limit applies
// only to preferences: older books must still be excluded from suggestions.
export function recommendationInputsQuery(
  userId: string,
  candidateIsbns: string[],
) {
  return sql`
    with shelf as (
      select ${books.isbn}, ${books.author}, ${books.booksGenreId} as "booksGenreId",
        ${userBooks.status}, ${userBooks.rating}, ${userBooks.isFavorite} as "isFavorite",
        ${userBooks.updatedAt}, ${userBooks.id},
        ${inArray(userBooks.status, Object.keys(recentBookPreferenceStatusWeights))} as interested
      from ${userBooks}
      join ${books} on ${books.id} = ${userBooks.bookId}
      where ${userBooks.userId} = ${userId}
    )
    select
      coalesce((select json_agg(p) from (
        select isbn, author, "booksGenreId", status, rating, "isFavorite"
        from shelf
        where "isFavorite" or interested or rating >= 4
        order by updated_at desc, id desc
        limit 120
      ) p), '[]'::json) as preferences,
      array(
        select isbn from shelf
        where regexp_replace(isbn, '[-[:space:]]', '', 'g') = any(${sql.param(candidateIsbns)}::text[])
      ) as owned,
      (select json_build_object(
        'shownOn', ${recentBookRecommendations.shownOn},
        'shownIsbns', ${recentBookRecommendations.shownIsbns},
        'previousIsbns', ${recentBookRecommendations.previousIsbns}
      ) from ${recentBookRecommendations}
        where ${recentBookRecommendations.userId} = ${userId}
      ) as history
  `;
}
