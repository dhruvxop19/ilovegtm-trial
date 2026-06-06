'use client'

import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, Sparkles, TrendingUp, MessageSquare } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-xl font-bold">ilovegtm</div>
          <div className="flex items-center gap-4">
            <Link href="/sign-in">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/sign-up">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 mb-8">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm">Customer Discovery Powered by AI</span>
            </div>

            <h1 className="text-6xl md:text-7xl font-bold tracking-tight mb-6">
              Find people already
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                talking about
              </span>
              <br />
              the problem you solve
            </h1>

            <p className="text-xl text-white/60 mb-12 max-w-2xl mx-auto">
              Paste your startup URL and discover real conversations, pain
              points, buying signals, and outreach opportunities across Reddit,
              X, blogs, forums, Hacker News, and the open web.
            </p>

            <Link href="/dashboard">
              <Button size="lg" className="text-lg px-8 py-6">
                Analyze My Startup
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="p-8 rounded-2xl border border-white/10 bg-white/5"
            >
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Real Conversations
              </h3>
              <p className="text-white/60">
                Stop guessing where your customers are. Find actual discussions
                about the problems you solve.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="p-8 rounded-2xl border border-white/10 bg-white/5"
            >
              <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Buying Intent</h3>
              <p className="text-white/60">
                Identify people actively looking for solutions with high buying
                intent and pain scores.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="p-8 rounded-2xl border border-white/10 bg-white/5"
            >
              <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-green-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">AI-Powered</h3>
              <p className="text-white/60">
                Get personalized outreach angles and suggested replies for each
                opportunity.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">
            Find opportunities in minutes
          </h2>

          <div className="space-y-12">
            {[
              {
                step: '01',
                title: 'Paste Your URL',
                description:
                  'Enter your startup URL and we analyze your product, ICP, and positioning.',
              },
              {
                step: '02',
                title: 'AI Discovers Opportunities',
                description:
                  'We search across the web for real people discussing your solution space.',
              },
              {
                step: '03',
                title: 'Get Actionable Insights',
                description:
                  'Review ranked opportunities with pain scores, outreach angles, and suggested replies.',
              },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex gap-6"
              >
                <div className="text-4xl font-bold text-white/20">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-2xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-white/60">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="p-12 rounded-3xl border border-white/10 bg-gradient-to-br from-blue-500/10 to-purple-500/10"
          >
            <h2 className="text-4xl font-bold mb-4">
              Stop searching manually
            </h2>
            <p className="text-xl text-white/60 mb-8">
              Understand what your market is actually talking about
            </p>
            <Link href="/dashboard">
              <Button size="lg" className="text-lg px-8 py-6">
                Analyze My Startup
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-6">
        <div className="max-w-7xl mx-auto text-center text-white/40">
          <p>© 2024 ilovegtm. Built for founders who move fast.</p>
        </div>
      </footer>
    </div>
  )
}
