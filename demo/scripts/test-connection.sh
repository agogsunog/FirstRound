#!/bin/bash
# Test Cloud SQL Database Connection

set -e

echo "🔌 Testing Cloud SQL Database Connection..."
echo ""

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
  echo "❌ DATABASE_URL is not set"
  echo ""
  echo "Set it first:"
  echo "  export DATABASE_URL='postgresql://postgres:[PASSWORD]@localhost:5432/screenflow'"
  exit 1
fi

echo "✅ DATABASE_URL is set"
echo ""

# Check if proxy is running
if ! pgrep -f "cloud-sql-proxy" > /dev/null; then
  echo "⚠️  WARNING: Cloud SQL Proxy doesn't appear to be running"
  echo ""
  echo "Start it in another terminal:"
  echo "  cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db"
  echo ""
  read -p "Continue anyway? (y/n) " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
  fi
fi

echo "🔍 Testing connection..."
echo ""

# Test connection
if npx prisma db execute --stdin <<< "SELECT 1 as test;" 2>&1 | grep -q "test"; then
  echo "✅ Connection successful!"
  echo ""
  echo "You can now run:"
  echo "  ./scripts/setup-cloud-sql.sh"
else
  echo "❌ Connection failed!"
  echo ""
  echo "Common issues:"
  echo "1. Wrong password - Reset it: ./scripts/reset-db-password.sh"
  echo "2. Proxy not running - Start: cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db"
  echo "3. Password needs URL encoding (if it has special characters)"
  echo ""
  echo "To see the actual error:"
  echo "  npx prisma db execute --stdin <<< 'SELECT 1;'"
  exit 1
fi
