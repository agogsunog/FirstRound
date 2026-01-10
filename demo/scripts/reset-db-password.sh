#!/bin/bash
# Reset Cloud SQL Database Password

set -e

echo "🔑 Cloud SQL Password Reset Helper"
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
  echo "❌ gcloud CLI is not installed"
  echo ""
  echo "Install it: https://cloud.google.com/sdk/docs/install"
  exit 1
fi

echo "This script will help you reset the Cloud SQL database password."
echo ""
read -p "Enter your NEW password for the 'postgres' user: " -s NEW_PASSWORD
echo ""
read -p "Confirm password: " -s CONFIRM_PASSWORD
echo ""

if [ "$NEW_PASSWORD" != "$CONFIRM_PASSWORD" ]; then
  echo "❌ Passwords don't match!"
  exit 1
fi

if [ -z "$NEW_PASSWORD" ]; then
  echo "❌ Password cannot be empty!"
  exit 1
fi

echo ""
echo "🔄 Resetting password..."
echo ""

# Reset password
gcloud sql users set-password postgres \
  --instance=screenflow-db \
  --password="$NEW_PASSWORD" \
  --project=firstround-36ea6

if [ $? -eq 0 ]; then
  echo "✅ Password reset successfully!"
  echo ""
  echo "📝 Use this connection string:"
  echo ""
  
  # URL encode the password
  ENCODED_PASSWORD=$(python3 -c "import urllib.parse; print(urllib.parse.quote('$NEW_PASSWORD', safe=''))" 2>/dev/null || echo "$NEW_PASSWORD")
  
  echo "export DATABASE_URL=\"postgresql://postgres:${ENCODED_PASSWORD}@localhost:5432/screenflow\""
  echo ""
  echo "🚀 Next steps:"
  echo "1. Make sure Cloud SQL Proxy is running:"
  echo "   cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db"
  echo ""
  echo "2. In another terminal, set DATABASE_URL and run setup:"
  echo "   export DATABASE_URL=\"postgresql://postgres:${ENCODED_PASSWORD}@localhost:5432/screenflow\""
  echo "   ./scripts/setup-cloud-sql.sh"
else
  echo "❌ Failed to reset password"
  echo ""
  echo "Try manually:"
  echo "1. Go to: https://console.cloud.google.com/sql/instances/screenflow-db/users?project=firstround-36ea6"
  echo "2. Click on 'postgres' user"
  echo "3. Click 'Reset password'"
  exit 1
fi
