# ilovegtm - Architecture Documentation

## System Overview

ilovegtm is a customer discovery and GTM intelligence platform that helps founders find real people discussing problems their startup solves.

## Architecture Principles

1. **No Mock Data** - Everything uses real APIs
2. **Production Ready** - Built for scale and reliability
3. **Fast Feedback** - Complete analysis in under 60 seconds
4. **AI-First** - GPT-4.1 powers all intelligence
5. **Real-Time** - Streaming updates and progress tracking

## Tech Stack

### Frontend
- **Next.js 15 App Router** - React framework with server components
- **TypeScript** - Type safety across the entire codebase
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - High-quality component library
- **Framer Motion** - Smooth animations and transitions

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Clerk** - Authentication and user management
- **Supabase PostgreSQL** - Relational database
- **Drizzle ORM** - Type-safe database queries

### AI & Intelligence
- **OpenAI GPT-4.1** - Company analysis and opportunity scoring
- **Structured Outputs** - Zod schemas for reliable AI responses
- **Exa API** - Semantic web search across Reddit, X, HN, blogs
- **Anakin API** - Web scraping and content extraction

## Data Flow

### 1. Company Analysis Pipeline

```
User Input (URL)
    ↓
Check /llms-full.txt
    ↓
Check /llms.txt
    ↓
Fallback: Anakin Website Crawl
    ↓
GPT-4.1 Analysis
    ↓
Store Company Data
```

**Duration**: 10-20 seconds

### 2. Opportunity Discovery Pipeline

```
Company Data
    ↓
Generate Search Queries
    ↓
Exa Comprehensive Search
    ↓
Collect Discussions
    ↓
GPT-4.1 Batch Analysis
    ↓
Score & Rank Opportunities
    ↓
Store High-Quality Results
```

**Duration**: 30-40 seconds

### 3. Total User Flow

```
Paste URL → Analyze (20s) → Discover (40s) → View Results
```

**Total Duration**: ~60 seconds

## Database Schema

### Tables

1. **users**
   - Stores Clerk user IDs
   - Links to analyses and saved opportunities

2. **companies**
   - Company intelligence cache
   - Prevents re-analysis of same URL
   - Stores ICP, personas, pain points

3. **analyses**
   - Tracks analysis jobs
   - Status tracking (pending → analyzing → completed)
   - Links users to companies

4. **opportunities**
   - Discovered discussions
   - AI-generated scores and insights
   - Outreach suggestions

5. **saved_opportunities**
   - User bookmarks
   - Many-to-many relationship

### Indexes

- `users.clerk_id` - Fast user lookup
- `companies.url` - Prevent duplicate analysis
- `analyses.user_id` - User's analysis history
- `opportunities.analysis_id` - Fetch by analysis
- `opportunities.opportunity_score` - Ranked results

## API Architecture

### POST `/api/analyze`

**Purpose**: Analyze startup and extract intelligence

**Process**:
1. Normalize URL
2. Check for existing company
3. Try `/llms-full.txt` endpoint
4. Try `/llms.txt` endpoint
5. Fallback: Anakin crawl (10 pages)
6. Send to GPT-4.1 for analysis
7. Store company data
8. Create analysis record

**Response**:
```json
{
  "analysisId": "uuid",
  "companyId": "uuid",
  "company": { ... }
}
```

### POST `/api/discover`

**Purpose**: Find opportunities for a company

**Process**:
1. Load company data
2. Generate search queries
3. Execute Exa searches:
   - Complaints about category
   - Alternatives to competitors
   - Buying intent signals
   - Pain point discussions
4. Deduplicate results
5. Batch analyze with GPT-4.1
6. Filter by opportunity score (≥5)
7. Store high-quality opportunities

**Response**:
```json
{
  "opportunities": [...],
  "totalFound": 50,
  "highQuality": 12
}
```

### GET `/api/opportunities`

**Purpose**: Fetch opportunities for display

**Query Params**: `?analysisId=uuid`

**Response**:
```json
{
  "opportunities": [
    {
      "title": "...",
      "source": "reddit.com",
      "url": "...",
      "snippet": "...",
      "relevance_score": 8.5,
      "pain_score": 9.0,
      "opportunity_score": 8.8,
      "why_relevant": "...",
      "outreach_angle": "...",
      "suggested_reply": "..."
    }
  ]
}
```

## AI System Design

### Company Analysis Prompt

**Model**: GPT-4.1
**Temperature**: 0.3 (consistent results)
**Format**: Structured output with Zod schema

