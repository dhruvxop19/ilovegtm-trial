import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { searchWithQueries } from '@/lib/exa'
import { searchReddit, type RedditPost } from '@/lib/reddit'
import {
  batchAnalyzeOpportunities,
  generateSearchQueries,
  identifySubreddits,
  type CompanyAnalysis,
} from '@/lib/openai'

export async function POST(req: NextRequest) {
  let analysisId: string | undefined

  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    analysisId = body.analysisId
    const companyId = body.companyId

    if (!analysisId || !companyId) {
      return NextResponse.json({ error: 'analysisId and companyId are required' }, { status: 400 })
    }

    await supabaseAdmin.from('analyses').update({ status: 'analyzing' }).eq('id', analysisId)

    const { data: company } = await supabaseAdmin
      .from('companies').select('*').eq('id', companyId).single()

    if (!company) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }

    const companyContext: CompanyAnalysis = {
      companyName: company.name || '',
      companySummary: company.summary || '',
      productDescription: company.product_description || '',
      category: company.category || '',
      positioning: company.positioning || '',
      competitors: (company.competitors as string[]) || [],
      icp: company.icp as any,
      personas: company.personas as any,
      useCases: (company.use_cases as string[]) || [],
      painPoints: (company.pain_points as string[]) || [],
    }

    // ── Step 1: GPT generates search queries AND identifies subreddits ──────
    console.log('Generating queries and identifying subreddits...')
    const [queries, subreddits] = await Promise.all([
      generateSearchQueries(companyContext),
      identifySubreddits(companyContext),
    ])
    console.log(`Queries: ${queries.length}, Subreddits: ${subreddits.join(', ')}`)

    // ── Step 2: Exa (open web) + Reddit in parallel ────────────────────────
    console.log('Searching Exa and Reddit in parallel...')
    const [exaResults, redditPosts] = await Promise.all([
      searchWithQueries(queries),
      searchReddit({ queries, subreddits }),
    ])

    console.log(`Exa: ${exaResults.length} results, Reddit: ${redditPosts.length} posts`)

    // ── Step 3: Merge into a unified discussion list ────────────────────────
    type Discussion = {
      title: string
      url: string
      snippet: string
      author?: string
      source: string
    }

    const exaDiscussions: Discussion[] = exaResults.map((r) => ({
      title: r.title,
      url: r.url,
      snippet: r.snippet,
      author: r.author,
      source: (() => {
        try { return new URL(r.url).hostname } catch { return 'web' }
      })(),
    }))

    const redditDiscussions: Discussion[] = redditPosts.map((p: RedditPost) => ({
      title: `${p.subreddit}: ${p.title}`,
      url: p.url,
      snippet: p.snippet || p.title,
      author: p.author,
      source: p.subreddit,
    }))

    // Interleave Reddit and Exa results so Reddit doesn't get pushed to the bottom
    const merged: Discussion[] = []
    const maxLen = Math.max(exaDiscussions.length, redditDiscussions.length)
    for (let i = 0; i < maxLen; i++) {
      if (redditDiscussions[i]) merged.push(redditDiscussions[i])
      if (exaDiscussions[i]) merged.push(exaDiscussions[i])
    }

    // Deduplicate by URL
    const seen = new Set<string>()
    const unique = merged.filter((d) => {
      if (seen.has(d.url)) return false
      seen.add(d.url)
      return true
    })

    const topDiscussions = unique.slice(0, 25)
    console.log(`Analyzing top ${topDiscussions.length} discussions...`)

    // ── Step 4: GPT scores each as an outreach opportunity ──────────────────
    const analyses = await batchAnalyzeOpportunities(
      companyContext,
      topDiscussions.map((d) => ({
        title: d.title,
        url: d.url,
        snippet: d.snippet,
        author: d.author,
      }))
    )

    // ── Step 5: Store high-quality opportunities ────────────────────────────
    const stored = await Promise.all(
      topDiscussions.map(async (d, i) => {
        const analysis = analyses[i]
        if (!analysis || analysis.opportunityScore < 5) return null

        const safeUrl = d.url.startsWith('http') ? d.url : `https://${d.url}`

        const { data } = await supabaseAdmin
          .from('opportunities')
          .insert({
            analysis_id: analysisId,
            title: d.title,
            source: d.source,
            url: safeUrl,
            snippet: d.snippet,
            author: d.author,
            discussion_context: d.snippet,
            relevance_score: analysis.relevanceScore,
            pain_score: analysis.painScore,
            opportunity_score: analysis.opportunityScore,
            why_relevant: analysis.whyRelevant,
            outreach_angle: analysis.outreachAngle,
            suggested_reply: analysis.suggestedReply,
          })
          .select()
          .single()

        return data
      })
    )

    const validOpportunities = stored.filter(Boolean)

    await supabaseAdmin
      .from('analyses')
      .update({ status: 'completed' })
      .eq('id', analysisId)

    return NextResponse.json({
      success: true,
      opportunities: validOpportunities,
      totalFound: unique.length,
      redditCount: redditPosts.length,
      exaCount: exaResults.length,
      highQuality: validOpportunities.length,
    })
  } catch (error) {
    console.error('Discovery error:', error)
    if (analysisId) {
      await supabaseAdmin.from('analyses').update({ status: 'failed' }).eq('id', analysisId)
    }
    return NextResponse.json(
      { error: 'Failed to discover opportunities', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
