# ScreenFlow

**Production-ready, self-hosted technical screening platform for Frontend and Backend developers.**

ScreenFlow automates first-round technical assessments with AI-powered evaluation, anti-cheating detection, and comprehensive reporting. Built for Reliance Retail Swadesh hiring.

---

## ✨ Key Features

### 🎯 Assessment System
- **4 Role Types**: SDE-2/3 Frontend, SDE-2/3 Backend
- **3 Question Types**: MCQ, Short Answer, Coding (Monaco Editor)
- **Timed Assessments**: Configurable time limits with auto-submit
- **Question Randomization**: Shuffled questions and MCQ options
- **Auto-Save**: Progress saved every 30 seconds

### 🤖 AI-Powered Evaluation
- **Intelligent Grading**: Ollama (Mistral) for context-aware scoring
- **Short Answer Analysis**: Evaluates accuracy, completeness, clarity
- **Code Review**: Checks correctness, quality, best practices, efficiency
- **Graceful Fallback**: Keyword-based scoring when AI unavailable

### 🛡️ Anti-Cheating System
- **AI Content Detection**: Identifies ChatGPT/AI-generated answers
- **90+ AI Phrase Detection**: Catches typical AI writing patterns
- **Code Pattern Analysis**: Detects AI-generated code structures
- **Automatic Penalties**: 15-50% score reduction for AI content

### ✅ Input Validation
- **Email Validation**: RFC-compliant format checking
- **Phone Validation**: Exactly 10 digits required
- **Server-side Validation**: All inputs verified on backend

### 📊 Reporting & Admin
- **Admin Dashboard**: View all candidate reports at `/admin`
- **Detailed Breakdown**: Per-question scores and feedback
- **JSON Export**: Download reports for integration
- **Audit Logging**: Track all candidate actions

### 🐳 Production Ready
- **Docker Compose**: One-command deployment
- **PostgreSQL**: Persistent data storage with Prisma ORM
- **Health Checks**: API endpoint for monitoring
- **Scalable Architecture**: Ready for production load

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Docker Compose                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────────┐ │
│  │   Next.js   │───▶│  PostgreSQL │    │     Ollama      │ │
│  │   App:3000  │    │   DB:5432   │    │   LLM:11434     │ │
│  └─────────────┘    └─────────────┘    └─────────────────┘ │
│         │                 │                    │            │
│         └────────────────┴────────────────────┘            │
│                    Prisma ORM                               │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              AI Detection Module                     │   │
│  │   • Content Analysis  • Pattern Matching            │   │
│  │   • Phrase Detection  • Penalty Calculation         │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Option 1: Docker (Recommended for Production)

```bash
cd demo

# Start all services
docker-compose up -d

# Wait for initialization (first run downloads ~4GB Mistral model)
docker-compose logs -f app

# Access application
open http://localhost:3000
```

**Services:**
| Service | URL | Description |
|---------|-----|-------------|
| App | http://localhost:3000 | Candidate assessment |
| Admin | http://localhost:3000/admin | View reports |
| Database | localhost:5432 | PostgreSQL |
| Ollama | http://localhost:11434 | AI evaluation |

### Option 2: Local Development

```bash
cd demo

# Install dependencies
npm install

# Start PostgreSQL
docker run -d --name screenflow-db \
  -e POSTGRES_USER=screenflow \
  -e POSTGRES_PASSWORD=screenflow_secret \
  -e POSTGRES_DB=screenflow \
  -p 5432:5432 postgres:15-alpine

# Create environment file
echo 'DATABASE_URL="postgresql://screenflow:screenflow_secret@localhost:5432/screenflow"' > .env

# Setup database
npx prisma db push
npm run db:seed

# Start development server
npm run dev

# Open http://localhost:3000
```

### Option 3: Enable AI Evaluation

```bash
# Install Ollama (macOS)
brew install ollama

# Start Ollama server
ollama serve

# Pull Mistral model (in another terminal)
ollama pull mistral
```

---

## 📖 How It Works

### Candidate Flow

```
1. Register    →  Enter name, email (validated), phone (10 digits), select role
2. Assessment  →  Answer MCQs, short answers, coding tasks (timed)
3. Submit      →  AI evaluation + Anti-cheating detection
4. Results     →  View detailed score breakdown with feedback
```

### Admin Flow

```
1. Dashboard   →  View all candidate reports at /admin
2. Filter      →  By pass/fail status, role type
3. Details     →  Click to see per-question breakdown
4. Export      →  Download JSON report
```

---

## 🛡️ Anti-Cheating: AI Detection

### How It Works

The system analyzes submitted answers for AI-generated content patterns:

**For Short Answers:**
- 90+ AI-typical phrases ("delve into", "it's worth noting", "in conclusion")
- Writing patterns ("Let's explore", "Here's a comprehensive")
- Unnaturally structured formatting
- Repetitive sentence structures
- Overly formal language

**For Code:**
- Unusually high comment ratio
- AI-typical comment styles ("// Step 1:", "// Initialize")
- Too perfect structure for timed test
- Comprehensive error handling (unusual for quick coding)

### Penalty System

| AI Confidence | Score Penalty |
|--------------|---------------|
| 70%+ | **50% reduction** |
| 50-70% | **30% reduction** |
| 30-50% | **15% reduction** |
| <30% | No penalty |

### Example Feedback

```
⚠️ AI-generated content detected (65% confidence). 
Score reduced from 20.0 to 14.0.
Reasons: Contains 5 AI-typical phrases, Repetitive sentence structure
```

