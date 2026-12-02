import { setTimeout as delay } from "node:timers/promises";
import { and, desc, eq, gte, inArray, lte, or, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import {
  books,
  recentBookFeeds,
  recentBookRecommendations,
  userBooks,
} from "../db/schema.js";
import {
  collectRecentBooks,
  rakutenRecentBooksRequestIntervalMs,
  recentBookClassification,
  recentBookGenres,
  recentBooksDisplayCount,
  recentBookWindow,
  type RecentBook,
  type RecentBookGenre,
} from "../lib/recentBooks.js";
import {
  eligibleRecentBooks,
  rotateRecentBooks,
} from "../lib/recentBookRotation.js";
import {
  recentBookPreferenceStatusWeights,
  recommendRecentBooks,
} from "../lib/recommendRecentBooks.js";
import {
  rakutenGenreIds,
  recentBookGenreLevels,
  recentBookSubgenres,
  recentBookSupplementGenre,
  recentBookUpperGenres,
  type RecentBookSupplementGenre,
} from "../lib/recentBookSubgenres.js";
import {
  collectRecentBookSupplement,
  dueForRecentBookSupplement,
  selectRecentBookSupplementTargets,
} from "../lib/recentBookSupplement.js";

const genres = Object.keys(recentBookGenres) as RecentBookGenre[];
const rakutenMangaGenreId = "001001";
type StoredFeed = typeof recentBookFeeds.$inferSelect;
const publishedId = (genre: RecentBookGenre) => `published:${genre}`;
const isGenreSource = (id: string, genre: RecentBookGenre) =>
  id.startsWith(`home:${genre}:`);
const supplementId = ({ genre, key }: RecentBookSupplementGenre) =>
  genre ? `home:${genre}:rakuten:${key}` : `home:rakuten:${key}`;

function feedHasChanged(current?: StoredFeed, previous?: StoredFeed) {
  return (
    current?.nextRecord !== previous?.nextRecord ||
    current?.refreshedOn !== previous?.refreshedOn ||
    JSON.stringify(current?.books) !== JSON.stringify(previous?.books)
  );
}

function candidatesFor(feeds: StoredFeed[], genre: RecentBookGenre) {
  return feeds
    .filter(({ id }) =>
      genre === "all"
        ? id === "home" || id.startsWith("home:")
        : isGenreSource(id, genre),
    )
    .flatMap((feed) => feed.books);
}

function displayedBooks(
  feeds: StoredFeed[],
  genre: RecentBookGenre,
  now: Date,
) {
  const published = feeds.find((feed) => feed.id === publishedId(genre));
  const displayed = eligibleRecentBooks(
    published?.books ?? candidatesFor(feeds, genre),
    now,
  ).slice(0, recentBooksDisplayCount);
  if (genre !== "manga" || displayed.length === recentBooksDisplayCount) {
    return displayed;
  }

  const shown = new Set(displayed.map((book) => book.isbn));
  const mangaCandidates = candidatesFor(feeds, "all").filter((book) =>
    rakutenGenreIds(book.booksGenreId).some((id) =>
      id.startsWith(rakutenMangaGenreId),
    ),
  );
  const extras = eligibleRecentBooks(mangaCandidates, now)
    .filter(({ isbn }) => !shown.has(isbn))
    .slice(0, recentBooksDisplayCount - displayed.length);
  return eligibleRecentBooks([...displayed, ...extras], now);
}

export async function getRecentBookFeed() {
  const feeds = await db.select().from(recentBookFeeds);
  const now = new Date();
  const grouped: Record<RecentBookGenre, RecentBook[]> = {
    all: [],
    fiction: [],
    manga: [],
    practical: [],
  };
  for (const genre of genres) {
    grouped[genre] = displayedBooks(feeds, genre, now);
  }
  return grouped;
}

async function loadRecommendationPool() {
  const feeds = await db.select().from(recentBookFeeds);
  const now = new Date();
  const selected = new Map<string, RecentBook>();
  const publishedIsbns = new Set(
    feeds
      .filter((row) => row.id.startsWith("published:"))
      .flatMap((row) => row.books.map((book) => book.isbn)),
  );
  const genreCounts = new Map<string, number>();
  for (const book of eligibleRecentBooks(candidatesFor(feeds, "all"), now)) {
    const { detail, upper } = recentBookGenreLevels(book.booksGenreId);
    for (const id of [...detail, ...upper]) {
      const count = genreCounts.get(id) ?? 0;
      if (count >= 12) continue;
      genreCounts.set(id, count + 1);
      selected.set(book.isbn, book);
    }
  }
  for (const genre of ["fiction", "manga", "practical", "all"] as const) {
    // Include books from each shelf even if another genre released more books.
    const candidates = eligibleRecentBooks(candidatesFor(feeds, genre), now);
    for (const book of candidates.slice(0, 48)) {
      const cached = selected.get(book.isbn);
      if (!cached?.booksGenreId || book.booksGenreId)
        selected.set(book.isbn, book);
    }
  }
  // Preserve the public feed's rotation as the tie-breaker for equal preferences.
  const candidates = eligibleRecentBooks([...selected.values()], now).sort(
    (a, b) =>
      Number(publishedIsbns.has(b.isbn)) - Number(publishedIsbns.has(a.isbn)),
  );
  return { candidates, general: displayedBooks(feeds, "all", now) };
}

let cachedPool:
  | {
      expiresAt: number;
      value: ReturnType<typeof loadRecommendationPool>;
    }
  | undefined;

function getRecommendationPool() {
  const now = Date.now();
  if (cachedPool && cachedPool.expiresAt > now) return cachedPool.value;

  const value = loadRecommendationPool().catch((error) => {
    if (cachedPool?.value === value) cachedPool = undefined;
    throw error;
  });
  cachedPool = { value, expiresAt: now + 5 * 60_000 };
  return value;
}

export async function getRecentBookCandidates() {
  return (await getRecommendationPool()).candidates;
}

export async function getRecentBookRecommendations(userId: string) {
  const { candidates, general } = await getRecommendationPool();
  const candidateIsbns = [
    ...new Set([...candidates, ...general].map((book) => book.isbn)),
  ];
  if (!candidateIsbns.length) {
    return {
      books: [],
      personalized: false,
      relatedCount: 0,
      changedCount: null,
    };
  }
  const { today } = recentBookWindow();

  const [preferences, owned, [history]] = await Promise.all([
    db
      .select({
        isbn: books.isbn,
        author: books.author,
        booksGenreId: books.booksGenreId,
        status: userBooks.status,
        rating: userBooks.rating,
        isFavorite: userBooks.isFavorite,
      })
      .from(userBooks)
      .innerJoin(books, eq(books.id, userBooks.bookId))
      .where(
        and(
          eq(userBooks.userId, userId),
          or(
            eq(userBooks.isFavorite, true),
            inArray(
              userBooks.status,
              Object.keys(recentBookPreferenceStatusWeights),
            ),
            gte(userBooks.rating, 4),
          ),
        ),
      )
      .orderBy(desc(userBooks.updatedAt), desc(userBooks.id))
      .limit(120),
    db
      .select({ isbn: books.isbn })
      .from(userBooks)
      .innerJoin(books, eq(books.id, userBooks.bookId))
      .where(
        and(
          eq(userBooks.userId, userId),
          inArray(
            sql<string>`regexp_replace(${books.isbn}, '[-[:space:]]', '', 'g')`,
            candidateIsbns,
          ),
        ),
      ),
    db
      .select()
      .from(recentBookRecommendations)
      .where(eq(recentBookRecommendations.userId, userId)),
  ]);
  const previous =
    history?.shownOn === today
      ? history.previousIsbns
      : (history?.shownIsbns ?? []);
  const result = recommendRecentBooks(
    preferences,
    candidates,
    general,
    owned.map((book) => book.isbn),
    previous,
  );
  const shownIsbns = result.books.map((book) => book.isbn);
  if (
    shownIsbns.length &&
    (history?.shownOn !== today ||
      shownIsbns.join(",") !== history.shownIsbns.join(","))
  ) {
    const snapshot = { shownOn: today, shownIsbns, previousIsbns: previous };
    await db
      .insert(recentBookRecommendations)
      .values({ userId, ...snapshot })
      .onConflictDoUpdate({
        target: recentBookRecommendations.userId,
        set: snapshot,
        setWhere: lte(recentBookRecommendations.shownOn, today),
      });
  }
  const shownBefore = new Set(previous);
  const changedCount = previous.length
    ? shownIsbns.filter((isbn) => !shownBefore.has(isbn)).length
    : null;
  return { ...result, changedCount };
}

async function recentBookGenreDemand(now: Date): Promise<Map<string, number>> {
  const cutoff = new Date(now.getTime() - 90 * 86_400_000).toISOString();
  const demand = await db.execute(sql`
    select genres.id, count(distinct ${userBooks.userId})::integer as interested_users
    from ${userBooks}
    join ${books} on ${books.id} = ${userBooks.bookId}
    cross join lateral regexp_split_to_table(${books.booksGenreId}, '/') as tags(tag)
    cross join lateral (
      values (left(trim(tags.tag), 6)), (left(trim(tags.tag), 9))
    ) as genres(id)
    where trim(tags.tag) ~ '^001([0-9]{3}){1,4}$'
      and ${userBooks.updatedAt} >= (${cutoff}::timestamptz at time zone 'UTC')
      and (
        ${userBooks.isFavorite} or ${userBooks.rating} >= 4
        or ${inArray(userBooks.status, Object.keys(recentBookPreferenceStatusWeights))}
      )
    group by genres.id
  `);
  const rows: { id: string; interested_users: number }[] = demand.rows;
  return new Map(
    rows.map(({ id, interested_users }) => [id, interested_users]),
  );
}

async function refreshRecentBookSupplement(
  key: string | undefined,
  force: boolean,
) {
  const requested =
    key === undefined ? undefined : recentBookSupplementGenre(key);
  if (key !== undefined && !requested)
    throw new Error("Unknown recent book subgenre");
  if (force && !requested)
    throw new Error("Force requires a specific recent book subgenre");

  const now = new Date();
  const { today } = recentBookWindow(now);
  const [feeds, demand] = await Promise.all([
    db.select().from(recentBookFeeds),
    requested ? new Map<string, number>() : recentBookGenreDemand(now),
  ]);
  const feedsById = new Map(feeds.map((feed) => [feed.id, feed]));
  const candidates = eligibleRecentBooks(candidatesFor(feeds, "all"), now, 30);
  const counts = new Map<string, number>();
  for (const book of candidates) {
    const { upper, detail } = recentBookGenreLevels(book.booksGenreId);
    for (const id of [...upper, ...detail]) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  const ids = new Set([
    ...recentBookUpperGenres,
    ...recentBookSubgenres.map(({ id }) => id),
    ...[...demand.keys()].filter((id) =>
      recentBookGenreLevels(id).detail.has(id),
    ),
  ]);
  const queue = (
    requested
      ? [requested]
      : [...ids].flatMap((id) => recentBookSupplementGenre(id) ?? [])
  ).map((subgenre) => ({
    subgenre,
    previous: feedsById.get(supplementId(subgenre)),
    fresh: counts.get(subgenre.id) ?? 0,
    interestedUsers: demand.get(subgenre.id) ?? 0,
  }));
  const used = feeds.filter(
    (row) => row.refreshedOn === today && row.id.includes(":rakuten:"),
  );
  const usedUpper = used.filter((row) =>
    /^home:rakuten:001\d{3}$/.test(row.id),
  ).length;
  const targets = requested
    ? queue.filter((target) => force || dueForRecentBookSupplement(target, now))
    : selectRecentBookSupplementTargets(
        queue,
        now,
        usedUpper,
        used.length - usedUpper,
      );

  console.info("Recent books supplement targets", {
    requested: key,
    force,
    counts: Object.fromEntries(
      queue.map(({ subgenre, fresh }) => [subgenre.key, fresh]),
    ),
    selected: targets.map(({ subgenre }) => subgenre.key),
  });
  if (!targets.length) {
    const freshBooks = requested ? (counts.get(requested.id) ?? 0) : undefined;
    const skipped =
      freshBooks === undefined
        ? "no subgenres to refresh"
        : queue[0].previous?.refreshedOn === today
          ? "already refreshed today"
          : "enough books";
    return { results: [], skipped, freshBooks };
  }
  const results = [];
  for (const { subgenre, previous, fresh } of targets) {
    if (results.length) await delay(rakutenRecentBooksRequestIntervalMs);
    const id = supplementId(subgenre);
    const startPage =
      !force && fresh >= recentBooksDisplayCount
        ? 1
        : (previous?.nextRecord ?? 1);
    const { books, nextPage, interruption, ...search } =
      await collectRecentBookSupplement(
        subgenre,
        previous?.books ?? [],
        startPage,
        now,
      );
    const saved =
      search.pages > 0 &&
      (await db.transaction(async (tx) => {
        await tx.execute(
          sql`select pg_advisory_xact_lock(hashtext('tsumihon:recent-books'))`,
        );
        const [current] = await tx
          .select()
          .from(recentBookFeeds)
          .where(eq(recentBookFeeds.id, id));
        if (feedHasChanged(current, previous)) return false;

        const feed = { books, refreshedOn: today, nextRecord: nextPage };
        await tx
          .insert(recentBookFeeds)
          .values({ id, ...feed })
          .onConflictDoUpdate({
            target: recentBookFeeds.id,
            set: feed,
          });
        return true;
      }));
    if (saved) cachedPool = undefined;
    const previousIsbns = new Set(previous?.books.map((book) => book.isbn));
    const result = {
      subgenre: subgenre.key,
      genreId: subgenre.id,
      freshBefore: fresh,
      startPage,
      nextPage,
      ...search,
      stored: books.length,
      added: saved
        ? books.filter((book) => !previousIsbns.has(book.isbn)).length
        : 0,
      saved,
    };
    results.push(result);
    console.info("Recent books supplement finished", result);
    if (interruption !== undefined) {
      const interrupted = { subgenre: subgenre.key, ...interruption };
      console.warn("Recent books supplement interrupted", interrupted);
      return { results, interrupted };
    }
  }
  return { results };
}

export async function refreshRecentBookFeed(event?: {
  genre?: RecentBookGenre;
  fill?: boolean;
  force?: boolean;
  supplement?: boolean;
  subgenre?: string;
}) {
  if (event?.supplement === true) {
    return refreshRecentBookSupplement(event.subgenre, event.force === true);
  }
  if (event?.subgenre !== undefined)
    throw new Error("Subgenre requires supplement mode");
  const genre = event?.genre ?? "all";
  const force = event?.force === true;
  if (!genres.includes(genre)) throw new Error("Unknown recent book genre");
  const now = new Date();
  const { today } = recentBookWindow(now);
  const feeds = await db.select().from(recentBookFeeds);
  const fresh = eligibleRecentBooks(candidatesFor(feeds, genre), now, 30);
  const needsMore = fresh.length < recentBooksDisplayCount;
  if (event?.fill && !needsMore && !force) {
    const result = { genre, skipped: "enough books", freshBooks: fresh.length };
    console.info("Recent books refresh skipped", result);
    return result;
  }
  const classification = recentBookClassification(
    genre,
    today,
    event?.fill ? 1 : 0,
  );
  const baseId = genre === "all" ? "home" : `home:${genre}:${classification}`;
  const feedId = event?.fill
    ? `${genre === "all" ? "home:all" : baseId}:fill`
    : baseId;
  const previous = feeds.find((row) => row.id === feedId);
  if (previous?.refreshedOn === today && !needsMore && !force) {
    const result = {
      genre,
      classification,
      skipped: "already refreshed today",
      freshBooks: fresh.length,
    };
    console.info("Recent books refresh skipped", result);
    return result;
  }

  const { completed, ...feed } = await collectRecentBooks(
    previous?.books ?? [],
    previous?.nextRecord ?? 1,
    now,
    classification,
    needsMore,
    event?.fill ? 60 : 30,
  );
  const saved = await db.transaction(async (tx) => {
    // Serialize publication and its candidate snapshot, without holding a lock during HTTP requests.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext('tsumihon:recent-books'))`,
    );
    const before = await tx.select().from(recentBookFeeds);
    const current = before.find((row) => row.id === feedId);
    if (feedHasChanged(current, previous)) {
      console.info("Recent books refresh superseded", { genre, feedId });
      return false;
    }

    const stored = { id: feedId, ...feed };
    await tx
      .insert(recentBookFeeds)
      .values(stored)
      .onConflictDoUpdate({ target: recentBookFeeds.id, set: feed });
    const beforeDisplay = displayedBooks(before, genre, now);
    const published = before.find((row) => row.id === publishedId(genre));
    if (completed || !published) {
      const after = [...before.filter((row) => row.id !== feedId), stored];
      const books = completed
        ? rotateRecentBooks(
            candidatesFor(after, genre),
            beforeDisplay,
            candidatesFor(before, genre),
            now,
          )
        : beforeDisplay;
      const snapshot = { books, refreshedOn: today, nextRecord: 1 };
      await tx
        .insert(recentBookFeeds)
        .values({ id: publishedId(genre), ...snapshot })
        .onConflictDoUpdate({ target: recentBookFeeds.id, set: snapshot });
    }
    return true;
  });
  if (!saved) return { genre, classification, skipped: "superseded" };
  cachedPool = undefined;
  const result = {
    genre,
    classification,
    force,
    completed,
    books: feed.books.length,
    nextRecord: feed.nextRecord,
  };
  console.info("Recent books refreshed", result);
  return result;
}
