import appleNotifications from "./routes/appleNotifications.js";
import storeNotifications from "./routes/storeNotifications.js";
import membershipRouter from "./routes/membership.js";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { db } from "./db/index.js";
import { createBooksRouter } from "./routes/books.js";
import collectionsRouter from "./routes/collections.js";
import readingListsRouter from "./routes/readingLists.js";
import usersRouter from "./routes/users.js";
import { AppEnv } from "./types/hono.js";
import {
  getRecentBookCandidates,
  getRecentBookFeed,
  getRecentBookRecommendations,
} from "./services/recentBookFeed.js";
import { authMiddleware } from "./middleware/auth.js";
import { handleError, requestLog } from "./middleware/requestLog.js";

const app = new Hono<AppEnv>();

const corsOrigin = process.env.CORS_ORIGIN;

app.onError(handleError);
app.use("*", requestLog);
app.use(
  "*",
  cors({
    origin: corsOrigin,
    allowHeaders: ["Authorization", "Content-Type"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);

app.route("/auth/apple", appleNotifications);
app.route("/app-store", storeNotifications);
app.route("/users", usersRouter);
app.route("/membership", membershipRouter);
app.route("/books", createBooksRouter(db, authMiddleware));
app.route("/collections", collectionsRouter);
app.route("/reading-lists", readingListsRouter);
app.get("/recent-books", async (c) => {
  const feed = await getRecentBookFeed();
  return c.json(c.req.query("byGenre") === "1" ? feed : feed.all);
});
app.get("/recent-books/candidates", async (c) => {
  return c.json(await getRecentBookCandidates());
});
app.get("/recent-books/recommended", authMiddleware, async (c) => {
  c.header("Cache-Control", "private, no-store");
  return c.json(await getRecentBookRecommendations(c.get("user").id));
});

if (!process.env.AWS_LAMBDA_FUNCTION_NAME) {
  serve({ fetch: app.fetch, port: 3001 });
}

export default app;