---

## 📊 Scoring System

| Component | Points | Method |
|-----------|--------|--------|
| MCQ | 50 pts | Exact match (deterministic) |
| Short Answer | 40-50 pts | AI rubric scoring |
| Coding | 30 pts | AI code review |

**Pass Threshold:** 60% overall

**Grades:**
| Score | Grade |
|-------|-------|
| 90%+ | A+ |
| 80-89% | A |
| 70-79% | B+ |
| 60-69% | B |
| 50-59% | C+ |
| 40-49% | C |
| <40% | D |

---

## 🔧 API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/assessments` | List available assessments |
| GET | `/api/assessments/:id` | Get assessment with questions |
| POST | `/api/candidates/register` | Register (with validation) |
| GET | `/api/candidates/:token` | Get session status |
| POST | `/api/responses/save` | Auto-save responses |
| POST | `/api/submit` | Submit and evaluate |
| GET | `/api/health` | Health check |

### Admin Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/reports` | List all reports |
| GET | `/api/admin/reports/:id` | Get detailed report |
| POST | `/api/admin/reports/:id` | Export report as JSON |

---

## 🗂️ Project Structure

```
FirstRound/
├── demo/                          # Production application
│   ├── prisma/
│   │   ├── schema.prisma          # Database schema
│   │   └── seed.ts                # Seed data (4 assessments)
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/               # API routes
│   │   │   ├── admin/             # Admin dashboard
│   │   │   ├── page.tsx           # Main assessment app
│   │   │   └── globals.css        # Styles
│   │   └── lib/
│   │       ├── prisma.ts          # Database client
│   │       ├── ai-evaluator.ts    # AI grading logic
│   │       └── ai-detector.ts     # Anti-cheating detection
│   ├── docker-compose.yml         # Multi-service deployment
│   ├── Dockerfile                 # Production build
│   └── package.json
└── README.md
```

---

## 🧪 Assessment Content

### Frontend Roles

| Role | Experience | Time | Key Topics |
|------|------------|------|------------|
| SDE-2 FE | 5-10 years | 45 min | React, Redux, ES6+, CSS Grid, Micro Frontend |
| SDE-3 FE | 7+ years | 60 min | Concurrent Mode, Module Federation, Testing, Architecture |

**Coding Task (FE):** Implement `useDebounce` custom hook

### Backend Roles

| Role | Experience | Time | Key Topics |
|------|------------|------|------------|
| SDE-2 BE | 3-6 years | 45 min | Kafka, Redis, MongoDB, Design Patterns, Microservices |
| SDE-3 BE | 7+ years | 60 min | System Design, Kubernetes, CQRS/Saga, Distributed Systems |

**Coding Tasks (BE):**
- SDE-2: Token Bucket Rate Limiter
- SDE-3: Retry with Exponential Backoff & Jitter

---

## 🔒 Validation Rules

### Email
- Format: `user@domain.tld`
- Regex: `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`
- Auto-converted to lowercase

### Phone Number
- **Exactly 10 digits** required
- Auto-strips country code (+91)
- Auto-removes spaces and dashes

### Name
- Minimum 2 characters

---

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Reset database (WARNING: deletes all data)
docker-compose down -v
docker-compose up -d

# Access database
docker exec -it screenflow-db psql -U screenflow

# Check Ollama models
curl http://localhost:11434/api/tags
```

---

## 🛠️ Development

### Database Commands

```bash
# Push schema changes
npx prisma db push

# Seed database
npm run db:seed

# Open Prisma Studio
npm run db:studio

# Generate Prisma client
npx prisma generate
```

### Build Commands

```bash
# Development
npm run dev

# Production build
npm run build

# Start production
npm start
```

---

## ✅ Production Checklist

- [ ] Change default database password
- [ ] Enable HTTPS (reverse proxy)
- [ ] Configure rate limiting
- [ ] Enable database backups
- [ ] Set up monitoring
- [ ] Configure log aggregation

---

## 🐛 Troubleshooting

### Database Connection Failed
```bash
docker-compose ps
docker-compose logs postgres
```

### AI Evaluation Not Working
```bash
curl http://localhost:11434/api/tags
ollama pull mistral
```

### Assessment Not Found
```bash
# Ensure database is seeded
npm run db:seed
```

---

## 📋 Feature Summary

| Feature | Status |
|---------|--------|
| MCQ Questions | ✅ |
| Short Answer Questions | ✅ |
| Coding Questions (Monaco) | ✅ |
| AI Evaluation (Ollama) | ✅ |
| Fallback Evaluation | ✅ |
| Question Randomization | ✅ |
| MCQ Option Shuffling | ✅ |
| AI Content Detection | ✅ |
| Score Penalties | ✅ |
| Email Validation | ✅ |
| Phone Validation (10 digits) | ✅ |
| Auto-Save Progress | ✅ |
| Timed Assessments | ✅ |
| Admin Dashboard | ✅ |
| Report Export (JSON) | ✅ |
| PostgreSQL Persistence | ✅ |
| Docker Deployment | ✅ |
| Health Check API | ✅ |
| Audit Logging | ✅ |

---

## 📄 License

MIT License - See LICENSE file for details.

---

## 🙏 Acknowledgments

- [Ollama](https://ollama.ai/) - Local LLM runtime
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) - Code editor
- [Next.js](https://nextjs.org/) - React framework
- [Prisma](https://prisma.io/) - Database ORM
- [Tailwind CSS](https://tailwindcss.com/) - Styling
