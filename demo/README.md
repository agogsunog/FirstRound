# ScreenFlow Demo - Production-Ready Assessment Platform

A complete, production-ready technical screening platform with **AI-powered evaluation**, **anti-cheating detection**, and **persistent data storage**.

---

## 🚀 Quick Start

### Option 1: Docker (Production)

```bash
# Start all services
docker-compose up -d

# Access application
open http://localhost:3000
```

### Option 2: Local Development

```bash
# Install dependencies
npm install

# Start PostgreSQL
docker run -d --name screenflow-db \
  -e POSTGRES_USER=screenflow \
  -e POSTGRES_PASSWORD=screenflow_secret \
  -e POSTGRES_DB=screenflow \
  -p 5432:5432 postgres:15-alpine

# Setup environment
echo 'DATABASE_URL="postgresql://screenflow:screenflow_secret@localhost:5432/screenflow"' > .env

# Setup database
npx prisma db push
npm run db:seed

# Start app
npm run dev
```

### Option 3: Enable AI Evaluation

```bash
# Install and start Ollama
brew install ollama
ollama serve
ollama pull mistral
```

---

## ✨ Features

### Assessment System
- ✅ 4 Role Types (SDE-2/3 Frontend & Backend)
- ✅ MCQ, Short Answer, Coding questions
- ✅ Monaco code editor with syntax highlighting
- ✅ Timed assessments with countdown
- ✅ Auto-save every 30 seconds
- ✅ Question & option randomization

### AI Evaluation
- ✅ Ollama (Mistral) for intelligent grading
- ✅ Short answer rubric evaluation
- ✅ Code review for quality & correctness
- ✅ Fallback to keyword-based scoring

### Anti-Cheating
- ✅ AI content detection (90+ phrase patterns)
- ✅ AI code pattern detection
- ✅ Automatic score penalties (15-50%)
- ✅ Detailed detection feedback

### Validation
- ✅ Email format validation
- ✅ Phone: exactly 10 digits
- ✅ Server-side validation

### Admin & Reporting
- ✅ Admin dashboard at `/admin`
- ✅ Filter by pass/fail, role
- ✅ Detailed score breakdown
- ✅ JSON export

---

## 📊 Scoring

| Component | Points | Method |
|-----------|--------|--------|
| MCQ | 50 | Exact match |
| Short Answer | 40-50 | AI rubric |
| Coding | 30 | AI review |

**Pass:** 60% | **Grades:** A+ (90%) → D (<40%)

### AI Detection Penalties

| Confidence | Penalty |
|------------|---------|
| 70%+ | 50% |
| 50-70% | 30% |
| 30-50% | 15% |

---

## 🔌 API

| Endpoint | Description |
|----------|-------------|
| `GET /api/assessments` | List assessments |
| `POST /api/candidates/register` | Register (validated) |
| `POST /api/responses/save` | Auto-save |
| `POST /api/submit` | Submit & evaluate |
| `GET /api/admin/reports` | All reports |
| `GET /api/health` | Health check |

---

## 🗂️ Structure

```
demo/
├── prisma/schema.prisma    # Database schema
├── src/
│   ├── app/api/            # API routes
│   ├── app/admin/          # Admin dashboard
│   ├── lib/ai-evaluator.ts # AI grading
│   └── lib/ai-detector.ts  # Anti-cheating
├── docker-compose.yml
└── Dockerfile
```

---

## 🐳 Docker

```bash
docker-compose up -d      # Start
docker-compose logs -f    # Logs
docker-compose down -v    # Reset
```

---

## 📄 License

MIT
