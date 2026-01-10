#!/bin/bash
# Install Cloud SQL Proxy

set -e

echo "🔧 Installing Cloud SQL Proxy..."

# Detect architecture
ARCH=$(uname -m)
OS=$(uname -s)

if [ "$OS" != "Darwin" ]; then
  echo "❌ This script is for macOS. For other OS, see: https://cloud.google.com/sql/docs/postgres/connect-instance-cloud-sql-proxy"
  exit 1
fi

# Check if already installed
if command -v cloud-sql-proxy &> /dev/null; then
  echo "✅ Cloud SQL Proxy is already installed"
  cloud-sql-proxy --version
  exit 0
fi

# Try Homebrew first
if command -v brew &> /dev/null; then
  echo "📦 Installing via Homebrew..."
  brew install cloud-sql-proxy
  if [ $? -eq 0 ]; then
    echo "✅ Installed successfully via Homebrew"
    cloud-sql-proxy --version
    exit 0
  fi
fi

# Manual download
echo "📥 Downloading Cloud SQL Proxy manually..."

if [ "$ARCH" = "arm64" ]; then
  URL="https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.darwin.arm64"
  echo "   Detected: Apple Silicon (arm64)"
else
  URL="https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.darwin.amd64"
  echo "   Detected: Intel (amd64)"
fi

# Download
curl -o /tmp/cloud-sql-proxy "$URL"

# Make executable
chmod +x /tmp/cloud-sql-proxy

# Move to /usr/local/bin (requires sudo)
echo "🔐 Moving to /usr/local/bin (requires password)..."
sudo mv /tmp/cloud-sql-proxy /usr/local/bin/cloud-sql-proxy

# Verify
if command -v cloud-sql-proxy &> /dev/null; then
  echo "✅ Cloud SQL Proxy installed successfully!"
  cloud-sql-proxy --version
else
  echo "❌ Installation failed. Please install manually."
  exit 1
fi

echo ""
echo "🚀 Usage:"
echo "   cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db"
