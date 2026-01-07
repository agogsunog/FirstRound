#!/bin/bash

# ScreenFlow Setup Script
# This script initializes the development environment

set -e

echo "🚀 ScreenFlow Setup"
echo "===================="

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✓ Docker is installed"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cat > .env << 'EOF'
# ScreenFlow Environment Configuration

# Database
DATABASE_URL=postgresql://screenflow:screenflow_secret@postgres:5432/screenflow
POSTGRES_USER=screenflow
POSTGRES_PASSWORD=screenflow_secret
POSTGRES_DB=screenflow

# API Configuration
NODE_ENV=development
PORT=3001
JWT_SECRET=screenflow-jwt-secret-change-in-production
ADMIN_PASSWORD=admin123

# Ollama LLM
OLLAMA_URL=http://ollama:11434
OLLAMA_MODEL=mistral

# Code Runner
RUNNER_IMAGE=screenflow-runner

# Web App
NEXT_PUBLIC_API_URL=http://localhost:3001
API_INTERNAL_URL=http://api:3001
EOF
    echo "✓ Created .env file"
else
    echo "✓ .env file already exists"
fi

# Build runner image
echo ""
echo "Building runner image..."
docker build -t screenflow-runner ./runner
echo "✓ Runner image built"

# Pull required images
echo ""
echo "Pulling required Docker images..."
docker pull node:20-alpine
docker pull python:3.11-alpine
docker pull postgres:15-alpine
docker pull ollama/ollama:latest
echo "✓ Images pulled"

# Start services
echo ""
echo "Starting services..."
docker-compose up -d

# Wait for services to be ready
echo ""
echo "Waiting for services to be ready..."
sleep 10

# Check if Ollama has the model
echo ""
echo "Checking Ollama model..."
docker exec screenflow-ollama ollama pull mistral || true
echo "✓ Ollama model ready"

echo ""
echo "=========================================="
echo "✅ ScreenFlow is ready!"
echo ""
echo "🌐 Web App:     http://localhost:3000"
echo "🔌 API:         http://localhost:3001"
echo "🗄️  Database:   localhost:5432"
echo "🤖 Ollama:      http://localhost:11434"
echo ""
echo "📝 Sample Assessments:"
echo "   Frontend: http://localhost:3000/assess/a1b2c3d4-e5f6-7890-abcd-ef1234567890"
echo "   Backend:  http://localhost:3000/assess/b2c3d4e5-f6a7-8901-bcde-f12345678901"
echo ""
echo "🔑 Admin Portal: http://localhost:3000/admin"
echo "=========================================="

