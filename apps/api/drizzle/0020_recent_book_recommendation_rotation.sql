CREATE TABLE "recent_book_recommendations" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"shown_on" date NOT NULL,
	"shown_isbns" jsonb NOT NULL,
	"previous_isbns" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "recent_book_recommendations" ADD CONSTRAINT "recent_book_recommendations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;