import {
  pgTable, uuid, text, integer, boolean, timestamp, jsonb, uniqueIndex, index,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const plans = pgTable("plans", {
  id: id(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  priceMonthly: integer("price_monthly").notNull(), // INR, whole rupees
  priceYearly: integer("price_yearly").notNull(),
  contactLimit: integer("contact_limit").notNull(),
  monthlyMessageLimit: integer("monthly_message_limit").notNull(),
  features: text("features").notNull().default(""), // one feature per line
  popular: boolean("popular").notNull().default(false),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
});

export const users = pgTable("users", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["user", "admin"] }).notNull().default("user"),
  status: text("status", { enum: ["active", "blocked"] }).notNull().default("active"),
  planId: uuid("plan_id").references(() => plans.id, { onDelete: "set null" }),
  planExpiresAt: timestamp("plan_expires_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("users_email_idx").on(t.email)]);

export const channels = pgTable("channels", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull().default("WhatsApp"),
  phoneNumberId: text("phone_number_id").notNull(),
  wabaId: text("waba_id").notNull(),
  displayPhone: text("display_phone"),
  verifiedName: text("verified_name"),
  qualityRating: text("quality_rating"),
  accessTokenEnc: text("access_token_enc").notNull(),
  appSecretEnc: text("app_secret_enc"),
  status: text("status", { enum: ["connected", "error"] }).notNull().default("connected"),
  lastError: text("last_error"),
  createdAt: createdAt(),
}, (t) => [
  uniqueIndex("channels_user_idx").on(t.userId),
  uniqueIndex("channels_phone_number_idx").on(t.phoneNumberId),
]);

export const contacts = pgTable("contacts", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull().default(""),
  phone: text("phone").notNull(), // digits only, with country code
  tags: text("tags").array().notNull().default([]),
  optedOut: boolean("opted_out").notNull().default(false),
  // Lead pipeline
  stage: text("stage", { enum: ["new", "interested", "follow_up", "converted", "lost"] }).notNull().default("new"),
  source: text("source").notNull().default("manual"), // manual | whatsapp | import | webhook | meta_ads ...
  notes: text("notes").notNull().default(""),
  score: integer("score").notNull().default(0),
  followUpAt: timestamp("follow_up_at", { withTimezone: true }),
  lastInboundAt: timestamp("last_inbound_at", { withTimezone: true }),
  lastOutboundAt: timestamp("last_outbound_at", { withTimezone: true }),
  autoFollowupSentAt: timestamp("auto_followup_sent_at", { withTimezone: true }),
  botPausedUntil: timestamp("bot_paused_until", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [
  uniqueIndex("contacts_user_phone_idx").on(t.userId, t.phone),
  index("contacts_user_stage_idx").on(t.userId, t.stage),
]);

/** Keyword chatbot rules. First matching active rule (by sortOrder) replies. */
export const botRules = pgTable("bot_rules", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  keywords: text("keywords").notNull(), // comma separated
  matchType: text("match_type", { enum: ["contains", "exact"] }).notNull().default("contains"),
  reply: text("reply").notNull(),
  buttons: jsonb("buttons").$type<string[]>().notNull().default([]), // up to 3 quick-reply buttons
  addTag: text("add_tag"),
  setStage: text("set_stage"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  hits: integer("hits").notNull().default(0),
  createdAt: createdAt(),
}, (t) => [index("bot_rules_user_idx").on(t.userId)]);

/** Per-user chatbot, AI and automation settings. */
export const botSettings = pgTable("bot_settings", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  botEnabled: boolean("bot_enabled").notNull().default(true),
  welcomeEnabled: boolean("welcome_enabled").notNull().default(false),
  welcomeText: text("welcome_text").notNull().default(""),
  welcomeButtons: jsonb("welcome_buttons").$type<string[]>().notNull().default([]),
  aiEnabled: boolean("ai_enabled").notNull().default(false),
  businessInfo: text("business_info").notNull().default(""),
  aiTone: text("ai_tone").notNull().default("friendly"),
  aiHandoffText: text("ai_handoff_text").notNull().default(""),
  followupEnabled: boolean("followup_enabled").notNull().default(false),
  followupHours: integer("followup_hours").notNull().default(24),
  followupTemplateId: uuid("followup_template_id").references(() => templates.id, { onDelete: "set null" }),
  leadKey: text("lead_key"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("bot_settings_lead_key_idx").on(t.leadKey)]);

export const templates = pgTable("templates", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  metaId: text("meta_id"),
  name: text("name").notNull(),
  language: text("language").notNull(),
  category: text("category").notNull(),
  status: text("status").notNull(),
  components: jsonb("components").notNull().default([]),
  bodyText: text("body_text").notNull().default(""),
  bodyVarCount: integer("body_var_count").notNull().default(0),
  headerFormat: text("header_format"), // TEXT | IMAGE | VIDEO | DOCUMENT | null
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("templates_user_name_lang_idx").on(t.userId, t.name, t.language)]);

export const campaigns = pgTable("campaigns", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  templateId: uuid("template_id").notNull().references(() => templates.id),
  audienceTag: text("audience_tag"), // null = all contacts
  variables: jsonb("variables").$type<string[]>().notNull().default([]),
  headerMediaUrl: text("header_media_url"),
  status: text("status", { enum: ["scheduled", "sending", "done", "cancelled"] }).notNull(),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: createdAt(),
});

export const messages = pgTable("messages", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "set null" }),
  phone: text("phone").notNull(),
  direction: text("direction", { enum: ["out", "in"] }).notNull(),
  wamid: text("wamid"),
  status: text("status", {
    enum: ["queued", "sending", "sent", "delivered", "read", "failed", "received"],
  }).notNull(),
  body: text("body").notNull().default(""),
  error: text("error"),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("messages_wamid_idx").on(t.wamid),
  index("messages_queue_idx").on(t.status, t.createdAt),
  index("messages_campaign_idx").on(t.campaignId, t.status),
  index("messages_user_created_idx").on(t.userId, t.createdAt),
]);

export const payments = pgTable("payments", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  planId: uuid("plan_id").notNull().references(() => plans.id),
  period: text("period", { enum: ["monthly", "yearly"] }).notNull(),
  amount: integer("amount").notNull(), // INR
  razorpayOrderId: text("razorpay_order_id").notNull(),
  razorpayPaymentId: text("razorpay_payment_id"),
  status: text("status", { enum: ["created", "paid", "failed"] }).notNull().default("created"),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("payments_order_idx").on(t.razorpayOrderId)]);

export type User = typeof users.$inferSelect;
export type Plan = typeof plans.$inferSelect;
export type Channel = typeof channels.$inferSelect;
export type Template = typeof templates.$inferSelect;
export type Contact = typeof contacts.$inferSelect;
export type BotRule = typeof botRules.$inferSelect;
export type BotSettings = typeof botSettings.$inferSelect;
