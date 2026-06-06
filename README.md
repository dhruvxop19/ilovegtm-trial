# ilovegtm

> Find people already talking about the problem you solve.

A production-ready SaaS for customer discovery and GTM intelligence. Paste your startup URL and discover real conversations, pain points, buying signals, and outreach opportunities across the web.

## 🚀 Features

- **Real-time Analysis**: Analyze any startup URL in under 60 seconds
- **AI-Powered Discovery**: GPT-4.1 analyzes your market and finds opportunities
- **Web Intelligence**: Search across Reddit, X, HN, blogs, forums using Exa API
- **Smart Scraping**: Intelligent website analysis using Anakin API
- **Opportunity Scoring**: Every opportunity ranked by relevance, pain, and potential
- **Outreach Intelligence**: AI-generated replies and angles for each opportunity

## 🛠 Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion
- **Auth**: Clerk (Google, GitHub, Email/Password)
- **Database**: Supabase PostgreSQL + Drizzle ORM
- **AI**: OpenAI GPT-4.1 with structured outputs
- **Search**: Exa API for web discovery
- **Scraping**: Anakin API for website intelligence
- **Hosting**: Vercel

## 📦 Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Fill in your API keys
```

## 🔑 Required API Keys

1. **Clerk** - Authentication
   - Sign up at https://clerk.com
   - Create application
   - Copy publishable key and secret key

2. **Supabase** - Database
   - Sign up at https://supabase.com
   - Create project
   - Copy project URL and anon key
   - Run the SQL migration (see below)

3. **OpenAI** - AI Analysis
   - Sign up at https://platform.openai.com
   - Create API key
   - Needs GPT-4 access

4. **Exa** - Web Search
   - Sign up at https://exa.ai
   - Get API key

5. **Anakin** - Web Scraping
   - Sign up at https://anakin.ai
   - Get API key

## 🗄 Database Setup

Run this SQL in your Supabase SQL editor:

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Companies table
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url TEXT NOT NULL,
  name TEXT,
  summary TEXT,
  product_description TEXT,
  category TEXT,
  positioning TEXT,
  competitors JSONB,
  icp JSONB,
  personas JSONB,
  use_cases JSONB,
  pain_points JSONB,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Analyses table
CREATE TABLE analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  company_id UUID NOT NULL REFERENCES companies(id),
  status TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Opportunities table
CREATE TABLE opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID NOT NULL REFERENCES analyses(id),
  title TEXT NOT NULL,
  source TEXT NOT NULL,
  url TEXT NOT NULL,
  snippet TEXT NOT NULL,
  author TEXT,
  discussion_context TEXT,
  relevance_score REAL NOT NULL,
  pain_score REAL NOT NULL,
  opportunity_score REAL NOT NULL,
  why_relevant TEXT NOT NULL,
  outreach_angle TEXT NOT NULL,
  suggested_reply TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Saved opportunities table
CREATE TABLE saved_opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  opportunity_id UUID NOT NULL REFERENCES opportunities(id),
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Indexes
CREATE INDEX idx_users_clerk_id ON users(clerk_id);
CREATE INDEX idx_analyses_user_id ON analyses(user_id);
CREATE INDEX idx_opportunities_analysis_id ON opportunities(analysis_id);
CREATE INDEX idx_saved_opportunities_user_id ON saved_opportunities(user_id);
```

## 🚀 Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🎯 How It Works

1. **User pastes startup URL** → Dashboard
2. **System analyzes company** → Checks for `/llms.txt` or `/llms-full.txt`, or crawls site using Anakin
3. **GPT-4.1 extracts insights** → Company summary, ICP, personas, pain points, competitors
4. **Exa discovers discussions** → Searches Reddit, X, HN, blogs, forums for relevant conversations
5. **GPT-4.1 analyzes opportunities** → Scores each discussion for relevance, pain, and opportunity
6. **User sees ranked results** → Opportunities with outreach angles and suggested replies

## 📊 Core APIs

### POST `/api/analyze`
Analyzes a startup URL and extracts company intelligence.

**Request:**
```json
{
  "url": "https://resend.com"
}
```

**Response:**
```json
{
  "success": true,
  "analysisId": "uuid",
  "companyId": "uuid",
  "company": { ... }
}
```

### POST `/api/discover`
Discovers opportunities for a company.

**Request:**
```json
{
  "analysisId": "uuid",
  "companyId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "opportunities": [...],
  "totalFound": 50,
  "highQuality": 12
}
```

### GET `/api/opportunities?analysisId=uuid`
Fetches opportunities for an analysis.

**Response:**
```json
{
  "success": true,
  "opportunities": [...]
}
```

## 🏗 Project Structure

```
ilovegtm/
├── app/
│   ├── api/              # API routes
│   ├── dashboard/        # Main dashboard
│   ├── analysis/         # Results page
│   ├── sign-in/          # Auth pages
│   └── sign-up/
├── components/
│   └── ui/               # shadcn components
├── lib/
│   ├── anakin/           # Anakin API integration
│   ├── exa/              # Exa API integration
│   ├── openai/           # OpenAI integration
│   ├── db/               # Database schema
│   └── supabase.ts       # Supabase client
└── middleware.ts         # Clerk auth middleware
```

## 🎨 Design Philosophy

- **Dark mode first** - Premium, modern aesthetic
- **Minimal UI** - No clutter, no CRM bloat
- **Fast feedback** - Real-time progress updates
- **Mobile responsive** - Works everywhere

## 🚢 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
```

## 🔒 Security

- Protected routes with Clerk middleware
- Server-side API key management
- Supabase Row Level Security (add policies as needed)

## 📈 Roadmap

- [ ] Slack/Discord notifications for new opportunities
- [ ] CRM integrations (HubSpot, Salesforce)
- [ ] Email monitoring and tracking
- [ ] Team collaboration features
- [ ] API access for developers

## 🤝 Contributing

This is a production SaaS. For bugs or features, open an issue.

## 📄 License

Proprietary. All rights reserved.

---

Built with ❤️ for founders who move fast.
