'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { UserButton } from '@clerk/nextjs'
import { motion } from 'framer-motion'
import {
  ExternalLink,
  TrendingUp,
  MessageSquare,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react'
import Link from 'next/link'

interface Opportunity {
  id: string
  title: string
  source: string
  url: string
  snippet: string
  author?: string
  relevance_score: number
  pain_score: number
  opportunity_score: number
  why_relevant: string
  outreach_angle: string
  suggested_reply: string
}

interface Company {
  name: string
  summary: string
  category: string
  pain_points: string[]
  icp: {
    description: string
    industries: string[]
    roles: string[]
  }
}

export default function AnalysisPage() {
  const searchParams = useSearchParams()
  const analysisId = searchParams.get('id')
  const companyId = searchParams.get('company')

  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    if (analysisId) {
      fetchOpportunities()
    }
  }, [analysisId])

  const fetchOpportunities = async () => {
    try {
      const res = await fetch(`/api/opportunities?analysisId=${analysisId}`)
      const data = await res.json()
      setOpportunities(data.opportunities || [])
    } catch (error) {
      console.error('Failed to fetch opportunities:', error)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-400'
    if (score >= 6) return 'text-yellow-400'
    return 'text-orange-400'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/60">Loading opportunities...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/dashboard">
            <div className="text-xl font-bold cursor-pointer">ilovegtm</div>
          </Link>
          <UserButton />
        </div>
      </nav>

      <div className="pt-24 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <h1 className="text-4xl font-bold mb-4">
              Found {opportunities.length} Opportunities
            </h1>
            <p className="text-white/60 text-lg">
              Real people talking about problems you solve
            </p>
          </motion.div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <MessageSquare className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {opportunities.length}
                      </p>
                      <p className="text-white/60 text-sm">Total Found</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {
                          opportunities.filter((o) => o.opportunity_score >= 8)
                            .length
                        }
                      </p>
                      <p className="text-white/60 text-sm">High Priority</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center">
                      <AlertCircle className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {opportunities.filter((o) => o.pain_score >= 8).length}
                      </p>
                      <p className="text-white/60 text-sm">High Pain</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Opportunities */}
          <div className="space-y-6">
            {opportunities.map((opp, index) => (
              <motion.div
                key={opp.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.05 }}
              >
                <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">
                          {opp.title}
                        </CardTitle>
                        <div className="flex items-center gap-4 text-sm text-white/60">
                          <span>{opp.source}</span>
                          {opp.author && <span>by {opp.author}</span>}
                        </div>
                      </div>
                      <a
                        href={opp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white/60 hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Scores */}
                    <div className="flex gap-6">
                      <div>
                        <p className="text-sm text-white/60 mb-1">
                          Opportunity
                        </p>
                        <p
                          className={`text-2xl font-bold ${getScoreColor(
                            opp.opportunity_score
                          )}`}
                        >
                          {opp.opportunity_score.toFixed(1)}
                          <span className="text-sm text-white/40">/10</span>
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-white/60 mb-1">Pain</p>
                        <p
                          className={`text-2xl font-bold ${getScoreColor(
                            opp.pain_score
                          )}`}
                        >
                          {opp.pain_score.toFixed(1)}
                          <span className="text-sm text-white/40">/10</span>
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-white/60 mb-1">Relevance</p>
                        <p
                          className={`text-2xl font-bold ${getScoreColor(
                            opp.relevance_score
                          )}`}
                        >
                          {opp.relevance_score.toFixed(1)}
                          <span className="text-sm text-white/40">/10</span>
                        </p>
                      </div>
                    </div>

                    {/* Snippet */}
                    <div className="p-4 rounded-lg bg-black/50 border border-white/10">
                      <p className="text-white/80 italic">
                        "{opp.snippet.slice(0, 300)}
                        {opp.snippet.length > 300 ? '...' : ''}"
                      </p>
                    </div>

                    {/* Why Relevant */}
                    <div>
                      <p className="text-sm font-semibold text-white/80 mb-2">
                        Why This Matters
                      </p>
                      <p className="text-white/70">{opp.why_relevant}</p>
                    </div>

                    {/* Outreach Angle */}
                    <div>
                      <p className="text-sm font-semibold text-white/80 mb-2">
                        Outreach Angle
                      </p>
                      <p className="text-white/70">{opp.outreach_angle}</p>
                    </div>

                    {/* Suggested Reply */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-semibold text-white/80">
                          Suggested Reply
                        </p>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            copyToClipboard(opp.suggested_reply, opp.id)
                          }
                        >
                          {copiedId === opp.id ? (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 mr-2" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>
                      <div className="p-4 rounded-lg bg-black/50 border border-white/10">
                        <p className="text-white/80 whitespace-pre-wrap">
                          {opp.suggested_reply}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {opportunities.length === 0 && (
            <Card className="bg-white/5 border-white/10">
              <CardContent className="p-12 text-center">
                <p className="text-white/60 text-lg">
                  No opportunities found. Try analyzing another startup.
                </p>
                <Link href="/dashboard">
                  <Button className="mt-6">Analyze Another Startup</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
