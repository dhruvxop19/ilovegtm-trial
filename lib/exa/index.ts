/**
 * Exa API Integration
 * SDK: exa-js v2.x  |  Docs: https://docs.exa.ai
 *
 * Strategy:
 * - Run all GPT-generated queries against the full open web (no domain filter)
 * - Reddit shows up naturally when Exa has it indexed
 * - Also run a parallel pass specifically scoped to high-signal community domains
 * - Deduplicate and sort by score
 */

import Exa from 'exa-js'

const exa = new Exa(process.env.EXA_API_KEY!)

export interface SearchResult {
  title: string
  url: string
  snippet: string
  author?: string
  publishedDate?: string
  score: number
}

// High-signal community domains for a second targeted pass
const COMMUNITY_DOMAINS = [
  'news.ycombinator.com',
  'dev.to',
  'indiehackers.com',
  'producthunt.com',
  'stackoverflow.com',
  'quora.com',
  'lobste.rs',
  'reddit.com',
]

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function normalize(r: any): SearchResult {
  return {
    title: r.title || 'Untitled',
    url: r.url?.startsWith('http') ? r.url : `https://${r.url}`,
    snippet: Array.isArray(r.highlights)
      ? r.highlights.join(' ')
      : r.text?.slice(0, 600) || '',
    author: r.author,
    publishedDate: r.publishedDate,
    score: r.score ?? 0,
  }
}

/** Single Exa search — open web, no domain filter */
async function searchWeb(query: string, numResults = 8): Promise<SearchResult[]> {
  try {
    const res = await exa.search(query, {
      numResults,
      type: 'auto',
      contents: { highlights: true },
    } as any)
    return (res.results || []).map(normalize)
  } catch (err: any) {
    console.warn(`Web search skipped for "${query.slice(0, 60)}": ${String(err?.message || err).slice(0, 80)}`)
    return []
  }
}

/** Targeted search scoped to community/forum domains */
async function searchCommunities(query: string, numResults = 6): Promise<SearchResult[]> {
  try {
    const res = await exa.search(query, {
      numResults,
      type: 'auto',
      includeDomains: COMMUNITY_DOMAINS,
      contents: { highlights: true },
    } as any)
    return (res.results || []).map(normalize)
  } catch (err: any) {
    console.warn(`Community search skipped for "${query.slice(0, 60)}": ${String(err?.message || err).slice(0, 80)}`)
    return []
  }
}

/**
 * Run tasks in sequential batches to stay under Exa's 10 req/s rate limit.
 * batchSize=4 + 600ms delay ≈ 6-7 req/s per stream.
 */
async function batched(
  queries: string[],
  fn: (q: string) => Promise<SearchResult[]>,
  batchSize = 4,
  delayMs = 600
): Promise<SearchResult[]> {
  const all: SearchResult[] = []
  for (let i = 0; i < queries.length; i += batchSize) {
    const chunk = queries.slice(i, i + batchSize)
    const results = await Promise.all(chunk.map(fn))
    all.push(...results.flat())
    if (i + batchSize < queries.length) await sleep(delayMs)
  }
  return all
}

/**
 * Main entry point.
 * Pass 1: all queries against the full open web
 * Pass 2: top half of queries scoped to community domains (catches HN/reddit when indexed)
 * Both passes run concurrently, each rate-limited internally.
 */
export async function searchWithQueries(queries: string[]): Promise<SearchResult[]> {
  const communityQueries = queries.slice(0, Math.ceil(queries.length / 2))

  console.log(`Running ${queries.length} web searches + ${communityQueries.length} community searches...`)

  const [webResults, communityResults] = await Promise.all([
    batched(queries, searchWeb, 4, 600),
    batched(communityQueries, searchCommunities, 4, 600),
  ])

  const combined = [...webResults, ...communityResults]

  // Deduplicate by URL
  const unique = Array.from(new Map(combined.map((r) => [r.url, r])).values())

  // Sort by score descending
  return unique.sort((a, b) => b.score - a.score)
}

/** Legacy export */
export async function comprehensiveSearch(params: {
  productName: string
  category: string
  competitors: string[]
  painPoints: string[]
}): Promise<SearchResult[]> {
  const queries: string[] = []
  for (const c of params.competitors.slice(0, 3)) {
    queries.push(`${c} too expensive looking for alternative`)
    queries.push(`frustrated with ${c}`)
  }
  for (const p of params.painPoints.slice(0, 3)) {
    queries.push(`struggling with ${p}`)
  }
  queries.push(`best ${params.category} tool recommend`)
  return searchWithQueries(queries)
}
