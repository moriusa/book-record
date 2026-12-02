CREATE TABLE "recent_book_feeds" (
	"id" text PRIMARY KEY NOT NULL,
	"books" jsonb NOT NULL,
	"next_record" integer NOT NULL,
	"refreshed_on" date NOT NULL
);
