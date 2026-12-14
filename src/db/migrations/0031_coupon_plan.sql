CREATE TYPE "public"."coupon_plan" AS ENUM('pro', 'premium');--> statement-breakpoint
ALTER TABLE "coupons" ADD COLUMN "plan" "coupon_plan" DEFAULT 'premium' NOT NULL;