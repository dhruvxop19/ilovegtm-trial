/**
 * Anakin API Integration
 * Base URL: https://api.anakin.io/v1
 * Auth: X-API-Key header
 * All scraping is async — submit job, poll for result
 */

const ANAKIN_API_KEY = process.env.ANAKIN_API_KEY!
const ANAKIN_BASE_URL = 'https://api.anakin.io/v1'

// ─── Types ───────────────────────────────────────────────────────────────────

interface ScrapeJobSubmitted {
  jobId: string
  status: string
}

interface ScrapeJobResult {
  id: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  url?: string
  html?: string
  cleanedHtml?: string
  markdown?: string
  error?: string
}

interface CrawlJobSubmitted {
  jobId: string
  status: string
}

interface CrawlPage {
  url: string
  status: string
  html?: string
  markdown?: string
  error?: string
}

interface CrawlJobResult {
  id: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  url?: string
  totalPages?: number
  completedPages?: number
  results?: CrawlPage[]
  error?: string
}

export interface ScrapeResult {
  url: string
  title: string
  content: string
  markdown: string
}

export interface CrawlResult {
  url: string
  pages: ScrapeResult[]
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function anakinHeaders() {
  return {
    'X-API-Key': ANAKIN_API_KEY,
    'Content-Type': 'application/json',
  }
}

async function pollJob<T extends { status: string }>(
  endpoint: string,
  jobId: string,
  intervalMs = 3000,
  maxAttempts = 60
): Promise<T> {
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((r) => setTimeout(r, intervalMs))

    const res = await fetch(`${ANAKIN_BASE_URL}/${endpoint}/${jobId}`, {
      headers: anakinHeaders(),
    })

    if (!res.ok) {
      throw new Error(`Anakin poll error: ${res.status} ${res.statusText}`)
    }

    const data = (await res.json()) as T

    if (data.status === 'completed') return data
    if (data.status === 'failed') {
      const err = (data as any).error || 'Job failed'
      throw new Error(`Anakin job failed: ${err}`)
    }
    // still pending/processing — keep polling
  }

  throw new Error('Anakin job timed out after polling')
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Scrape a single URL
 */
export async function scrapeUrl(url: string): Promise<ScrapeResult> {
  const res = await fetch(`${ANAKIN_BASE_URL}/url-scraper`, {
    method: 'POST',
    headers: anakinHeaders(),
    body: JSON.stringify({ url, country: 'us' }),
  })

  if (!res.ok) {
    throw new Error(`Anakin scrape submit error: ${res.status} ${await res.text()}`)
  }

  const submitted: ScrapeJobSubmitted = await res.json()
  const job = await pollJob<ScrapeJobResult>('url-scraper', submitted.jobId)

  return {
    url,
    title: '',
    content: job.markdown || job.cleanedHtml || '',
    markdown: job.markdown || '',
  }
}

/**
 * Crawl multiple pages from a domain
 */
export async function crawlDomain(
  url: string,
  options?: { maxPages?: number; includePatterns?: string[]; excludePatterns?: string[] }
): Promise<CrawlResult> {
  const res = await fetch(`${ANAKIN_BASE_URL}/crawl`, {
    method: 'POST',
    headers: anakinHeaders(),
    body: JSON.stringify({
      url,
      maxPages: options?.maxPages || 10,
      includePatterns: options?.includePatterns,
      excludePatterns: options?.excludePatterns,
      country: 'us',
    }),
  })

  if (!res.ok) {
    throw new Error(`Anakin crawl submit error: ${res.status} ${await res.text()}`)
  }

  const submitted: CrawlJobSubmitted = await res.json()
  const job = await pollJob<CrawlJobResult>('crawl', submitted.jobId, 3000, 120)

  const pages: ScrapeResult[] = (job.results || [])
    .filter((p) => p.status === 'completed' && p.markdown)
    .map((p) => ({
      url: p.url,
      title: '',
      content: p.markdown || '',
      markdown: p.markdown || '',
    }))

  return { url, pages }
}

/**
 * Check for /llms.txt and /llms-full.txt by fetching them directly
 * (these are plain text files, no scraping API needed)
 */
export async function checkLLMFiles(baseUrl: string): Promise<{
  llmsTxt?: string
  llmsFullTxt?: string
}> {
  const results: { llmsTxt?: string; llmsFullTxt?: string } = {}

  // Try /llms-full.txt first (more complete)
  try {
    const res = await fetch(`${baseUrl}/llms-full.txt`, {
      signal: AbortSignal.timeout(8000),
    })
    if (res.ok) {
      const text = await res.text()
      if (text.length > 100) results.llmsFullTxt = text
    }
  } catch {
    // Not available, continue
  }

  // Try /llms.txt
  if (!results.llmsFullTxt) {
    try {
      const res = await fetch(`${baseUrl}/llms.txt`, {
        signal: AbortSignal.timeout(8000),
      })
      if (res.ok) {
        const text = await res.text()
        if (text.length > 100) results.llmsTxt = text
      }
    } catch {
      // Not available, continue
    }
  }

  return results
}

/**
 * Map a domain to discover all URLs
 */
export async function mapDomain(url: string): Promise<string[]> {
  const res = await fetch(`${ANAKIN_BASE_URL}/map`, {
    method: 'POST',
    headers: anakinHeaders(),
    body: JSON.stringify({ url, limit: 50 }),
  })

  if (!res.ok) {
    throw new Error(`Anakin map submit error: ${res.status} ${await res.text()}`)
  }

  const submitted: { jobId: string } = await res.json()

  const job = await pollJob<{ status: string; links?: string[] }>('map', submitted.jobId)

  return job.links || []
}
