#!/bin/bash
# Complete Firebase Deployment Script

set -e

echo "🚀 Starting Firebase Deployment..."
echo ""

cd "$(dirname "$0")"

# Check Firebase login
echo "🔐 Checking Firebase authentication..."
if ! npx firebase-tools login:list &>/dev/null; then
  echo "❌ Not logged in to Firebase. Please run: npx firebase-tools login"
  exit 1
fi
echo "✅ Firebase authenticated"
echo ""

# Step 1: Create tables in Cloud SQL (if not done)
echo "📊 Step 1: Setting up database..."
if [ -z "$DATABASE_URL" ]; then
  echo "⚠️  DATABASE_URL not set. Skipping database setup."
  echo "   To set up database, run:"
  echo "   export DATABASE_URL='postgresql://postgres:[PASSWORD]@[HOST]:5432/screenflow'"
  echo "   ./scripts/setup-cloud-sql.sh"
  echo ""
else
  echo "   Creating tables and seeding..."
  ./scripts/setup-cloud-sql.sh || echo "⚠️  Database setup failed or already done"
  echo ""
fi

# Step 2: Deploy Data Connect
echo "🔌 Step 2: Deploying Data Connect..."
npx firebase-tools deploy --only dataconnect
echo ""

# Step 3: Build Next.js app
echo "📦 Step 3: Building Next.js application..."
npm run build
echo ""

# Step 4: Deploy to Cloud Run (if Dockerfile exists)
if [ -f "Dockerfile" ]; then
  echo "🐳 Step 4: Deploying to Cloud Run..."
  echo "   This will build and deploy the Docker image..."
  echo "   Make sure you have gcloud CLI installed and configured"
  echo ""
  
  read -p "Deploy to Cloud Run? (y/n) " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    gcloud builds submit --config cloudbuild.yaml
    echo "✅ Cloud Run deployment complete"
  else
    echo "⏭️  Skipping Cloud Run deployment"
  fi
  echo ""
fi

# Step 5: Deploy Firebase Hosting
echo "🌐 Step 5: Deploying Firebase Hosting..."
npx firebase-tools deploy --only hosting
echo ""

echo "✅ Deployment complete!"
echo ""
echo "🌐 Your app should be available at:"
npx firebase-tools hosting:channel:list 2>/dev/null | grep -E "https://" | head -1 || echo "   https://firstround-36ea6.web.app"
echo ""
echo "📊 Firebase Console:"
echo "   https://console.firebase.google.com/project/firstround-36ea6"
