CREATE TABLE "study_subscriptions" (
	"user_id" uuid NOT NULL,
	"environment" varchar(12) NOT NULL,
	"original_transaction_id" text NOT NULL,
	CONSTRAINT "study_subscriptions_environment_original_transaction_id_pk" PRIMARY KEY("environment","original_transaction_id"),
	CONSTRAINT "study_environment" CHECK ("study_subscriptions"."environment" in ('Sandbox','Production'))
);
--> statement-breakpoint
ALTER TABLE "reading_lists" ADD COLUMN "seal_completion" jsonb;--> statement-breakpoint
ALTER TABLE "reading_stamps" ADD COLUMN "memory" jsonb;--> statement-breakpoint
ALTER TABLE "study_subscriptions" ADD CONSTRAINT "study_subscriptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "study_subscriptions_reader" ON "study_subscriptions" USING btree ("user_id","environment");