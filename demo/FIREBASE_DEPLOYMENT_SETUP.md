# Firebase Deployment Setup - Complete Guide

## 🎯 Overview

This guide will help you:
1. ✅ Create tables in Cloud SQL
2. ✅ Deploy Next.js app to Firebase Hosting

---

## Step 1: Create Tables in Cloud SQL

### Option A: Using Cloud SQL Proxy (Recommended)

1. **Download Cloud SQL Proxy**
   ```bash
   # macOS
   curl -o cloud-sql-proxy https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.darwin.arm64
   chmod +x cloud-sql-proxy
   
   # Or install via Homebrew
   brew install cloud-sql-proxy
   ```

2. **Start Proxy** (in a separate terminal)
   ```bash
   ./cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db
   ```

3. **Set Database URL**
   ```bash
   export DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@localhost:5432/screenflow"
   ```

4. **Create Tables and Seed**
   ```bash
   cd demo
   ./scripts/setup-cloud-sql.sh
   ```

### Option B: Direct Connection (If IP is whitelisted)

```bash
# Get Cloud SQL IP from Google Cloud Console
export DATABASE_URL="postgresql://postgres:[PASSWORD]@[CLOUD-SQL-IP]:5432/screenflow"

cd demo
./scripts/setup-cloud-sql.sh
```

### Option C: Using Firebase Data Connect SQL Migrate

```bash
cd demo
npx firebase-tools dataconnect:sql:migrate
```

**Note**: This may timeout if Cloud SQL isn't accessible. Use Option A for reliability.

---

## Step 2: Configure Firebase Hosting

Since your Next.js app has API routes, we'll use **Cloud Run** for the server.

### 2.1 Update Next.js Config

The app is already configured with `output: 'standalone'` which works with Cloud Run.

### 2.2 Create Cloud Run Configuration

Create `cloudbuild.yaml`:

```yaml
steps:
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/screenflow-app', '.']
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/screenflow-app']
  - name: 'gcr.io/cloud-builders/gcloud'
    args:
      - 'run'
      - 'deploy'
      - 'screenflow-app'
      - '--image'
      - 'gcr.io/$PROJECT_ID/screenflow-app'
      - '--region'
      - 'us-central1'
      - '--platform'
      - 'managed'
      - '--allow-unauthenticated'
```

### 2.3 Update firebase.json for Cloud Run

```json
{
  "hosting": {
    "public": "out",
    "rewrites": [
      {
        "source": "/api/**",
        "run": {
          "serviceId": "screenflow-app",
          "region": "us-central1"
        }
      },
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

---

## Step 3: Deploy to Firebase

### 3.1 Build and Deploy

```bash
cd demo

# Build the app
npm run build

# Deploy Data Connect
npx firebase-tools deploy --only dataconnect

# Deploy Hosting
npx firebase-tools deploy --only hosting

# Or deploy everything
npx firebase-tools deploy
```

---

## Alternative: Static Export + Firebase Functions

If you prefer static hosting with Functions for API routes:

### 1. Update next.config.js

```javascript
const nextConfig = {
  output: 'export', // Changed from 'standalone'
  // ... rest of config
};
```

### 2. Convert API Routes to Firebase Functions

Move API routes to `functions/src/api/` and convert to Express handlers.

### 3. Update firebase.json

```json
{
  "hosting": {
    "public": "out",
    "rewrites": [
      {
        "source": "/api/**",
        "function": "api"
      }
    ]
  },
  "functions": {
    "source": "functions"
  }
}
```

---

## 🚀 Quick Deploy Script

Create `deploy.sh`:

```bash
#!/bin/bash
set -e

echo "🚀 Deploying to Firebase..."

cd demo

# Build
echo "📦 Building..."
npm run build

# Deploy Data Connect
echo "🔌 Deploying Data Connect..."
npx firebase-tools deploy --only dataconnect

# Deploy Hosting
echo "🌐 Deploying Hosting..."
npx firebase-tools deploy --only hosting

echo "✅ Deployment complete!"
```

---

## 📝 Environment Variables

Set these in Firebase Console or `.env.production`:

- `DATABASE_URL` - Cloud SQL connection string
- `OLLAMA_URL` - Ollama service URL (if using external)
- `NODE_ENV=production`

---

## ✅ Verification

After deployment:

1. **Check Hosting URL**
   ```bash
   npx firebase-tools hosting:channel:list
   ```

2. **Test API Routes**
   ```bash
   curl https://[YOUR-PROJECT].web.app/api/health
   ```

3. **Check Data Connect**
   ```bash
   npx firebase-tools dataconnect:execute \
     dataconnect/queries/getAssessments.gql \
     GetAssessments
   ```

---

**Status**: Ready for deployment
**Last Updated**: 2026-01-09
