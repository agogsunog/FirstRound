# 🚀 Quick Deploy to Firebase

## Prerequisites

1. ✅ Firebase account connected (already done)
2. ✅ Cloud SQL instance created (already done)
3. ⚠️  Database connection configured

---

## Option 1: Complete Automated Deploy

```bash
cd demo
./deploy.sh
```

This script will:
1. ✅ Check Firebase authentication
2. ✅ Create tables in Cloud SQL (if DATABASE_URL is set)
3. ✅ Deploy Data Connect
4. ✅ Build Next.js app
5. ✅ Deploy to Cloud Run (optional)
6. ✅ Deploy to Firebase Hosting

---

## Option 2: Manual Step-by-Step

### Step 1: Setup Database

**Using Cloud SQL Proxy:**
```bash
# Terminal 1: Start proxy
cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db

# Terminal 2: Setup database
export DATABASE_URL="postgresql://postgres:[PASSWORD]@localhost:5432/screenflow"
cd demo
./scripts/setup-cloud-sql.sh
```

### Step 2: Deploy Data Connect
```bash
cd demo
npx firebase-tools deploy --only dataconnect
```

### Step 3: Build and Deploy Hosting
```bash
cd demo
npm run build
npx firebase-tools deploy --only hosting
```

---

## Option 3: Deploy Only Hosting (Static)

If you want to deploy just the static frontend first:

```bash
cd demo

# Update next.config.js to use 'export' instead of 'standalone'
# Then build
npm run build

# Deploy
npx firebase-tools deploy --only hosting
```

**Note**: API routes won't work with static export. You'll need to convert them to Firebase Functions or use Cloud Run.

---

## 🔧 Environment Variables

Set these in Firebase Console → Project Settings → Environment Variables:

- `DATABASE_URL` - Cloud SQL connection string
- `OLLAMA_URL` - (Optional) External Ollama service
- `NODE_ENV=production`

Or create a `.env.production` file:
```bash
DATABASE_URL=postgresql://postgres:[PASSWORD]@[HOST]:5432/screenflow
NODE_ENV=production
```

---

## ✅ Verify Deployment

1. **Check Hosting URL**
   ```bash
   npx firebase-tools hosting:channel:list
   ```

2. **Test Health Endpoint**
   ```bash
   curl https://firstround-36ea6.web.app/api/health
   ```

3. **View in Browser**
   - Production: https://firstround-36ea6.web.app
   - Preview: Check Firebase Console for preview URLs

---

## 🐛 Troubleshooting

### Database Connection Issues
- Ensure Cloud SQL instance is running
- Check firewall rules allow your IP
- Verify connection string format

### Build Errors
- Run `npm install` first
- Check Node.js version (should be 20+)
- Clear `.next` folder and rebuild

### Deployment Errors
- Check Firebase CLI is updated: `npm install -g firebase-tools`
- Verify project is linked: `npx firebase-tools use`
- Check billing is enabled for Cloud Run

---

**Ready to deploy?** Run `./deploy.sh` or follow Option 2 for manual steps.
