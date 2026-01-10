#!/bin/bash
# Setup Database - Direct Connection (No Proxy Needed)

set -e

echo "🔧 Setting up Cloud SQL database (Direct Connection)..."
echo ""

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
  echo "❌ Error: DATABASE_URL environment variable is not set"
  echo ""
  echo "To get your Cloud SQL connection details:"
  echo "1. Go to: https://console.cloud.google.com/sql/instances/screenflow-db?project=firstround-36ea6"
  echo "2. Copy the 'Public IP address'"
  echo "3. Get your database password"
  echo ""
  echo "Then run:"
  echo "  export DATABASE_URL='postgresql://postgres:[PASSWORD]@[PUBLIC-IP]:5432/screenflow'"
  echo "  ./scripts/setup-database-direct.sh"
  echo ""
  exit 1
fi

echo "✅ DATABASE_URL is set"
echo ""

# Test connection
echo "🔌 Testing database connection..."
if npx prisma db execute --stdin <<< "SELECT 1;" &>/dev/null; then
  echo "✅ Connection successful"
else
  echo "⚠️  Connection test skipped (continuing anyway)"
fi
echo ""

# Push schema
echo "📊 Creating tables..."
npx prisma db push --skip-generate

if [ $? -eq 0 ]; then
  echo "✅ Tables created successfully"
else
  echo "❌ Failed to create tables"
  echo ""
  echo "Troubleshooting:"
  echo "1. Check if Cloud SQL IP is whitelisted in Authorized networks"
  echo "2. Verify DATABASE_URL format is correct"
  echo "3. Check if database password is correct"
  exit 1
fi

echo ""

# Seed database
echo "🌱 Seeding database with QnA questions..."
npm run db:seed:qna

if [ $? -eq 0 ]; then
  echo "✅ Database seeded successfully"
else
  echo "❌ Failed to seed database"
  exit 1
fi

echo ""
echo "🎉 Database setup complete!"
