# Deploy to Cloud Run - Complete Guide

Since your Next.js app has API routes, we'll deploy it to **Cloud Run** (not static hosting).

## 🚀 Quick Deploy

### Step 1: Build the App
```bash
cd demo
npm run build
```

### Step 2: Deploy to Cloud Run

**Option A: Using gcloud CLI**
```bash
# Build and deploy
gcloud builds submit --config cloudbuild.yaml

# Or manually:
gcloud run deploy screenflow-app \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --port 3000 \
  --memory 2Gi \
  --cpu 2 \
  --set-env-vars DATABASE_URL="[YOUR-CONNECTION-STRING]"
```

**Option B: Using Docker**
```bash
# Build image
docker build -t gcr.io/firstround-36ea6/screenflow-app .

# Push to Container Registry
docker push gcr.io/firstround-36ea6/screenflow-app

# Deploy
gcloud run deploy screenflow-app \
  --image gcr.io/firstround-36ea6/screenflow-app \
  --region us-central1 \
  --allow-unauthenticated
```

### Step 3: Configure Firebase Hosting to Proxy

After Cloud Run deployment, update `firebase.json`:

```json
{
  "hosting": {
    "rewrites": [
      {
        "source": "**",
        "run": {
          "serviceId": "screenflow-app",
          "region": "us-central1"
        }
      }
    ]
  }
}
```

Then deploy hosting:
```bash
npx firebase-tools deploy --only hosting
```

---

## 🔧 Environment Variables

Set in Cloud Run Console or via CLI:

```bash
gcloud run services update screenflow-app \
  --region us-central1 \
  --set-env-vars DATABASE_URL="[CONNECTION-STRING]",NODE_ENV=production
```

---

## ✅ Verify Deployment

1. **Check Cloud Run URL**
   ```bash
   gcloud run services describe screenflow-app --region us-central1 --format="value(status.url)"
   ```

2. **Test the app**
   ```bash
   curl https://[YOUR-CLOUD-RUN-URL]/api/health
   ```

3. **Check Firebase Hosting**
   ```bash
   npx firebase-tools hosting:channel:list
   ```

---

## 📝 Notes

- Cloud Run automatically scales based on traffic
- First request may be slow (cold start)
- API routes work normally
- Database connection via Cloud SQL Proxy or direct connection

---

**Status**: Ready to deploy to Cloud Run
