#!/bin/bash
# Setup Cloud SQL Database - Create tables and seed data

set -e

echo "🔧 Setting up Cloud SQL database..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
  echo "❌ Error: DATABASE_URL environment variable is not set"
  echo ""
  echo "Please set it to your Cloud SQL connection string:"
  echo "  export DATABASE_URL='postgresql://postgres:[PASSWORD]@[HOST]:5432/screenflow'"
  echo ""
  echo "Or use Cloud SQL Proxy:"
  echo "  ./cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db"
  echo "  export DATABASE_URL='postgresql://postgres:[PASSWORD]@localhost:5432/screenflow'"
  exit 1
fi

echo "✅ DATABASE_URL is set"
echo ""

# Push schema
echo "📊 Creating tables..."
npx prisma db push --skip-generate

if [ $? -eq 0 ]; then
  echo "✅ Tables created successfully"
else
  echo "❌ Failed to create tables"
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
