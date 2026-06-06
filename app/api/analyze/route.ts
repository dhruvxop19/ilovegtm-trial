import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { checkLLMFiles, scrapeUrl, crawlDomain } from '@/lib/anakin'
import { analyzeCompany } from '@/lib/openai'

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { url } = await req.json()

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    // Normalize URL
    let normalizedUrl = url.trim()
    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      normalizedUrl = `https://${normalizedUrl}`
    }

    // Get or create user in database
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('clerk_id', userId)
      .single()

    let userDbId = user?.id

    if (!userDbId) {
      const { data: newUser } = await supabaseAdmin
        .from('users')
        .insert({
          clerk_id: userId,
          email: 'user@example.com', // Get from Clerk if needed
        })
        .select('id')
        .single()

      userDbId = newUser?.id
    }

    // Check if company already analyzed
    const { data: existingCompany } = await supabaseAdmin
      .from('companies')
      .select('*')
      .eq('url', normalizedUrl)
      .single()

    let companyId = existingCompany?.id
    let companyData = existingCompany

    if (!existingCompany) {
      // Step 1: Check for llms.txt and llms-full.txt
      console.log('Checking for LLM files...')
      const llmFiles = await checkLLMFiles(normalizedUrl)

      let websiteContent = ''

      if (llmFiles.llmsFullTxt) {
        console.log('Found llms-full.txt')
        websiteContent = llmFiles.llmsFullTxt
      } else if (llmFiles.llmsTxt) {
        console.log('Found llms.txt')
        websiteContent = llmFiles.llmsTxt
      } else {
        // Step 2: Crawl the website
        console.log('No LLM files found, crawling website...')
        const crawlResult = await crawlDomain(normalizedUrl, {
          maxPages: 10,
        })

        websiteContent = crawlResult.pages
          .map((page) => `${page.title}\n${page.markdown}`)
          .join('\n\n')
      }

      // Step 3: Analyze with GPT-4.1
      console.log('Analyzing company...')
      const analysis = await analyzeCompany(websiteContent, normalizedUrl)

      // Step 4: Store in database
      const { data: newCompany } = await supabaseAdmin
        .from('companies')
        .insert({
          url: normalizedUrl,
          name: analysis.companyName,
          summary: analysis.companySummary,
          product_description: analysis.productDescription,
          category: analysis.category,
          positioning: analysis.positioning,
          competitors: analysis.competitors,
          icp: analysis.icp,
          personas: analysis.personas,
          use_cases: analysis.useCases,
          pain_points: analysis.painPoints,
        })
        .select()
        .single()

      companyId = newCompany?.id
      companyData = newCompany
    }

    // Create analysis record
    const { data: analysis } = await supabaseAdmin
      .from('analyses')
      .insert({
        user_id: userDbId,
        company_id: companyId,
        status: 'pending',
      })
      .select()
      .single()

    return NextResponse.json({
      success: true,
      analysisId: analysis?.id,
      companyId,
      company: companyData,
    })
  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze company', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
