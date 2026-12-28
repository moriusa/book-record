CREATE TABLE "apple_revocations" (
	"subject_key" varchar(64) PRIMARY KEY NOT NULL,
	"revoked_through" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "apple_revocations_expiry" ON "apple_revocations" USING btree ("revoked_through");