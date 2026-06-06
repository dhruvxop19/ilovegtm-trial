# Deployment Checklist

## Pre-Deployment

### 1. Environment Variables ✓

Verify all API keys are set:

```bash
# Clerk
✓ NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
✓ CLERK_SECRET_KEY
✓ NEXT_PUBLIC_CLERK_SIGN_IN_URL
✓ NEXT_PUBLIC_CLERK_SIGN_UP_URL
✓ NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL
✓ NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL

# Supabase
✓ NEXT_PUBLIC_SUPABASE_URL
✓ NEXT_PUBLIC_SUPABASE_ANON_KEY
✓ SUPABASE_SERVICE_ROLE_KEY

# AI & Search
✓ OPENAI_API_KEY
✓ EXA_API_KEY
✓ ANAKIN_API_KEY
```

### 2. Database Setup ✓

- [ ] Run SQL migration in Supabase
- [ ] Verify all tables created
- [ ] Check indexes created
- [ ] Test RLS policies
- [ ] Verify triggers working

### 3. Authentication Setup ✓

- [ ] Configure Clerk redirect URLs
- [ ] Enable Google OAuth
- [ ] Enable GitHub OAuth
- [ ] Enable Email/Password
- [ ] Test sign up flow
- [ ] Test sign in flow
- [ ] Test sign out flow

### 4. Code Quality ✓

```bash
# Run linter
npm run lint

# Check TypeScript
npx tsc --noEmit

# Test build
npm run build
```

### 5. Test Core Features ✓

- [ ] Landing page loads
- [ ] Sign up works
- [ ] Sign in works
- [ ] Dashboard loads
- [ ] URL analysis works
- [ ] Opportunity discovery works
- [ ] Results page displays correctly
- [ ] Copy to clipboard works
- [ ] Navigation works

## Vercel Deployment

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit - ilovegtm production ready"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

### Step 2: Import to Vercel

1. Go to https://vercel.com
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure project:
   - Framework Preset: Next.js
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `.next`

### Step 3: Add Environment Variables

In Vercel dashboard, add all variables from `.env.local`:

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
OPENAI_API_KEY=...
EXA_API_KEY=...
ANAKIN_API_KEY=...
```

### Step 4: Deploy

Click "Deploy" and wait for build to complete.

### Step 5: Update Clerk URLs

1. Go to Clerk Dashboard
2. Navigate to "Paths"
3. Update URLs to use your Vercel domain:
   - Home URL: `https://your-app.vercel.app`
   - Sign in URL: `https://your-app.vercel.app/sign-in`
   - Sign up URL: `https://your-app.vercel.app/sign-up`
   - After sign in: `https://your-app.vercel.app/dashboard`
   - After sign up: `https://your-app.vercel.app/dashboard`

## Post-Deployment Testing

### Critical Path Test

1. **Landing Page**
   - [ ] Page loads
   - [ ] Navigation works
   - [ ] CTA buttons work

2. **Authentication**
   - [ ] Sign up with email works
   - [ ] Sign up with Google works
   - [ ] Sign up with GitHub works
   - [ ] Sign in works
   - [ ] Redirects to dashboard
   - [ ] Sign out works

3. **Analysis Flow**
   - [ ] Dashboard loads
   - [ ] Can paste URL
   - [ ] Analysis starts
   - [ ] Progress updates show
   - [ ] Redirects to results

4. **Results Page**
   - [ ] Opportunities display
   - [ ] Scores show correctly
   - [ ] Copy button works
   - [ ] External links work
   - [ ] Navigation works

### Performance Check

```bash
# Run Lighthouse audit
- Performance: Target 90+
- Accessibility: Target 95+
- Best Practices: Target 95+
- SEO: Target 95+
```

### API Health Check

- [ ] `/api/analyze` responds
- [ ] `/api/discover` responds
- [ ] `/api/opportunities` responds
- [ ] Error handling works
- [ ] Rate limiting works

## Monitoring Setup

### 1. Vercel Analytics

Enable in Vercel dashboard:
- Analytics
- Speed Insights
- Web Vitals

### 2. Error Tracking

Options:
- Sentry
- LogRocket
- Vercel Logs

### 3. API Monitoring

Track:
- OpenAI token usage
- Exa search count
- Anakin crawl count
- Response times
- Error rates

## Custom Domain (Optional)

### Step 1: Add Domain in Vercel

1. Go to project settings
2. Click "Domains"
3. Add your domain

### Step 2: Configure DNS

Add records provided by Vercel:
- A record or CNAME

### Step 3: Update Clerk

Update all Clerk URLs to use custom domain.

## Security Checklist

- [ ] All API keys in environment variables
- [ ] `.env.local` not committed to git
- [ ] Supabase RLS enabled
- [ ] Clerk authentication required on protected routes
- [ ] HTTPS enabled (automatic with Vercel)
- [ ] No sensitive data in client code
- [ ] CORS configured correctly

## Cost Management

### Expected Costs (per 100 analyses)

- **OpenAI**: $10-30
- **Exa**: $5-10
- **Anakin**: $5
- **Vercel**: Free tier covers most usage
- **Supabase**: Free tier covers most usage

### Cost Optimization

1. **Cache Company Data**
   - Prevents re-analysis
   - Saves ~$0.20 per repeat

2. **Rate Limiting**
   - Prevent abuse
   - Control costs

3. **Efficient Prompts**
   - Optimize token usage
   - Use GPT-4 Mini where possible

## Rollback Plan

### If Deployment Fails

1. Check Vercel deployment logs
2. Verify environment variables
3. Check build errors
4. Rollback to previous deployment in Vercel

### If Database Issues

1. Check Supabase status
2. Verify connection strings
3. Check RLS policies
4. Review recent migrations

### If API Issues

1. Check API key validity
2. Verify rate limits
3. Check service status pages
4. Review error logs

## Maintenance

### Regular Tasks

**Daily**
- Monitor error logs
- Check API costs
- Review user feedback

**Weekly**
- Review performance metrics
- Update dependencies
- Check security alerts

**Monthly**
- Analyze user behavior
- Optimize costs
- Plan new features

## Launch Checklist

Before announcing to users:

- [ ] All tests passing
- [ ] Performance optimized
- [ ] Error handling tested
- [ ] Documentation complete
- [ ] Support plan ready
- [ ] Monitoring configured
- [ ] Backup plan ready
- [ ] Cost tracking setup

## Support Resources

- Vercel: https://vercel.com/docs
- Next.js: https://nextjs.org/docs
- Clerk: https://clerk.com/docs
- Supabase: https://supabase.com/docs
- OpenAI: https://platform.openai.com/docs
- Exa: https://docs.exa.ai
- Anakin: https://anakin.io/docs

---

Ready to ship! 🚀
