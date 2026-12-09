CREATE TABLE "partner_coupons" (
	"partner_id" uuid NOT NULL,
	"coupon_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "partner_coupons_partner_id_coupon_id_pk" PRIMARY KEY("partner_id","coupon_id")
);
--> statement-breakpoint
ALTER TABLE "partners" DROP CONSTRAINT "partners_coupon_id_coupons_id_fk";
--> statement-breakpoint
ALTER TABLE "partner_payments" ADD COLUMN "coupon_code" text;--> statement-breakpoint
ALTER TABLE "partner_coupons" ADD CONSTRAINT "partner_coupons_partner_id_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_coupons" ADD CONSTRAINT "partner_coupons_coupon_id_coupons_id_fk" FOREIGN KEY ("coupon_id") REFERENCES "public"."coupons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "partner_coupons_coupon_idx" ON "partner_coupons" USING btree ("coupon_id");--> statement-breakpoint
-- Carry every existing single assignment over before the column goes, so no
-- class loses the rate it is on today.
INSERT INTO "partner_coupons" ("partner_id", "coupon_id")
	SELECT "id", "coupon_id" FROM "partners" WHERE "coupon_id" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "partners" DROP COLUMN "coupon_id";