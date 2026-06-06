'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, Sparkles, UserCircle } from 'lucide-react'
import { UserButton } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

export default function Dashboard() {
  const [url, setUrl] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [stage, setStage] = useState<
    'idle' | 'analyzing' | 'discovering' | 'complete'
  >('idle')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleAnalyze = async () => {
    if (!url.trim()) {
      setError('Please enter a URL')
      return
    }

    setIsAnalyzing(true)
    setError('')
    setStage('analyzing')

    try {
      // Step 1: Analyze company
      const analyzeRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })

      if (!analyzeRes.ok) {
        throw new Error('Failed to analyze company')
      }

      const analyzeData = await analyzeRes.json()

      setStage('discovering')

      // Step 2: Discover opportunities
      const discoverRes = await fetch('/api/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysisId: analyzeData.analysisId,
          companyId: analyzeData.companyId,
        }),
      })

      if (!discoverRes.ok) {
        throw new Error('Failed to discover opportunities')
      }

      const discoverData = await discoverRes.json()

      setStage('complete')

      // Redirect to analysis page
      setTimeout(() => {
        router.push(
          `/analysis?id=${analyzeData.analysisId}&company=${analyzeData.companyId}`
        )
      }, 1000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setIsAnalyzing(false)
      setStage('idle')
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-xl font-bold">ilovegtm</div>
          <UserButton />
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-5xl font-bold mb-4">
              Discover Your Customers
            </h1>
            <p className="text-xl text-white/60">
              Paste your startup URL to find real opportunities
            </p>
          </motion.div>

          {/* URL Input */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Card className="bg-white/5 border-white/10">
              <CardContent className="p-8">
                <div className="flex flex-col gap-4">
                  <Input
                    type="url"
                    placeholder="https://resend.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="h-14 text-lg bg-white/5 border-white/10"
                    disabled={isAnalyzing}
                  />
                  <Button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="h-14 text-lg"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        Analyze
                      </>
                    )}
                  </Button>
                </div>

                {error && (
                  <p className="text-red-400 text-sm mt-4">{error}</p>
                )}

                <p className="text-white/40 text-sm mt-4">
                  Example: https://resend.com
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Progress */}
          <AnimatePresence>
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="mt-12"
              >
                <Card className="bg-white/5 border-white/10">
                  <CardContent className="p-8">
                    <div className="space-y-6">
                      <div
                        className={`flex items-center gap-4 ${
                          stage === 'analyzing'
                            ? 'text-white'
                            : stage === 'discovering' || stage === 'complete'
                            ? 'text-green-400'
                            : 'text-white/40'
                        }`}
                      >
                        {stage === 'analyzing' ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : stage === 'discovering' || stage === 'complete' ? (
                          <div className="w-5 h-5 rounded-full bg-green-400 flex items-center justify-center text-black text-xs">
                            ✓
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-white/40" />
                        )}
                        <div>
                          <p className="font-medium">
                            Analyzing your startup
                          </p>
                          <p className="text-sm text-white/60">
                            Understanding your product and market
                          </p>
                        </div>
                      </div>

                      <div
                        className={`flex items-center gap-4 ${
                          stage === 'discovering'
                            ? 'text-white'
                            : stage === 'complete'
                            ? 'text-green-400'
                            : 'text-white/40'
                        }`}
                      >
                        {stage === 'discovering' ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : stage === 'complete' ? (
                          <div className="w-5 h-5 rounded-full bg-green-400 flex items-center justify-center text-black text-xs">
                            ✓
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-white/40" />
                        )}
                        <div>
                          <p className="font-medium">
                            Discovering opportunities
                          </p>
                          <p className="text-sm text-white/60">
                            Searching across Reddit, X, HN, blogs, and forums
                          </p>
                        </div>
                      </div>

                      <div
                        className={`flex items-center gap-4 ${
                          stage === 'complete'
                            ? 'text-green-400'
                            : 'text-white/40'
                        }`}
                      >
                        {stage === 'complete' ? (
                          <div className="w-5 h-5 rounded-full bg-green-400 flex items-center justify-center text-black text-xs">
                            ✓
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-white/40" />
                        )}
                        <div>
                          <p className="font-medium">Complete</p>
                          <p className="text-sm text-white/60">
                            Redirecting to results...
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
