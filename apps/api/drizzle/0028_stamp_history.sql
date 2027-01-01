CREATE TABLE "stamp_tracking" (
	"name" text PRIMARY KEY NOT NULL,
	"started_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "study_anniversaries" (
	"user_id" uuid NOT NULL,
	"environment" text NOT NULL,
	"bundle_id" text NOT NULL,
	"day" smallint NOT NULL,
	"earned_at" timestamp with time zone NOT NULL,
	CONSTRAINT "study_anniversaries_user_id_environment_bundle_id_day_pk" PRIMARY KEY("user_id","environment","bundle_id","day"),
	CONSTRAINT "anniversary_day" CHECK ("study_anniversaries"."day" in (1,30,100,180,270,365,450,540,630,730)),
	CONSTRAINT "anniversary_environment" CHECK ("study_anniversaries"."environment" in ('Sandbox','Production'))
);
--> statement-breakpoint
-- Keep unknown historical times NULL. Install the default only for subsequent inserts.
ALTER TABLE "reading_stamps" ADD COLUMN "earned_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "reading_stamps" ALTER COLUMN "earned_at" SET DEFAULT statement_timestamp();
--> statement-breakpoint
INSERT INTO "stamp_tracking" ("name", "started_at") VALUES ('anniversaries', statement_timestamp())
ON CONFLICT ("name") DO NOTHING;
--> statement-breakpoint
ALTER TABLE "study_anniversaries" ADD CONSTRAINT "study_anniversaries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
