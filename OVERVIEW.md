# ScreenFlow - Technical Assessment Platform

**Automated First-Round Technical Screening for Developers**

---

## What It Does

ScreenFlow automates technical interviews by providing timed assessments with intelligent evaluation. Candidates complete MCQs, short answers, and coding tasks while the system grades responses using AI and detects cheating attempts.

---

## Key Capabilities

| Feature | Description |
|---------|-------------|
| **4 Role Assessments** | SDE-2/3 Frontend, SDE-2/3 Backend |
| **3 Question Types** | MCQ, Short Answer, Coding (Monaco Editor) |
| **AI Evaluation** | Ollama (Mistral LLM) for intelligent grading |
| **Anti-Cheating** | Detects AI-generated answers, applies penalties |
| **Input Validation** | Email format, 10-digit phone enforcement |
| **Admin Dashboard** | View reports, filter results, export JSON |

---

## System Architecture

```
┌────────────────────────────────────────────────┐
│              Docker Compose Stack              │
├────────────────────────────────────────────────┤
│                                                │
│   Next.js App ──► PostgreSQL ◄── Ollama LLM   │
│      :3000           :5432         :11434      │
│                                                │
│   ┌──────────────────────────────────────┐    │
│   │         Evaluation Pipeline          │    │
│   │  • MCQ: Exact match scoring          │    │
│   │  • Short Answer: AI rubric grading   │    │
│   │  • Coding: AI code review            │    │
│   │  • Anti-cheat: Pattern detection     │    │
│   └──────────────────────────────────────┘    │
└────────────────────────────────────────────────┘
```

---

## Evaluation Methods

### MCQ (50 points)
- Deterministic scoring
- Questions & options randomized

### Short Answer (40-50 points)
- AI evaluates: Accuracy (40%), Completeness (30%), Clarity (20%), Examples (10%)
- Keyword fallback when AI unavailable

### Coding (30 points)
- AI reviews: Correctness (40%), Quality (25%), Best Practices (20%), Efficiency (15%)
- Monaco editor with syntax highlighting

---

## Anti-Cheating System

| Detection | Method |
|-----------|--------|
| AI Phrases | 90+ patterns ("delve into", "it's worth noting") |
| Writing Style | Repetitive structure, overly formal |
| Code Patterns | Excessive comments, perfect structure |

**Penalties:** 15-50% score reduction based on confidence

---

## Scoring

| Score | Grade | Result |
|-------|-------|--------|
| 90%+ | A+ | Pass |
| 60-89% | A/B | Pass |
| <60% | C/D | Fail |

---

## Tech Stack

- **Frontend:** Next.js 14, React, Tailwind CSS, Monaco Editor
- **Backend:** Next.js API Routes, Prisma ORM
- **Database:** PostgreSQL
- **AI:** Ollama with Mistral 7B
- **Deployment:** Docker Compose

---

## Quick Demo

```bash
cd demo
docker-compose up -d
open http://localhost:3000
```

**Admin Dashboard:** http://localhost:3000/admin

---

## Contact

Built for Reliance Retail Swadesh technical hiring.

*Demo video available upon request.*

