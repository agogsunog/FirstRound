# Complete Firebase Migration Guide - ScreenFlow

## ⚠️ Migration Overview

This migration requires:
1. **Database**: PostgreSQL → Cloud SQL (or Firestore with major rewrite)
2. **API Routes**: Next.js API → Firebase Functions
3. **Frontend**: Next.js → Static export for Firebase Hosting
4. **Ollama**: Deploy separately (Cloud Run or external service)

**Estimated Time:** 2-4 hours  
**Cost:** ~$15-50/month (Cloud SQL + Functions)

---

## 📋 Step-by-Step Migration

### Step 1: Set Up Firebase Project

```bash
# Login to Firebase
npx firebase-tools login

# Create new Firebase project (or use existing)
# Go to: https://console.firebase.google.com
# Click "Add project"
# Name: screenflow
# Enable Google Analytics (optional)
```

### Step 2: Initialize Firebase in Project

```bash
cd demo

# Initialize Firebase
npx firebase-tools init

# Select:
# ✅ Hosting: Configure files for Firebase Hosting
# ✅ Functions: Configure a Cloud Functions directory
# ✅ Firestore: Set up security rules (optional, if using Firestore)
#
# When prompted:
# - Use existing project? Select your project
# - Public directory: out
# - Single-page app: Yes
# - Set up automatic builds? No
# - Functions language: TypeScript
# - ESLint: Yes
# - Install dependencies? Yes
```

### Step 3: Set Up Cloud SQL (PostgreSQL)

**Option A: Use Cloud SQL (Recommended - Keeps Prisma)**

1. **Enable Cloud SQL API:**
   ```bash
   # Go to: https://console.cloud.google.com/apis/library/sqladmin.googleapis.com
   # Click "Enable"
   ```

2. **Create Cloud SQL Instance:**
   - Go to: https://console.cloud.google.com/sql/instances
   - Click "Create Instance"
   - Choose "PostgreSQL"
   - Instance ID: `screenflow-db`
   - Password: (set a strong password)
   - Region: Choose closest to you
   - Click "Create"

3. **Get Connection String:**
   - After creation, click on instance
   - Go to "Overview" tab
   - Copy "Connection name" (format: `project:region:instance`)
   - Connection string format:
     ```
     postgresql://postgres:[PASSWORD]@/[DATABASE]?host=/cloudsql/[CONNECTION_NAME]
     ```

**Option B: Use Firestore (Requires Code Rewrite)**

This requires rewriting all Prisma queries. Not recommended unless you want to fully migrate.

### Step 4: Configure Next.js for Static Export

Update `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export', // Static export for Firebase Hosting
  images: {
    unoptimized: true, // Required for static export
  },
  // Remove API routes - they'll be in Firebase Functions
  env: {
    NEXT_PUBLIC_APP_NAME: 'ScreenFlow',
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || '', // Firebase Functions URL
  },
};

module.exports = nextConfig;
```

### Step 5: Create Firebase Functions for API Routes

Create `functions/src/index.ts`:

```typescript
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { PrismaClient } from '@prisma/client';
import * as cors from 'cors';

admin.initializeApp();
const corsHandler = cors({ origin: true });

// Initialize Prisma with Cloud SQL connection
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

// Health check
export const health = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });
});

// Get assessments
export const getAssessments = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    try {
      const assessments = await prisma.assessment.findMany({
        where: { status: 'published' },
        select: {
          id: true,
          title: true,
          role: true,
          track: true,
          seniority: true,
          experience: true,
          timeMinutes: true,
          description: true,
          skills: true,
        },
        orderBy: { createdAt: 'desc' },
      });
      res.json({ assessments });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ error: 'Failed to fetch assessments' });
    }
  });
});

// Get assessment by ID
export const getAssessment = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    try {
      const { id } = req.query;
      // ... implementation similar to your API route
      res.json({ assessment: {} });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch assessment' });
    }
  });
});

// Register candidate
export const registerCandidate = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }
    // ... implementation
  });
});

// Save responses
export const saveResponses = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    // ... implementation
  });
});

// Submit assessment
export const submitAssessment = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    // ... implementation (include AI evaluation logic)
  });
});

// Admin: Get reports
export const getReports = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    // ... implementation
  });
});
```

### Step 6: Set Up Functions Dependencies

Create `functions/package.json`:

```json
{
  "name": "screenflow-functions",
  "version": "1.0.0",
  "engines": {
    "node": "20"
  },
  "main": "lib/index.js",
  "scripts": {
    "build": "tsc",
    "serve": "npm run build && firebase emulators:start --only functions",
    "shell": "npm run build && firebase functions:shell",
    "start": "npm run shell",
    "deploy": "firebase deploy --only functions",
    "logs": "firebase functions:log"
  },
  "dependencies": {
    "firebase-admin": "^12.0.0",
    "firebase-functions": "^4.5.0",
    "@prisma/client": "^5.7.1",
    "cors": "^2.8.5",
    "uuid": "^9.0.1",
    "bcryptjs": "^2.4.3"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0",
    "@types/cors": "^2.8.17",
    "@types/uuid": "^9.0.7",
    "@types/bcryptjs": "^2.4.6"
  }
}
```

Create `functions/tsconfig.json`:

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "outDir": "lib",
    "sourceMap": true,
    "strict": true,
    "target": "es2017",
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "compileOnSave": true,
  "include": [
    "src"
  ]
}
```

### Step 7: Copy Prisma to Functions

```bash
# Copy Prisma schema to functions
cp -r prisma functions/

# Generate Prisma client in functions
cd functions
npm install
npx prisma generate
cd ..
```

### Step 8: Update Frontend to Use Firebase Functions

Update API calls in your frontend. Create `src/lib/api.ts`:

```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://[REGION]-[PROJECT-ID].cloudfunctions.net';

