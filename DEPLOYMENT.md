# Deployment Guide - ScreenFlow

## ⚠️ Important: Firebase Limitations

Firebase has **significant limitations** for this project:

1. ❌ **No PostgreSQL support** - Would need migration to Firestore (major rewrite)
2. ❌ **No Docker support** - Can't run Ollama LLM service
3. ❌ **Limited server-side** - Next.js API routes need Firebase Functions (complex)

## ✅ Recommended: Vercel (Best for Next.js)

Vercel is **perfect** for this Next.js project and supports:
- ✅ Next.js with API routes (native support)
- ✅ PostgreSQL via connection string
- ✅ Environment variables
- ✅ Automatic deployments

---

## 🚀 Option 1: Deploy to Vercel (Recommended)

### Prerequisites
- Vercel account (free tier available)
- PostgreSQL database (use [Supabase](https://supabase.com) free tier or Railway)

### Step-by-Step

#### 1. Prepare Database (Supabase - Free PostgreSQL)

```bash
# Go to https://supabase.com and create account
# Create new project
# Copy the connection string from Settings > Database
```

#### 2. Install Vercel CLI

```bash
npm install -g vercel
```

#### 3. Configure Project

```bash
cd demo

# Create .env.production file
cat > .env.production << EOF
DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres"
OLLAMA_URL="https://your-ollama-instance.com"  # Or use external Ollama service
NODE_ENV=production
EOF
```

#### 4. Deploy to Vercel

```bash
# Login to Vercel
vercel login

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? (your account)
# - Link to existing project? No
# - Project name? screenflow
# - Directory? ./
# - Override settings? No
```

#### 5. Add Environment Variables

```bash
# Add database URL
vercel env add DATABASE_URL production
# Paste your Supabase connection string

# Add Ollama URL (if using external service)
vercel env add OLLAMA_URL production
# Or leave empty for fallback mode
```

#### 6. Run Database Migrations

```bash
# Push schema to production database
vercel env pull .env.production
npx prisma db push --schema=./prisma/schema.prisma

# Seed database
npm run db:seed
```

#### 7. Deploy Again

```bash
vercel --prod
```

**Your app will be live at:** `https://screenflow.vercel.app`

---

## 🔥 Option 2: Firebase (Limited - Static Only)

### Limitations
- Only frontend can be deployed (no API routes without Functions)
- Need separate service for PostgreSQL
- Need separate service for Ollama

### Steps

#### 1. Install Firebase CLI

```bash
npm install -g firebase-tools
firebase login
```

#### 2. Initialize Firebase

```bash
cd demo
firebase init

# Select:
# - Hosting
# - Use existing project (or create new)
# - Public directory: .next
# - Single-page app: No
# - GitHub deploys: No
```

#### 3. Configure Next.js for Static Export

Update `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export', // Static export
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
```

**⚠️ Note:** This removes API routes. You'd need Firebase Functions for backend.

#### 4. Build Static Site

```bash
npm run build
```

#### 5. Deploy

```bash
firebase deploy --only hosting
```

**⚠️ This only deploys frontend. Backend needs separate solution.**

---

## 🐳 Option 3: Railway (Best for Full Stack)

Railway supports Docker Compose - perfect for this project!

### Steps

#### 1. Create Railway Account
- Go to https://railway.app
- Sign up with GitHub

#### 2. Create New Project
- Click "New Project"
- Select "Deploy from GitHub repo"

#### 3. Add Services

Add these services:
1. **PostgreSQL** - From template
2. **Web Service** - From your repo (demo folder)

#### 4. Configure Environment Variables

In Railway dashboard, add:
```
DATABASE_URL=<railway-postgres-url>
OLLAMA_URL=http://ollama:11434  # If running Ollama separately
```

#### 5. Deploy

Railway auto-deploys on git push!

---

## 🌐 Option 4: Render (Similar to Railway)

### Steps

#### 1. Create Account
- Go to https://render.com
- Sign up

#### 2. Create PostgreSQL Database
- New > PostgreSQL
- Copy connection string

#### 3. Create Web Service
- New > Web Service
- Connect GitHub repo
- Root directory: `demo`
- Build command: `npm install && npx prisma generate && npm run build`
- Start command: `npm start`

#### 4. Add Environment Variables
```
DATABASE_URL=<render-postgres-url>
NODE_ENV=production
```

#### 5. Deploy
- Render auto-deploys on push

---

## 📋 Quick Comparison

| Platform | PostgreSQL | Docker | Ollama | Difficulty | Cost |
|----------|------------|--------|--------|------------|------|
| **Vercel** | ✅ (external) | ❌ | ❌ (external) | Easy | Free tier |
| **Firebase** | ❌ (Firestore only) | ❌ | ❌ | Hard | Free tier |
| **Railway** | ✅ | ✅ | ✅ | Easy | $5/month |
| **Render** | ✅ | ✅ | ✅ | Easy | $7/month |

---

## 🎯 Recommended: Vercel + Supabase

**Best combination for this project:**

1. **Frontend + API:** Vercel (free)
2. **Database:** Supabase PostgreSQL (free tier)
3. **Ollama:** Run locally or use external service

### Quick Setup

```bash
# 1. Create Supabase project (free)
# https://supabase.com

# 2. Get connection string
# Settings > Database > Connection string

# 3. Deploy to Vercel
cd demo
vercel

# 4. Add environment variables in Vercel dashboard
# DATABASE_URL = your-supabase-url

# 5. Run migrations
vercel env pull .env.production
npx prisma db push
npm run db:seed

# 6. Deploy
vercel --prod
```

---

## 🔧 Post-Deployment Checklist

- [ ] Database migrations run
- [ ] Environment variables set
- [ ] Seed data loaded
- [ ] Health check endpoint working
- [ ] Admin dashboard accessible
- [ ] Ollama service configured (or fallback mode)

---

## 📞 Need Help?

For Firebase specifically, you'd need to:
1. Migrate PostgreSQL → Firestore (major rewrite)
2. Deploy Ollama separately (VM or Cloud Run)
3. Convert API routes to Firebase Functions

**Recommendation:** Use Vercel for easier deployment! 🚀

