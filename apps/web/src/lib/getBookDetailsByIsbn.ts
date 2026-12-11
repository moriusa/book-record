import { cache } from "react";
import { getRakutenBookByIsbn } from "./getRakutenBookByIsbn";
import { getStoredBookByIsbn, type BookDetails } from "./getStoredBookByIsbn";

export const getBookDetailsByIsbn = cache(
  async (isbn: string): Promise<BookDetails | null> => {
    const storedBook = await getStoredBookByIsbn(isbn);
    return storedBook ?? (await getRakutenBookByIsbn(isbn));
  },
);
