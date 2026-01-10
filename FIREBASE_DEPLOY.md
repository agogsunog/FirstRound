# Firebase Deployment Guide - ScreenFlow

## ⚠️ Important Notes

Firebase deployment for this project requires:
1. **Static export** of Next.js (loses API routes) OR
2. **Firebase Functions** for API routes (complex setup)
3. **Cloud SQL** for PostgreSQL (paid) OR **Firestore migration** (major rewrite)
4. **Separate service** for Ollama (Cloud Run or VM)

**Recommendation:** Use **Vercel** instead (see DEPLOYMENT.md) - much easier!

---

## 🚀 Firebase Deployment Steps

### Prerequisites
- Firebase account: https://firebase.google.com
- Node.js 18+
- Firebase CLI installed

### Step 1: Install Firebase CLI

```bash
npm install -g firebase-tools
firebase login
```

### Step 2: Initialize Firebase Project

```bash
cd demo
firebase init

# Select:
# ✅ Hosting: Configure files for Firebase Hosting
# ✅ Functions: Configure a Cloud Functions directory
# 
# When prompted:
# - Use existing project? (Create new or select existing)
# - Public directory: out (for static export)
# - Single-page app: Yes
# - Set up automatic builds? No
# - Functions language: TypeScript
# - ESLint: Yes
```

### Step 3: Configure Next.js for Static Export

Update `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export', // Static export for Firebase Hosting
  images: {
    unoptimized: true, // Required for static export
  },
  // Disable API routes (they won't work in static export)
  // You'll need Firebase Functions instead
};

module.exports = nextConfig;
```

**⚠️ Warning:** Static export removes API routes. You need Firebase Functions for backend.

### Step 4: Set Up Firebase Functions (For API Routes)

Create `functions/package.json`:

```json
{
  "name": "screenflow-functions",
  "version": "1.0.0",
  "engines": {
    "node": "20"
  },
  "main": "lib/index.js",
  "dependencies": {
    "firebase-admin": "^12.0.0",
    "firebase-functions": "^4.5.0",
    "@prisma/client": "^5.7.1"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0"
  },
  "scripts": {
    "build": "tsc",
    "serve": "npm run build && firebase emulators:start --only functions",
    "shell": "npm run build && firebase functions:shell",
    "start": "npm run shell",
    "deploy": "firebase deploy --only functions",
    "logs": "firebase functions:log"
  }
}
```

### Step 5: Set Up Database

**Option A: Use Cloud SQL (PostgreSQL) - Recommended**

1. Go to Firebase Console > Project Settings
2. Enable Cloud SQL API
3. Create Cloud SQL instance (PostgreSQL)
4. Get connection string

**Option B: Migrate to Firestore (Major Rewrite Required)**

This requires rewriting all Prisma queries to Firestore. Not recommended.

### Step 6: Build Static Site

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Build static export
npm run build
```

This creates `out/` directory with static files.

### Step 7: Configure Environment Variables

In Firebase Console:
1. Go to Project Settings > Functions
2. Add environment variables:
   - `DATABASE_URL` (Cloud SQL connection string)
   - `OLLAMA_URL` (external Ollama service URL)

Or use `.env` file (not recommended for production):

```bash
firebase functions:config:set \
  database.url="postgresql://..." \
  ollama.url="https://your-ollama-service.com"
```

### Step 8: Deploy

```bash
# Deploy hosting (static site)
firebase deploy --only hosting

# Deploy functions (if you set them up)
firebase deploy --only functions

# Or deploy everything
firebase deploy
```

### Step 9: Access Your Site

Your site will be live at:
```
https://[project-id].web.app
https://[project-id].firebaseapp.com
```

---

## 🔧 Alternative: Hybrid Approach

Since Firebase has limitations, consider:

### Frontend: Firebase Hosting
- Deploy static Next.js export
- Fast CDN delivery

### Backend: Firebase Functions
- API routes as Cloud Functions
- Connect to Cloud SQL

### Database: Cloud SQL
- PostgreSQL instance
- Paid service (~$10-50/month)

### Ollama: Cloud Run
- Deploy Ollama as container
- Separate service

---

## 📋 Complete Setup Checklist

- [ ] Firebase CLI installed
- [ ] Firebase project created
- [ ] `firebase init` completed
- [ ] Next.js configured for static export
- [ ] Cloud SQL instance created (or Firestore migration)
- [ ] Firebase Functions set up (for API routes)
- [ ] Environment variables configured
- [ ] Static site built (`npm run build`)
- [ ] Deployed to Firebase Hosting
- [ ] Functions deployed (if using)
- [ ] Database migrations run
- [ ] Custom domain configured (optional)

---

## 💰 Cost Estimate

| Service | Free Tier | Paid |
|---------|-----------|------|
| Firebase Hosting | 10 GB storage | $0.026/GB |
| Firebase Functions | 2M invocations | $0.40/million |
| Cloud SQL | None | ~$10-50/month |
| Cloud Run (Ollama) | 2M requests | $0.40/million |

**Estimated monthly cost:** $15-60/month

---

## 🎯 Better Alternative: Vercel

**Why Vercel is better for this project:**

✅ Native Next.js support (no static export needed)  
✅ API routes work out of the box  
✅ Free PostgreSQL via Supabase  
✅ Automatic deployments  
✅ Zero configuration  

**Quick Vercel deployment:**

```bash
npm install -g vercel
cd demo
vercel
# Follow prompts
```

See `DEPLOYMENT.md` for detailed Vercel steps.

---

## 🆘 Troubleshooting

### Error: "API routes not found"
- Static export doesn't support API routes
- Use Firebase Functions instead

### Error: "Database connection failed"
- Check Cloud SQL connection string
- Ensure Cloud SQL instance is running
- Verify firewall rules allow connections

### Error: "Ollama not available"
- Deploy Ollama separately on Cloud Run
- Or use external Ollama service
- Or disable AI evaluation (fallback mode)

---

## 📞 Need Help?

For production deployment, consider:
- **Vercel** (easiest for Next.js)
- **Railway** (supports Docker Compose)
- **Render** (similar to Railway)

Firebase is possible but requires significant setup and paid services.

