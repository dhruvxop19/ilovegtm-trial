/**
 * Reddit Discovery via Serper API
 *
 * Reddit's JSON API returns 403 from server/cloud IPs.
 * Serper uses Google's index of Reddit — works from any IP, no auth issues,
 * and Google has much better Reddit coverage than Exa.
 *
 * Get a free API key at https://serper.dev (2,500 free searches/month)
 */

const SERPER_API_KEY = process.env.SERPER_API_KEY

export interface RedditPost {
  title: string
  url: string
  snippet: string
  subreddit: string
  author?: string
  score: number
}

/**
 * Search Reddit via Google (Serper).
 * Uses site:reddit.com operator to scope to Reddit only.
 */
async function searchRedditViaGoogle(
  query: string,
  numResults = 6
): Promise<RedditPost[]> {
  if (!SERPER_API_KEY) return []

  try {
    const res = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': SERPER_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: `site:reddit.com ${query}`,
        num: numResults,
        gl: 'us',
        hl: 'en',
      }),
      signal: AbortSignal.timeout(8000),
    })

    if (!res.ok) {
      console.warn(`Serper HTTP ${res.status} for "${query.slice(0, 50)}"`)
      return []
    }

    const data = await res.json()
    const organic: any[] = data.organic || []

    return organic
      .filter((r) => r.link?.includes('reddit.com'))
      .map((r) => {
        // Extract subreddit from URL: /r/subreddit/comments/...
        const subredditMatch = r.link?.match(/reddit\.com\/r\/([^/]+)/)
        const subreddit = subredditMatch ? `r/${subredditMatch[1]}` : 'r/reddit'

        return {
          title: r.title || '',
          url: r.link || '',
          snippet: r.snippet || r.title || '',
          subreddit,
          score: 0,
        }
      })
      .filter((p) => p.title.length > 5 && p.url.length > 0)
  } catch (err: any) {
    console.warn(`Serper search failed for "${query.slice(0, 50)}": ${err?.message?.slice(0, 80)}`)
    return []
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * Main Reddit discovery function.
 * Searches Reddit via Google/Serper with GPT-generated queries.
 * Falls back gracefully if SERPER_API_KEY is not set.
 */
export async function searchReddit(params: {
  queries: string[]
  subreddits: string[]
}): Promise<RedditPost[]> {
  if (!SERPER_API_KEY) {
    console.warn('SERPER_API_KEY not set — skipping Reddit search. Add it to .env.local for Reddit results.')
    return []
  }

  const all: RedditPost[] = []

  // Search with top queries (keep it to 4 to stay within free tier)
  const queryLimit = params.queries.slice(0, 4)

  for (const query of queryLimit) {
    const posts = await searchRedditViaGoogle(query, 6)
    all.push(...posts)
    await sleep(300) // Serper is generous but be polite
  }

  // Also search top subreddits directly with the main query
  for (const sub of params.subreddits.slice(0, 3)) {
    const subredditQuery = `site:reddit.com/r/${sub.replace('r/', '')} ${params.queries[0]}`
    try {
      const res = await fetch('https://google.serper.dev/search', {
        method: 'POST',
        headers: {
          'X-API-KEY': SERPER_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ q: subredditQuery, num: 5, gl: 'us' }),
        signal: AbortSignal.timeout(8000),
      })
      if (res.ok) {
        const data = await res.json()
        const organic: any[] = data.organic || []
        for (const r of organic) {
          const subredditMatch = r.link?.match(/reddit\.com\/r\/([^/]+)/)
          const subreddit = subredditMatch ? `r/${subredditMatch[1]}` : `r/${sub}`
          if (r.link?.includes('reddit.com')) {
            all.push({ title: r.title || '', url: r.link, snippet: r.snippet || '', subreddit, score: 0 })
          }
        }
      }
    } catch {}
    await sleep(300)
  }

  // Deduplicate by URL
  const unique = Array.from(new Map(all.map((p) => [p.url, p])).values())

  return unique.filter((p) => p.url && p.title)
}
