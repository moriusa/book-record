CREATE TABLE "reading_stamps" (
	"user_id" uuid NOT NULL,
	"code" varchar(64) NOT NULL,
	"earned_on" date,
	"user_book_id" uuid,
	"finished_count" integer NOT NULL,
	CONSTRAINT "reading_stamps_user_id_code_pk" PRIMARY KEY("user_id","code"),
	CONSTRAINT "reading_stamps_finished_count_check" CHECK ("reading_stamps"."finished_count" >= 0)
);
--> statement-breakpoint
ALTER TABLE "reading_stamps" ADD CONSTRAINT "reading_stamps_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reading_stamps" ADD CONSTRAINT "reading_stamps_user_book_id_user_books_id_fk" FOREIGN KEY ("user_book_id") REFERENCES "public"."user_books"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reading_stamps_user_book_idx" ON "reading_stamps" USING btree ("user_book_id");