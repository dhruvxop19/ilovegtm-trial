import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = req.nextUrl.searchParams
    const analysisId = searchParams.get('analysisId')

    if (!analysisId) {
      return NextResponse.json(
        { error: 'analysisId is required' },
        { status: 400 }
      )
    }

    // Get opportunities
    const { data: opportunities, error } = await supabaseAdmin
      .from('opportunities')
      .select('*')
      .eq('analysis_id', analysisId)
      .order('opportunity_score', { ascending: false })

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      opportunities,
    })
  } catch (error) {
    console.error('Fetch opportunities error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch opportunities' },
      { status: 500 }
    )
  }
}