**Extracts**:
- Company name and category
- Product description
- Market positioning
- Top 5 competitors
- ICP with industries, size, roles
- Personas with pain points and goals
- Use cases
- Pain points the product solves

### Opportunity Analysis Prompt

**Model**: GPT-4.1
**Temperature**: 0.5 (balanced creativity)
**Format**: Structured output with Zod schema

**Scores**:
- **Relevance** (0-10): How related to company's solution
- **Pain** (0-10): Level of frustration expressed
- **Opportunity** (0-10): Quality of outreach opportunity

**Generates**:
- Why this discussion is relevant (specific)
- Outreach angle (personalized)
- Suggested reply (references actual content)

**Philosophy**: Think like a founder. Be honest. Not every mention is an opportunity.

## Search Strategy

### Exa Search Patterns

1. **Complaints**
   - "{category} problems"
   - "{category} frustrating"
   - "{category} doesn't work"

2. **Alternatives**
   - "{competitor} alternative"
   - "{competitor} vs"
   - "better than {competitor}"

3. **Buying Intent**
   - "looking for {category}"
   - "need {category}"
   - "recommend {category}"

4. **Pain Points**
   - "{pain_point} challenges"
   - "struggling with {pain_point}"

### Deduplication

- Deduplicate by URL
- Sort by Exa relevance score
- Filter by AI opportunity score

## Performance Optimization

### Caching Strategy

1. **Company Data**
   - Cache by URL
   - Prevents redundant analysis
   - Save API costs

2. **Opportunities**
   - Store all results
   - No re-fetch on page reload
   - Fast user experience

### Parallelization

1. **Exa Searches**
   - Run multiple queries in parallel
   - `Promise.all()` for speed

2. **GPT Analysis**
   - Batch analyze opportunities
   - Parallel API calls

### Rate Limiting

- Respect API rate limits
- Implement exponential backoff
- Queue requests if needed

## Security

### Authentication

- Clerk handles all auth
- Server-side session validation
- Protected API routes

### API Keys

- All keys in environment variables
- Never exposed to client
- Separate service role keys

### Database

- Row Level Security (RLS) enabled
- Users can only access own data
- Foreign key constraints

## Monitoring & Logging

### What to Track

1. **Analysis Success Rate**
   - % completed vs failed
   - Average duration

2. **API Costs**
   - OpenAI token usage
   - Exa search count
   - Anakin page crawls

3. **User Engagement**
   - Analyses per user
   - Opportunities viewed
   - Click-through rates

4. **Error Rates**
   - Failed analyses
   - API errors
   - Database errors

## Scaling Considerations

### Current Limits

- OpenAI: Tier-based rate limits
- Exa: Plan-based limits
- Supabase: 50k MAU free tier

### Scaling Path

1. **Horizontal Scaling**
   - Vercel auto-scales
   - Stateless architecture
   - Database connection pooling

2. **Queue System**
   - Add job queue (Bull, BullMQ)
   - Process analyses async
   - Better error handling

3. **Caching Layer**
   - Redis for hot data
   - CDN for static assets
   - Edge caching

## Future Enhancements

### Phase 2
- Real-time monitoring
- Webhook notifications
- Email alerts for new opportunities

### Phase 3
- CRM integrations
- Team collaboration
- Opportunity tracking

### Phase 4
- API for developers
- Custom data sources
- Advanced filtering

## Development Workflow

### Local Development

```bash
npm run dev          # Start dev server
npm run lint         # Run linter
npm run db:studio    # Open Drizzle Studio
```

### Environment Variables

Required for all features:
- Clerk keys (auth)
- Supabase keys (database)
- OpenAI key (analysis)
- Exa key (search)
- Anakin key (scraping)

### Testing Strategy

1. **Manual Testing**
   - Test with real startup URLs
   - Verify opportunity quality
   - Check scoring accuracy

2. **Integration Testing**
   - Test full pipeline
   - Verify API integrations
   - Check error handling

3. **Performance Testing**
   - Measure analysis duration
   - Track API costs
   - Monitor response times

## Deployment

### Vercel Deployment

```bash
vercel                    # Deploy
vercel --prod            # Deploy to production
```

### Environment Setup

1. Add all env vars in Vercel dashboard
2. Update Clerk redirect URLs
3. Configure custom domain
4. Enable analytics

### Post-Deployment

1. Test auth flow
2. Run test analysis
3. Monitor error logs
4. Check API costs

---

Built for speed, accuracy, and scale.
