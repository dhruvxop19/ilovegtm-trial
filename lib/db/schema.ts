import { pgTable, text, timestamp, uuid, jsonb, integer, real } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  clerkId: text('clerk_id').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const companies = pgTable('companies', {
  id: uuid('id').primaryKey().defaultRandom(),
  url: text('url').notNull(),
  name: text('name'),
  summary: text('summary'),
  productDescription: text('product_description'),
  category: text('category'),
  positioning: text('positioning'),
  competitors: jsonb('competitors'),
  icp: jsonb('icp'),
  personas: jsonb('personas'),
  useCases: jsonb('use_cases'),
  painPoints: jsonb('pain_points'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const analyses = pgTable('analyses', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id),
  companyId: uuid('company_id').notNull().references(() => companies.id),
  status: text('status').notNull(), // 'pending' | 'analyzing' | 'completed' | 'failed'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const opportunities = pgTable('opportunities', {
  id: uuid('id').primaryKey().defaultRandom(),
  analysisId: uuid('analysis_id').notNull().references(() => analyses.id),
  title: text('title').notNull(),
  source: text('source').notNull(),
  url: text('url').notNull(),
  snippet: text('snippet').notNull(),
  author: text('author'),
  discussionContext: text('discussion_context'),
  relevanceScore: real('relevance_score').notNull(),
  painScore: real('pain_score').notNull(),
  opportunityScore: real('opportunity_score').notNull(),
  whyRelevant: text('why_relevant').notNull(),
  outreachAngle: text('outreach_angle').notNull(),
  suggestedReply: text('suggested_reply').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const savedOpportunities = pgTable('saved_opportunities', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id),
  opportunityId: uuid('opportunity_id').notNull().references(() => opportunities.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
