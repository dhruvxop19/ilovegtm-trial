# Quick Start Guide - 5 Minutes to Running

Get ilovegtm running locally in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- npm installed

## Step 1: Clone & Install (1 min)

```bash
cd ilovegtm
npm install
```

## Step 2: Get API Keys (2 min)

### Required Services

1. **Clerk** (free): https://clerk.com
   - Create app → Copy keys

2. **Supabase** (free): https://supabase.com
   - Create project → Copy URL & keys
   - Run SQL migration (paste `supabase-migration.sql` in SQL Editor)

3. **OpenAI** (paid): https://platform.openai.com
   - Create API key (needs GPT-4 access)

4. **Exa** (paid): https://exa.ai
   - Sign up → Get API key

5. **Anakin** (paid): https://anakin.ai
   - Sign up → Get API key

## Step 3: Configure (1 min)

Create `.env.local`:

```bash
cp .env.example .env.local
```

Paste your keys into `.env.local`.

## Step 4: Run Database Migration (30 sec)

1. Open Supabase SQL Editor
2. Copy all of `supabase-migration.sql`
3. Paste and run

## Step 5: Start Server (30 sec)

```bash
npm run dev
```

Open http://localhost:3000

## Test It

1. Click "Get Started"
2. Sign up (use Google for fastest)
3. Paste: `https://resend.com`
4. Click "Analyze"
5. Wait ~60 seconds
6. View opportunities

## What You Get

✓ Real company analysis
✓ Real web search results
✓ AI-generated insights
✓ Outreach suggestions
✓ Production-ready code

## Common Issues

### "Database connection failed"
→ Check Supabase URL and keys in `.env.local`

### "Clerk authentication error"
→ Verify Clerk keys and redirect URLs

### "OpenAI API error"
→ Ensure you have GPT-4 access and valid API key

### "Build errors"
→ Delete `.next` folder and run `npm run dev` again

## Next Steps

- Read `SETUP.md` for detailed configuration
- Read `ARCHITECTURE.md` to understand the system
- Read `DEPLOYMENT.md` to deploy to production

## Support

Check documentation:
- README.md - Overview
- SETUP.md - Detailed setup
- ARCHITECTURE.md - System design
- DEPLOYMENT.md - Production deployment

---

You're ready! 🚀
