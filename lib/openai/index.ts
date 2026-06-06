/**
 * OpenAI Integration — v6 compatible
 * Uses chat.completions.create with json_schema response format
 */

import OpenAI from 'openai'
import { z } from 'zod'
import { zodToJsonSchema } from 'zod-to-json-schema'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })

// ─── Schemas ─────────────────────────────────────────────────────────────────

const CompanyAnalysisSchema = z.object({
  companyName: z.string(),
  companySummary: z.string(),
  productDescription: z.string(),
  category: z.string(),
  positioning: z.string(),
  competitors: z.array(z.string()),
  icp: z.object({
    description: z.string(),
    industries: z.array(z.string()),
    companySize: z.string(),
    roles: z.array(z.string()),
  }),
  personas: z.array(z.object({
    title: z.string(),
    description: z.string(),
    painPoints: z.array(z.string()),
    goals: z.array(z.string()),
  })),
  useCases: z.array(z.string()),
  painPoints: z.array(z.string()),
})

export type CompanyAnalysis = z.infer<typeof CompanyAnalysisSchema>

const OpportunityAnalysisSchema = z.object({
  relevanceScore: z.number(),
  painScore: z.number(),
  opportunityScore: z.number(),
  whyRelevant: z.string(),
  outreachAngle: z.string(),
  suggestedReply: z.string(),
})

export type OpportunityAnalysis = z.infer<typeof OpportunityAnalysisSchema>

// ─── Helper ───────────────────────────────────────────────────────────────────

async function callWithSchema<T>(
  model: string,
  messages: OpenAI.Chat.ChatCompletionMessageParam[],
  schema: z.ZodSchema<T>,
  schemaName: string
): Promise<T> {
  const jsonSchema = zodToJsonSchema(schema, { name: schemaName })
  const schemaObj = (jsonSchema.definitions?.[schemaName] || jsonSchema) as Record<string, unknown>

  const res = await openai.chat.completions.create({
    model,
    messages,
    response_format: {
      type: 'json_schema',
      json_schema: { name: schemaName, strict: true, schema: schemaObj },
    } as OpenAI.ResponseFormatJSONSchema,
  })

  const content = res.choices[0]?.message?.content
  if (!content) throw new Error('OpenAI returned empty content')
  return JSON.parse(content) as T
}

// ─── Company Analysis ─────────────────────────────────────────────────────────

export async function analyzeCompany(websiteContent: string, url: string): Promise<CompanyAnalysis> {
  return callWithSchema('gpt-4o', [
    { role: 'system', content: 'You are an elite GTM strategist. Analyze company websites and extract structured intelligence.' },
    { role: 'user', content: `URL: ${url}\n\nContent:\n${websiteContent.slice(0, 12000)}\n\nExtract: company name, summary, product description, category, positioning, top 5 competitors, ICP, 2-3 personas, use cases, pain points solved.` },
  ], CompanyAnalysisSchema, 'company_analysis')
}

// ─── Opportunity Analysis ─────────────────────────────────────────────────────

export async function analyzeOpportunity(
  companyContext: CompanyAnalysis,
  discussion: { title: string; url: string; snippet: string; author?: string }
): Promise<OpportunityAnalysis> {
  return callWithSchema('gpt-4o-mini', [
    { role: 'system', content: 'You are a GTM strategist evaluating outreach opportunities. Be honest — not every post is an opportunity. Scores must be numbers 0-10.' },
    { role: 'user', content: `Company: ${companyContext.companyName}
Category: ${companyContext.category}
Pain Points Solved: ${companyContext.painPoints.slice(0, 3).join(', ')}
Competitors: ${companyContext.competitors.slice(0, 3).join(', ')}

Discussion:
Title: ${discussion.title}
URL: ${discussion.url}
Author: ${discussion.author || 'Unknown'}
Content: ${discussion.snippet.slice(0, 600)}

Return relevanceScore (0-10), painScore (0-10), opportunityScore (0-10), whyRelevant (specific, referencing actual content), outreachAngle, suggestedReply (natural, references their situation).` },
  ], OpportunityAnalysisSchema, 'opportunity_analysis')
}

// ─── Batch Opportunities ──────────────────────────────────────────────────────

export async function batchAnalyzeOpportunities(
  companyContext: CompanyAnalysis,
  discussions: Array<{ title: string; url: string; snippet: string; author?: string }>
): Promise<OpportunityAnalysis[]> {
  const BATCH_SIZE = 10
  const results: OpportunityAnalysis[] = []

  for (let i = 0; i < discussions.length; i += BATCH_SIZE) {
    const batch = discussions.slice(i, i + BATCH_SIZE)
    const settled = await Promise.allSettled(batch.map((d) => analyzeOpportunity(companyContext, d)))

    for (const r of settled) {
      if (r.status === 'fulfilled') {
        results.push(r.value)
      } else {
        console.error('Opportunity analysis failed:', r.reason)
        results.push({ relevanceScore: 0, painScore: 0, opportunityScore: 0, whyRelevant: 'Analysis failed', outreachAngle: '', suggestedReply: '' })
      }
    }
  }

  return results
}

// ─── Search Query Generation ──────────────────────────────────────────────────

export async function generateSearchQueries(company: CompanyAnalysis): Promise<string[]> {
  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `Generate search queries to find real people discussing problems on Reddit, HN, and forums. Queries must sound conversational — like frustrated users typing, not SEO copy. Return ONLY a valid JSON array of strings, nothing else.`,
      },
      {
        role: 'user',
        content: `Company: ${company.companyName}
What they do: ${company.productDescription}
Category: ${company.category}
Competitors: ${company.competitors.slice(0, 5).join(', ')}
Pain points solved: ${company.painPoints.slice(0, 5).join(', ')}
Target customer: ${company.icp?.description || ''}

Generate 12 search queries mixing: competitor complaints, people asking for recommendations, pain point frustrations, and buying intent. Keep each query under 10 words.`,
      },
    ],
    temperature: 0.7,
  })

  const raw = res.choices[0]?.message?.content?.trim() || '[]'
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed
        .filter((q): q is string => typeof q === 'string' && q.length > 3)
        .slice(0, 12) // hard cap — prevents rate limit issues
    }
  } catch {}

  // Fallback: parse line by line
  return raw
    .split('\n')
    .map((l) => l.replace(/^[-*"\d.)>\s]+/, '').replace(/[",]$/g, '').trim())
    .filter((l) => l.length > 3 && l.length < 200)
    .slice(0, 12)
}

// ─── Subreddit Identification ─────────────────────────────────────────────────

export async function identifySubreddits(company: CompanyAnalysis): Promise<string[]> {
  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `Identify relevant subreddits for a startup's target customers. Return ONLY a valid JSON array of subreddit names without r/ prefix. Nothing else.`,
      },
      {
        role: 'user',
        content: `Company: ${company.companyName}
What they do: ${company.productDescription}
Category: ${company.category}
Target customer: ${company.icp?.description || ''}
Pain points: ${company.painPoints.slice(0, 4).join(', ')}

Return 6 subreddit names (mix niche + broad). Example: ["entrepreneur", "startups", "SaaS"]`,
      },
    ],
    temperature: 0.3,
  })

  const raw = res.choices[0]?.message?.content?.trim() || '[]'
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed.filter((s): s is string => typeof s === 'string')
  } catch {}
  return []
}
