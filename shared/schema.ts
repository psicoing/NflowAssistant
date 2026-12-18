import { pgTable, text, serial, integer, boolean, timestamp, bigint, varchar, json, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const registrationEvents = pgTable("nuxa_registration_events", {
  id: text("id").primaryKey(),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  stage: text("stage").notNull(),
  outcome: text("outcome").notNull(),
  httpStatus: integer("http_status"),
  code: text("code"),
  accountCreated: boolean("account_created").notNull().default(false),
  actorRole: text("actor_role"),
}, table => [index("nuxa_registration_events_occurred_idx").on(table.occurredAt)]);

// Import alone never confers marketing permission.
// Schema is applied in development and reaches production only through Publish.
export const stripeCommercialContacts = pgTable("stripe_commercial_contacts", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  importedAt: timestamp("imported_at", { withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
});

// Persisted draft only; saving never schedules or sends a message.
export const stripeCommercialLetter = pgTable("stripe_commercial_letter", {
  id: integer("id").primaryKey(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Append-only permission evidence: latest record wins, suppression always overrides.
export const stripeCommercialAuthorizations = pgTable("stripe_commercial_authorizations", {
  id: serial("id").primaryKey(),
  contactId: integer("contact_id").notNull().references(() => stripeCommercialContacts.id),
  email: text("email").notNull(),
  action: text("action").notNull(),
  source: text("source"),
  evidence: text("evidence"),
  obtainedAt: timestamp("obtained_at", { withTimezone: true }),
  recordedBy: integer("recorded_by"),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
});
export const stripeCommercialDispatches = pgTable("stripe_commercial_dispatches", {
  id: text("id").primaryKey(),
  language: text("language").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull().default("prepared"),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export const stripeCommercialRecipients = pgTable("stripe_commercial_recipients", {
  id: serial("id").primaryKey(),
  dispatchId: text("dispatch_id").notNull().references(() => stripeCommercialDispatches.id),
  contactId: integer("contact_id").notNull().references(() => stripeCommercialContacts.id),
  email: text("email").notNull(),
  // Unique reservation across all batches; committed before any provider call.
  dedupeKey: text("dedupe_key").notNull().unique(),
  status: text("status").notNull().default("pending"),
  reason: text("reason"),
  messageId: text("message_id"),
  attemptedAt: timestamp("attempted_at", { withTimezone: true }),
});

// Independent audience; shared sending engine, never shared permissions or drafts.
export const probadoresCommercialContacts = pgTable("probadores_commercial_contacts", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  importedAt: timestamp("imported_at", { withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
});
export const probadoresCommercialLetter = pgTable("probadores_commercial_letter", {
  id: integer("id").primaryKey(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
export const probadoresCommercialAuthorizations = pgTable("probadores_commercial_authorizations", {
  id: serial("id").primaryKey(),
  contactId: integer("contact_id").notNull().references(() => probadoresCommercialContacts.id),
  email: text("email").notNull(),
  action: text("action").notNull(),
  source: text("source"),
  evidence: text("evidence"),
  obtainedAt: timestamp("obtained_at", { withTimezone: true }),
  recordedBy: integer("recorded_by"),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
});
export const probadoresCommercialDispatches = pgTable("probadores_commercial_dispatches", {
  id: text("id").primaryKey(),
  language: text("language").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull().default("prepared"),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
export const probadoresCommercialRecipients = pgTable("probadores_commercial_recipients", {
  id: serial("id").primaryKey(),
  dispatchId: text("dispatch_id").notNull().references(() => probadoresCommercialDispatches.id),
  contactId: integer("contact_id").notNull().references(() => probadoresCommercialContacts.id),
  email: text("email").notNull(),
  dedupeKey: text("dedupe_key").notNull().unique(),
  status: text("status").notNull().default("pending"),
  reason: text("reason"),
  messageId: text("message_id"),
  attemptedAt: timestamp("attempted_at", { withTimezone: true }),
});

// Same dedicated shape used by connect-pg-simple; independent of user deletion.
export const nuxaAuthSessions = pgTable("nuxa_auth_sessions", {
  sid: varchar("sid").primaryKey(),
  sess: json("sess").notNull(),
  expire: timestamp("expire", { precision: 6 }).notNull(),
});

// Durable, aggregate written-chat budget. No conversations or patient identity.
// Keep these in Drizzle so a later db:push cannot remove the spending ledger.
export const chatAiBudgetMonths = pgTable("chat_ai_budget_months", {
  month: text("month").primaryKey(),
  budgetNanoUsd: bigint("budget_nano_usd", { mode: "number" }).notNull().default(20_000_000_000),
  accountedNanoUsd: bigint("accounted_nano_usd", { mode: "number" }).notNull().default(0),
  reservedNanoUsd: bigint("reserved_nano_usd", { mode: "number" }).notNull().default(0),
  faulted: boolean("faulted").notNull().default(false),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
export const chatAiBudgetRequests = pgTable("chat_ai_budget_requests", {
  id: text("id").primaryKey(),
  month: text("month").notNull().references(() => chatAiBudgetMonths.month),
  model: text("model").notNull(),
  maximumNanoUsd: bigint("maximum_nano_usd", { mode: "number" }).notNull(),
  inputTokenBound: integer("input_token_bound").notNull(),
  outputTokenLimit: integer("output_token_limit").notNull(),
  accountedNanoUsd: bigint("accounted_nano_usd", { mode: "number" }),
  inputTokens: integer("input_tokens"),
  outputTokens: integer("output_tokens"),
  state: text("state").notNull().default("reserved"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Independent $25 direct OpenAI ledger. Legacy tables remain Replit-only.
export const chatAiOpenaiBudgetMonths = pgTable("chat_ai_openai_budget_months", {
  month: text("month").primaryKey(),
  budgetNanoUsd: bigint("budget_nano_usd", { mode: "number" }).notNull().default(25_000_000_000),
  accountedNanoUsd: bigint("accounted_nano_usd", { mode: "number" }).notNull().default(0),
  reservedNanoUsd: bigint("reserved_nano_usd", { mode: "number" }).notNull().default(0),
  faulted: boolean("faulted").notNull().default(false),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
export const chatAiOpenaiBudgetRequests = pgTable("chat_ai_openai_budget_requests", {
  id: text("id").primaryKey(),
  month: text("month").notNull().references(() => chatAiOpenaiBudgetMonths.month),
  model: text("model").notNull(),
  maximumNanoUsd: bigint("maximum_nano_usd", { mode: "number" }).notNull(),
  inputTokenBound: integer("input_token_bound").notNull(),
  outputTokenLimit: integer("output_token_limit").notNull(),
  accountedNanoUsd: bigint("accounted_nano_usd", { mode: "number" }),
  inputTokens: integer("input_tokens"),
  outputTokens: integer("output_tokens"),
  state: text("state").notNull().default("reserved"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  birthDate: text("birth_date"), // YYYY-MM-DD format
  role: text("role").default("user"), // user, admin, partner
  userType: text("user_type").default("individual"), // individual, business
  subscriptionStatus: text("subscription_status").default("inactive"), // active, inactive, cancelled
  subscriptionPlan: text("subscription_plan"), // basic, group, individual
  subscriptionId: text("subscription_id"),
  subscriptionExpiresAt: timestamp("subscription_expires_at"),
  // Campos de perfil de usuario
  ageRange: text("age_range"), // 13-17, 18-25, 26-35, 36-45, 46-55, 56+
  gender: text("gender"), // hombre, mujer, prefiero-no-contestar
  profileCompleted: boolean("profile_completed").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastLoginAt: timestamp("last_login_at"),
  loginCount: integer("login_count").default(0),
  hasCompletedPayment: boolean("has_completed_payment").default(false),
  // Límites de uso mensual
  monthlyQuestionLimit: integer("monthly_question_limit").default(10),
  questionsUsedThisMonth: integer("questions_used_this_month").default(0),
  lastQuestionResetDate: timestamp("last_question_reset_date").defaultNow(),
  trialEmailVerifiedAt: timestamp("trial_email_verified_at", { withTimezone: true }),
  trialPhoneVerifiedAt: timestamp("trial_phone_verified_at", { withTimezone: true }),
  trialPhoneHash: text("trial_phone_hash"),
  // Créditos prepagados (pago por uso)
  prepaidQuestions: integer("prepaid_questions").default(0),
  // Magic Link para acceso directo después de compra
  magicLinkToken: text("magic_link_token"),
  magicLinkExpiry: timestamp("magic_link_expiry"),
  // Aceptación del aviso legal NUXA
  acceptedNuxaNotice: boolean("accepted_nuxa_notice").default(false),
  noticeAcceptedAt: timestamp("notice_accepted_at"),
  noticeVersion: text("notice_version"),
  // Partner que creó este usuario (para usuarios importados por empresas)
  createdByPartnerId: integer("created_by_partner_id"),
});

// Additive social identities; email alone never authorizes access to an old account.
// Schema reaches production exclusively through the managed Publish comparison.
export const nuxaSocialIdentities = pgTable("nuxa_social_identities", {
  identityKey: text("identity_key").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, table => [index("nuxa_social_identities_user_idx").on(table.userId)]);

// Durable trial controls. Identities survive account deletion and month rollover.
// The HMAC key is backend-only and independent of session-secret rotation.
export const nuxaTrialSecurity = pgTable("nuxa_trial_security", {
  id: integer("id").primaryKey(),
  hmacKey: text("hmac_key").notNull(),
});
export const nuxaTrialFlows = pgTable("nuxa_trial_flows", {
  id: text("id").primaryKey(),
  sessionHash: text("session_hash").notNull(),
  username: text("username").notNull(),
  email: text("email").notNull(),
  passwordHash: text("password_hash"),
  phone: text("phone").notNull(),
  phoneHash: text("phone_hash").notNull(),
  emailHash: text("email_hash").notNull(),
  existingUserId: integer("existing_user_id"),
  emailCodeHash: text("email_code_hash"),
  smsCodeHash: text("sms_code_hash"),
  emailCodeExpiresAt: timestamp("email_code_expires_at", { withTimezone: true }),
  smsCodeExpiresAt: timestamp("sms_code_expires_at", { withTimezone: true }),
  emailSentAt: timestamp("email_sent_at", { withTimezone: true }),
  smsSentAt: timestamp("sms_sent_at", { withTimezone: true }),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  phoneVerifiedAt: timestamp("phone_verified_at", { withTimezone: true }),
  emailAttempts: integer("email_attempts").notNull().default(0),
  smsAttempts: integer("sms_attempts").notNull().default(0),
  emailSends: integer("email_sends").notNull().default(0),
  smsSends: integer("sms_sends").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  completedUserId: integer("completed_user_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export const nuxaTrialIdentities = pgTable("nuxa_trial_identities", {
  phoneHash: text("phone_hash").primaryKey(),
  emailHash: text("email_hash").notNull().unique(),
  userId: integer("user_id").notNull().unique(),
  used: integer("used").notNull().default(0),
  reserved: integer("reserved").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export const nuxaTrialQuestions = pgTable("nuxa_trial_questions", {
  id: text("id").primaryKey(),
  phoneHash: text("phone_hash").notNull().references(() => nuxaTrialIdentities.phoneHash),
  state: text("state").notNull().default("reserved"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export const nuxaTrialRateLimits = pgTable("nuxa_trial_rate_limits", {
  key: text("key").primaryKey(),
  used: integer("used").notNull().default(1),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
export const nuxaTrialSmsMonths = pgTable("nuxa_trial_sms_months", {
  month: text("month").primaryKey(),
  maximumMicroUsd: bigint("maximum_micro_usd", { mode: "number" }).notNull().default(5_000_000),
  bookedMicroUsd: bigint("booked_micro_usd", { mode: "number" }).notNull().default(0),
  faulted: boolean("faulted").notNull().default(false),
});
export const nuxaTrialSmsSends = pgTable("nuxa_trial_sms_sends", {
  id: text("id").primaryKey(),
  month: text("month").notNull().references(() => nuxaTrialSmsMonths.month),
  maximumMicroUsd: bigint("maximum_micro_usd", { mode: "number" }).notNull(),
  providerId: text("provider_id"),
  state: text("state").notNull().default("reserved"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull(),
  content: text("content").notNull(),
  isUser: boolean("is_user").notNull(),
  responseKind: text("response_kind"),
  provenanceVersion: integer("provenance_version"),
  authorUserId: integer("author_user_id"),
  origin: text("origin"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const resources = pgTable("resources", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(),
  type: text("type").notNull(), // article, guide, exercise
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const stripeTransactions = pgTable("stripe_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  stripeSessionId: text("stripe_session_id").notNull(),
  subscriptionPlan: text("subscription_plan").notNull(),
  amount: text("amount").notNull(),
  currency: text("currency").notNull(),
  status: text("status").notNull(), // pending, completed, failed, cancelled
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const shopifyTransactions = pgTable("shopify_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  shopifyOrderId: text("shopify_order_id").notNull().unique(), // Idempotency key
  shopifyOrderNumber: text("shopify_order_number"),
  sku: text("sku").notNull(), // Product SKU (NUXA-PACK-BASIC-15, etc.)
  productType: text("product_type").notNull(), // prepaid_credits, subscription
  amount: text("amount").notNull(), // Total amount paid
  currency: text("currency").notNull(),
  customerEmail: text("customer_email").notNull(),
  status: text("status").notNull(), // pending, completed, failed, refunded
  questionsAdded: integer("questions_added"), // For prepaid credits
  subscriptionPlan: text("subscription_plan"), // For subscriptions
  createdAt: timestamp("created_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
});

// Tabla separada para partners
export const partners = pgTable("partners", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  contactName: text("contact_name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  phone: text("phone"),
  website: text("website"),
  partnerType: text("partner_type").notNull(), // healthcare, education, corporate, clinic
  status: text("status").default("pending"), // pending, approved, rejected, active, suspended
  licenseNumber: text("license_number"), // Para clínicas/profesionales de salud
  documentsVerified: boolean("documents_verified").default(false),
  commissionRate: text("commission_rate").default("10"), // Porcentaje de comisión
  referralCode: text("referral_code").unique(), // Código de referencia permanente
  totalReferrals: integer("total_referrals").default(0),
  totalEarnings: text("total_earnings").default("0"),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  approvedAt: timestamp("approved_at"),
  approvedBy: integer("approved_by"), // ID del admin que aprobó
  // Campos de gestión de licencia rental
  activeUsersCount: integer("active_users_count").default(0), // Usuarios activos actualmente
  activeUsersLimit: integer("active_users_limit").default(10), // Límite máximo de usuarios activos
  monthlyQuota: text("monthly_quota").default("0"), // Cuota mensual comprometida en €
  licenseStatus: text("license_status").default("pending"), // active, pending, suspended
  // Campos adicionales de contrato
  monthlyCost: text("monthly_cost").default("0"), // Coste fijo mensual del arrendamiento (€)
  licenseRenewalDate: timestamp("license_renewal_date"), // Fecha de renovación de licencia
  companyLogo: text("company_logo"), // URL/path del logo de la empresa
});

// Tabla para administradores adicionales de partners
export const partnerAdmins = pgTable("partner_admins", {
  id: serial("id").primaryKey(),
  partnerId: integer("partner_id").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  password: text("password").notNull(),
  role: text("role").default("admin"), // admin, viewer
  isActive: boolean("is_active").default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  createdBy: integer("created_by"), // ID del admin que lo creó
});

// Tabla para log de actividad de partners
export const partnerActivityLog = pgTable("partner_activity_log", {
  id: serial("id").primaryKey(),
  partnerId: integer("partner_id").notNull(),
  adminId: integer("admin_id"), // ID del admin que realizó la acción (null si es el partner principal)
  adminEmail: text("admin_email"), // Email del admin para referencia
  action: text("action").notNull(), // create_user, delete_user, block_user, activate_user, import_users, login, etc.
  targetUserId: integer("target_user_id"), // ID del usuario afectado (si aplica)
  targetUserEmail: text("target_user_email"), // Email del usuario afectado
  details: text("details"), // Detalles adicionales en JSON
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tabla para referencias de partners
export const partnerReferrals = pgTable("partner_referrals", {
  id: serial("id").primaryKey(),
  partnerId: integer("partner_id").notNull(),
  userId: integer("user_id").notNull(), // Usuario referido
  referralCode: text("referral_code").notNull(),
  subscriptionPlan: text("subscription_plan").notNull(),
  amount: text("amount").notNull(),
  commission: text("commission").notNull(),
  status: text("status").notNull(), // pending, paid, cancelled
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paidAt: timestamp("paid_at"),
});

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  author: text("author").notNull(),
  title: text("title").notNull(),
  affiliateLink: text("affiliate_link").notNull(),
  category: text("category"), // psicologia, desarrollo-personal, ficcion, salud, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  birthDate: true,
  userType: true,
  subscriptionStatus: true,
  hasCompletedPayment: true,
  acceptedNuxaNotice: true,
  noticeAcceptedAt: true,
  noticeVersion: true,
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  timestamp: true,
  provenanceVersion: true,
  authorUserId: true,
  origin: true,
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
  createdAt: true,
});

export const insertStripeTransactionSchema = createInsertSchema(stripeTransactions).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertShopifyTransactionSchema = createInsertSchema(shopifyTransactions).omit({
  id: true,
  createdAt: true,
  processedAt: true,
});

export const insertPartnerSchema = createInsertSchema(partners).omit({
  id: true,
  createdAt: true,
  approvedAt: true,
  approvedBy: true,
  lastLoginAt: true,
  totalReferrals: true,
  totalEarnings: true,
  documentsVerified: true,
});

export const insertPartnerReferralSchema = createInsertSchema(partnerReferrals).omit({
  id: true,
  createdAt: true,
  paidAt: true,
});

export const insertBookSchema = createInsertSchema(books).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertResource = z.infer<typeof insertResourceSchema>;
export type Resource = typeof resources.$inferSelect;
export type InsertStripeTransaction = z.infer<typeof insertStripeTransactionSchema>;
export type StripeTransaction = typeof stripeTransactions.$inferSelect;
export type InsertShopifyTransaction = z.infer<typeof insertShopifyTransactionSchema>;
export type ShopifyTransaction = typeof shopifyTransactions.$inferSelect;
export type InsertPartner = z.infer<typeof insertPartnerSchema>;
export type Partner = typeof partners.$inferSelect;
export type InsertPartnerReferral = z.infer<typeof insertPartnerReferralSchema>;
export type PartnerReferral = typeof partnerReferrals.$inferSelect;
export type InsertBook = z.infer<typeof insertBookSchema>;
export type Book = typeof books.$inferSelect;

export const sorteoEntries = pgTable("sorteo_entries", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  source: text("source").default("recursos_gratuitos"),
  status: text("status").default("participando"),
  entryCount: integer("entry_count").default(1).notNull(),
  lastEntryAt: timestamp("last_entry_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSorteoEntrySchema = createInsertSchema(sorteoEntries).omit({ id: true, entryCount: true, lastEntryAt: true, createdAt: true });
export type InsertSorteoEntry = z.infer<typeof insertSorteoEntrySchema>;
export type SorteoEntry = typeof sorteoEntries.$inferSelect;

export const individualRegistrations = pgTable("individual_registrations", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
  apellidos: text("apellidos").notNull(),
  email: text("email").notNull(),
  plan: text("plan").notNull(),
  skrillLink: text("skrill_link").notNull(),
  status: text("status").default("pendiente").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertIndividualRegistrationSchema = createInsertSchema(individualRegistrations).omit({ id: true, createdAt: true });
export type InsertIndividualRegistration = z.infer<typeof insertIndividualRegistrationSchema>;
export type IndividualRegistration = typeof individualRegistrations.$inferSelect;

export const empresaRegistrations = pgTable("empresa_registrations", {
  id: serial("id").primaryKey(),
  empresa: text("empresa").notNull(),
  nombre: text("nombre").notNull(),
  apellidos: text("apellidos").notNull(),
  email: text("email").notNull(),
  plan: text("plan").notNull(),
  skrillLink: text("skrill_link").notNull(),
  status: text("status").default("pendiente").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertEmpresaRegistrationSchema = createInsertSchema(empresaRegistrations).omit({ id: true, createdAt: true });
export type InsertEmpresaRegistration = z.infer<typeof insertEmpresaRegistrationSchema>;
export type EmpresaRegistration = typeof empresaRegistrations.$inferSelect;

// ---------------------------------------------------------------------------
// Email Leads — captura de email en páginas públicas (recursos, etc.)
// ---------------------------------------------------------------------------
export const emailLeads = pgTable("email_leads", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  source: text("source").notNull().default("recursos-gratuitos"),
  consentMarketing: boolean("consent_marketing").notNull().default(true),
  unsubscribeToken: text("unsubscribe_token").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  unsubscribedAt: timestamp("unsubscribed_at"),
});

export const insertEmailLeadSchema = createInsertSchema(emailLeads).omit({ id: true, createdAt: true, unsubscribedAt: true });
export type InsertEmailLead = z.infer<typeof insertEmailLeadSchema>;
export type EmailLead = typeof emailLeads.$inferSelect;

export const chatCreditAlerts = pgTable("nuxa_chat_credit_alerts", {
  provider: text("provider").primaryKey(),
  active: boolean("active").notNull().default(false),
  incidentId: text("incident_id"),
  reason: text("reason"),
  state: text("state").notNull().default("idle"),
  detectedAt: timestamp("detected_at", { withTimezone: true }),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  retryAfter: timestamp("retry_after", { withTimezone: true }),
});

// ---------------------------------------------------------------------------
// NUXA SECONDARY (Fase 1 MVP) — 100% additive tables, non-diagnostic educational support
// ---------------------------------------------------------------------------
export const secondaryProfiles = pgTable("secondary_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  profileRole: text("profile_role").notNull(), // "student" | "guardian"
  displayName: text("display_name").notNull(),
  gradeLevel: text("grade_level"), // "1ESO" | "2ESO" | "3ESO" | "4ESO"
  consentStatus: text("consent_status").notNull().default("accepted"), // "accepted" | "pending"
  consentRecordedAt: timestamp("consent_recorded_at", { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const secondaryFamilyRelationships = pgTable("secondary_family_relationships", {
  id: serial("id").primaryKey(),
  studentProfileId: integer("student_profile_id").notNull().references(() => secondaryProfiles.id, { onDelete: "cascade" }),
  guardianProfileId: integer("guardian_profile_id").references(() => secondaryProfiles.id, { onDelete: "set null" }),
  inviteCode: text("invite_code").notNull().unique(),
  status: text("status").notNull().default("pending"), // "pending" | "active" | "revoked"
  consentAcceptedAt: timestamp("consent_accepted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
}, (table) => [
  index("secondary_family_student_idx").on(table.studentProfileId),
  index("secondary_family_guardian_idx").on(table.guardianProfileId),
]);

export const secondaryTasks = pgTable("secondary_tasks", {
  id: serial("id").primaryKey(),
  studentProfileId: integer("student_profile_id").notNull().references(() => secondaryProfiles.id, { onDelete: "cascade" }),
  subject: text("subject").notNull(),
  title: text("title").notNull(),
  taskType: text("task_type").notNull().default("task"), // "task" | "exam"
  dueDate: text("due_date"), // YYYY-MM-DD
  estimatedMinutes: integer("estimated_minutes").default(30),
  priority: text("priority").notNull().default("medium"), // "low" | "medium" | "high"
  status: text("status").notNull().default("pending"), // "pending" | "in_progress" | "done"
  stepsJson: json("steps_json").$type<Array<{ text: string; done: boolean }>>().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("secondary_tasks_student_idx").on(table.studentProfileId)]);

export const secondaryExerciseSessions = pgTable("secondary_exercise_sessions", {
  id: serial("id").primaryKey(),
  studentProfileId: integer("student_profile_id").notNull().references(() => secondaryProfiles.id, { onDelete: "cascade" }),
  blockType: text("block_type").notNull(), // "organization" | "synthesis" | "review_checklist" | "time_management" | "self_knowledge"
  title: text("title").notNull(),
  responsesJson: json("responses_json").$type<Record<string, unknown>>().default({}),
  completedAt: timestamp("completed_at", { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("secondary_exercises_student_idx").on(table.studentProfileId)]);

export const secondaryWeeklyObservations = pgTable("secondary_weekly_observations", {
  id: serial("id").primaryKey(),
  studentProfileId: integer("student_profile_id").notNull().references(() => secondaryProfiles.id, { onDelete: "cascade" }),
  guardianProfileId: integer("guardian_profile_id").notNull().references(() => secondaryProfiles.id, { onDelete: "cascade" }),
  weekStartDate: text("week_start_date").notNull(), // YYYY-MM-DD
  variablesJson: json("variables_json").$type<Record<string, "bien" | "necesita_ayuda" | "presenta_dificultades" | "no_observado">>().notNull(),
  notes: text("notes").default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("secondary_observations_student_idx").on(table.studentProfileId)]);

export const secondaryAuditEvents = pgTable("secondary_audit_events", {
  id: serial("id").primaryKey(),
  actorUserId: integer("actor_user_id").notNull(),
  targetProfileId: integer("target_profile_id"),
  action: text("action").notNull(),
  metadataJson: json("metadata_json").$type<Record<string, unknown>>().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("secondary_audit_actor_idx").on(table.actorUserId)]);

export type SecondaryProfile = typeof secondaryProfiles.$inferSelect;
export type SecondaryFamilyRelationship = typeof secondaryFamilyRelationships.$inferSelect;
export type SecondaryTask = typeof secondaryTasks.$inferSelect;
export type SecondaryExerciseSession = typeof secondaryExerciseSessions.$inferSelect;
export type SecondaryWeeklyObservation = typeof secondaryWeeklyObservations.$inferSelect;