export const api = {
  assessments: `${API_URL}/getAssessments`,
  assessment: (id: string) => `${API_URL}/getAssessment?id=${id}`,
  register: `${API_URL}/registerCandidate`,
  save: `${API_URL}/saveResponses`,
  submit: `${API_URL}/submitAssessment`,
  reports: `${API_URL}/getReports`,
  health: `${API_URL}/health`,
};
```

Then update all `fetch('/api/...')` calls to use these URLs.

### Step 9: Set Environment Variables

```bash
# Set Cloud SQL connection string
npx firebase-tools functions:config:set \
  database.url="postgresql://postgres:[PASSWORD]@/[DATABASE]?host=/cloudsql/[CONNECTION_NAME]"

# Set Ollama URL (or leave empty for fallback)
npx firebase-tools functions:config:set ollama.url="https://your-ollama-service.com"

# Or use .env file (for local development)
# Create functions/.env
echo 'DATABASE_URL="postgresql://..."' > functions/.env
```

### Step 10: Build and Deploy

```bash
# Build Next.js static site
npm run build

# Build Firebase Functions
cd functions
npm run build
cd ..

# Deploy everything
npx firebase-tools deploy

# Or deploy separately:
npx firebase-tools deploy --only hosting
npx firebase-tools deploy --only functions
```

### Step 11: Run Database Migrations

```bash
# Connect to Cloud SQL and run migrations
# Option 1: Use Cloud SQL Proxy
# Download: https://cloud.google.com/sql/docs/postgres/connect-admin-proxy
cloud-sql-proxy [CONNECTION_NAME]

# In another terminal:
export DATABASE_URL="postgresql://postgres:[PASSWORD]@localhost:5432/[DATABASE]"
npx prisma db push
npm run db:seed

# Option 2: Use Cloud Shell
# Go to: https://console.cloud.google.com/cloudshell
# Run migrations there
```

### Step 12: Deploy Ollama Separately

**Option A: Cloud Run (Recommended)**

```bash
# Create Dockerfile for Ollama
cat > ollama.Dockerfile << 'EOF'
FROM ollama/ollama:latest
CMD ["ollama", "serve"]
EOF

# Build and push to Container Registry
gcloud builds submit --tag gcr.io/[PROJECT-ID]/ollama

# Deploy to Cloud Run
gcloud run deploy ollama \
  --image gcr.io/[PROJECT-ID]/ollama \
  --platform managed \
  --region us-central1 \
  --memory 8Gi \
  --allow-unauthenticated

# Pull model
gcloud run services proxy ollama --port=11434
ollama pull mistral
```

**Option B: Use External Ollama Service**

Use a service like:
- Replicate API
- Hugging Face Inference API
- Or run Ollama on a VM

### Step 13: Update Function URLs in Frontend

After deployment, get your function URLs:

```bash
npx firebase-tools functions:list
```

Update `next.config.js` with the actual URLs:

```javascript
env: {
  NEXT_PUBLIC_API_URL: 'https://us-central1-[PROJECT-ID].cloudfunctions.net',
}
```

Rebuild and redeploy:

```bash
npm run build
npx firebase-tools deploy --only hosting
```

---

## 🔧 Configuration Files

### `.firebaserc`

```json
{
  "projects": {
    "default": "your-project-id"
  }
}
```

### `firebase.json` (already created)

```json
{
  "hosting": {
    "public": "out",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [{"source": "**", "destination": "/index.html"}]
  },
  "functions": {
    "source": "functions",
    "runtime": "nodejs20"
  }
}
```

---

## 📋 Post-Deployment Checklist

- [ ] Firebase project created
- [ ] Cloud SQL instance created and running
- [ ] Database migrations run
- [ ] Seed data loaded
- [ ] Firebase Functions deployed
- [ ] Frontend deployed to Hosting
- [ ] Environment variables set
- [ ] Ollama service deployed
- [ ] API URLs updated in frontend
- [ ] Health check endpoint working
- [ ] Test candidate registration
- [ ] Test assessment submission
- [ ] Admin dashboard accessible

---

## 🐛 Troubleshooting

### Error: "Database connection failed"
- Check Cloud SQL connection string format
- Ensure Cloud SQL instance is running
- Verify firewall rules allow connections
- Check if using Unix socket format for Cloud SQL

### Error: "Function timeout"
- Increase timeout in `functions/src/index.ts`:
  ```typescript
  export const submitAssessment = functions
    .runWith({ timeoutSeconds: 540, memory: '1GB' })
    .https.onRequest(...);
  ```

### Error: "Prisma client not found"
- Run `npx prisma generate` in functions directory
- Ensure Prisma schema is copied to functions/

### Error: "CORS error"
- Ensure CORS is configured in all functions
- Check allowed origins

---

## 💰 Cost Estimate

| Service | Free Tier | Paid |
|---------|-----------|------|
| Firebase Hosting | 10 GB storage | $0.026/GB |
| Firebase Functions | 2M invocations | $0.40/million |
| Cloud SQL (db-f1-micro) | None | ~$7-10/month |
| Cloud Run (Ollama) | 2M requests | $0.40/million + compute |

**Estimated:** $15-30/month for small usage

---

## 🎯 Alternative: Use Vercel Instead

Firebase migration is complex. Consider **Vercel** which is much easier:

```bash
npm install -g vercel
cd demo
vercel
# Done! 🎉
```

See `DEPLOYMENT.md` for Vercel steps.

---

## 📞 Next Steps

1. Start with Step 1 (Firebase project setup)
2. Set up Cloud SQL (Step 3)
3. Create Functions structure (Step 5-7)
4. Migrate API routes one by one
5. Test locally with emulators
6. Deploy and test

Good luck! 🚀

