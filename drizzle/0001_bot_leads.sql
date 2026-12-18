CREATE TABLE "bot_rules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"keywords" text NOT NULL,
	"match_type" text DEFAULT 'contains' NOT NULL,
	"reply" text NOT NULL,
	"buttons" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"add_tag" text,
	"set_stage" text,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"hits" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bot_settings" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"bot_enabled" boolean DEFAULT true NOT NULL,
	"welcome_enabled" boolean DEFAULT false NOT NULL,
	"welcome_text" text DEFAULT '' NOT NULL,
	"welcome_buttons" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"ai_enabled" boolean DEFAULT false NOT NULL,
	"business_info" text DEFAULT '' NOT NULL,
	"ai_tone" text DEFAULT 'friendly' NOT NULL,
	"ai_handoff_text" text DEFAULT '' NOT NULL,
	"followup_enabled" boolean DEFAULT false NOT NULL,
	"followup_hours" integer DEFAULT 24 NOT NULL,
	"followup_template_id" uuid,
	"lead_key" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "stage" text DEFAULT 'new' NOT NULL;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "source" text DEFAULT 'manual' NOT NULL;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "notes" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "score" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "follow_up_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "last_inbound_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "last_outbound_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "auto_followup_sent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "bot_paused_until" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "bot_rules" ADD CONSTRAINT "bot_rules_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bot_settings" ADD CONSTRAINT "bot_settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bot_settings" ADD CONSTRAINT "bot_settings_followup_template_id_templates_id_fk" FOREIGN KEY ("followup_template_id") REFERENCES "public"."templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bot_rules_user_idx" ON "bot_rules" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "bot_settings_lead_key_idx" ON "bot_settings" USING btree ("lead_key");--> statement-breakpoint
CREATE INDEX "contacts_user_stage_idx" ON "contacts" USING btree ("user_id","stage");