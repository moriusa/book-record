CREATE TABLE "account_deletions" (
	"subject_key" varchar(64) PRIMARY KEY NOT NULL,
	"receipt_hash" varchar(64) NOT NULL,
	"directory_username" text,
	"state" text DEFAULT 'pending' NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "account_deletions_receipt_hash_unique" UNIQUE("receipt_hash"),
	CONSTRAINT "deletion_state" CHECK (("account_deletions"."state" = 'done' AND "account_deletions"."directory_username" IS NULL AND "account_deletions"."completed_at" IS NOT NULL) OR ("account_deletions"."state" IN ('pending','blocked') AND "account_deletions"."directory_username" IS NOT NULL AND "account_deletions"."completed_at" IS NULL))
);
--> statement-breakpoint
CREATE INDEX "deletion_due" ON "account_deletions" USING btree ("next_attempt_at") WHERE "account_deletions"."state" = 'pending';