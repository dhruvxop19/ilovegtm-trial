# ilovegtm - Complete Setup Guide

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- Git

## Step 1: Get API Keys

### 1. Clerk (Authentication)
1. Go to https://clerk.com
2. Sign up and create a new application
3. Choose authentication methods: Google, GitHub, Email
4. Copy your keys from the API Keys page:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`

### 2. Supabase (Database)
1. Go to https://supabase.com
2. Create a new project
3. Wait for database to be ready (~2 minutes)
4. Go to Project Settings → API
5. Copy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (anon/public key)
   - `SUPABASE_SERVICE_ROLE_KEY` (service_role key)

### 3. OpenAI (AI Analysis)
1. Go to https://platform.openai.com
2. Sign up and add payment method
3. Go to API Keys section
4. Create new API key
5. Copy `OPENAI_API_KEY`
6. Note: Requires GPT-4 access

### 4. Exa (Web Search)
1. Go to https://exa.ai
2. Sign up for an account
3. Go to Dashboard → API Keys
4. Create new API key
5. Copy `EXA_API_KEY`

### 5. Anakin (Web Scraping)
1. Go to https://anakin.ai
2. Sign up for an account
3. Go to API section
4. Get your API key
5. Copy `ANAKIN_API_KEY`

## Step 2: Install Dependencies

```bash
cd ilovegtm
npm install
```

## Step 3: Set Up Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and add all your API keys:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxx

# OpenAI
OPENAI_API_KEY=sk-xxxxx

# Exa
EXA_API_KEY=xxxxx

# Anakin
ANAKIN_API_KEY=xxxxx
```

## Step 4: Set Up Database

1. Go to your Supabase project
2. Click "SQL Editor" in the left sidebar
3. Open the file `supabase-migration.sql`
4. Copy all the SQL code
5. Paste it into the Supabase SQL Editor
6. Click "Run"
7. Verify tables are created (check Table Editor)

## Step 5: Configure Clerk

1. In Clerk Dashboard, go to "Paths"
2. Set:
   - Sign in URL: `/sign-in`
   - Sign up URL: `/sign-up`
   - After sign in: `/dashboard`
   - After sign up: `/dashboard`

## Step 6: Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

## Step 7: Test the Application

1. Click "Get Started" or "Sign In"
2. Create an account (use Google/GitHub or email)
3. You'll be redirected to `/dashboard`
4. Paste a startup URL (example: `https://resend.com`)
5. Click "Analyze"
6. Wait for analysis to complete (~30-60 seconds)
7. View opportunities on the results page

## Troubleshooting

### Database Connection Issues
- Check Supabase URL is correct
- Verify API keys are copied correctly
- Make sure database is active (not paused)

### Clerk Authentication Issues
- Verify publishable key starts with `pk_`
- Verify secret key starts with `sk_`
- Check that redirect URLs are configured correctly

### OpenAI API Issues
- Make sure you have GPT-4 access
- Check API key is valid
- Verify you have credits/billing set up

### Exa API Issues
- Confirm API key is valid
- Check you're within rate limits
- Verify account is active

### Anakin API Issues
- Verify API key format
- Check account status
- Confirm you have credits

### Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
npm run dev
```

## Production Deployment (Vercel)

1. Push code to GitHub
2. Go to https://vercel.com
3. Import your GitHub repository
4. Add all environment variables from `.env.local`
5. Deploy
6. Update Clerk redirect URLs to use your Vercel domain

## API Rate Limits

Be aware of API rate limits:

- **OpenAI**: Depends on your tier (start with Tier 1)
- **Exa**: Check your plan limits
- **Anakin**: Check your plan limits
- **Supabase**: 50,000 monthly active users on free tier

## Cost Estimates (per analysis)

- OpenAI GPT-4: ~$0.10-0.30
- Exa searches: ~$0.05-0.10
- Anakin scraping: ~$0.05
- Supabase: Free tier covers most use

**Total per analysis**: ~$0.20-0.45

## Security Checklist

- [ ] All API keys in environment variables
- [ ] Never commit `.env.local` to git
- [ ] Enable Supabase Row Level Security
- [ ] Use Clerk for authentication
- [ ] HTTPS enabled in production
- [ ] API routes protected with auth checks

## Next Steps

1. Test with multiple startup URLs
2. Customize the scoring algorithms in `lib/openai/index.ts`
3. Adjust search queries in `lib/exa/index.ts`
4. Add more data sources
5. Implement saved opportunities feature
6. Add email notifications

## Support

For issues or questions:
- Check the README.md
- Review API documentation:
  - Clerk: https://clerk.com/docs
  - Supabase: https://supabase.com/docs
  - OpenAI: https://platform.openai.com/docs
  - Exa: https://docs.exa.ai
  - Anakin: https://anakin.io/docs

---

You're ready to find customers! 🚀
