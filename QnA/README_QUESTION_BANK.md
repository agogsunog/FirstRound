# ScreenFlow Question Bank - Documentation

## Overview

This question bank is designed to seed and train the Ollama (Mistral) model for the ScreenFlow technical assessment platform. The questions are specifically crafted to be **anti-gaming** and test **practical, real-world skills** rather than theoretical knowledge.

---

## File Structure

```
screenflow_question_bank.json      # Main question bank (28 questions)
screenflow_evaluation_config.json  # Evaluation prompts + 8 additional scenarios + configs
```

---

## Question Distribution

| Role | Level | MCQ | Short Answer | Coding | Total |
|------|-------|-----|--------------|--------|-------|
| Frontend | SDE-2 | 2 | 5 | 1 | 8 |
| Frontend | SDE-3 | 1 | 4 | 1 | 6 |
| Backend | SDE-2 | 2 | 5 | 1 | 8 |
| Backend | SDE-3 | 2 | 4 | 1 | 7 |
| **Total** | | **7** | **18** | **4** | **29** |

Plus 8 additional scenario questions in the evaluation config.

---

## Anti-Gaming Design Principles

### 1. Scenario-Based Questions
Instead of asking "What is React.memo?", we ask:
> "Your React component re-renders 47 times when typing into a search input. Which combination of techniques would MOST effectively fix this?"

### 2. Constraint-Driven Problems
Every question includes realistic constraints:
- Time pressure ("2 seconds response time required")
- Scale requirements ("500,000 products")
- Budget limitations ("single database instance")

### 3. "What NOT to do" Questions
Asking what to avoid reveals practical experience:
> "Describe your architecture decisions... What would you specifically NOT do?"

### 4. Trade-off Analysis Required
Questions don't have single correct answers:
> "Explain your choice between local state, Context, Redux, or another solution."

### 5. Red Flag Detection
Each question includes patterns that indicate AI-generated responses:
- Overly generic responses
- Perfect structure without practical depth
- Textbook answers that miss real-world nuances

---

## Question Categories by Topic

### Frontend (React-focused)

| Topic | SDE-2 | SDE-3 |
|-------|-------|-------|
| Performance Optimization | 3 | 2 |
| State Management | 2 | 1 |
| Micro Frontends | 1 | 2 |
| Debugging/Troubleshooting | 1 | 2 |
| Architecture | 1 | 2 |

### Backend (Java/Spring Boot)

| Topic | SDE-2 | SDE-3 |
|-------|-------|-------|
| Kafka/Event-Driven | 3 | 2 |
| Redis/Caching | 2 | 1 |
| Database Optimization | 2 | 1 |
| System Design | 1 | 3 |
| Kubernetes/DevOps | 0 | 2 |
| Distributed Systems | 1 | 2 |

---

## Evaluation Rubric Structure

Each short-answer question includes:

```json
{
  "evaluation_rubric": {
    "accuracy": {
      "weight": 40,
      "criteria": ["List of specific things to check"]
    },
    "completeness": {
      "weight": 30,
      "criteria": ["Coverage requirements"]
    },
    "clarity": {
      "weight": 20,
      "criteria": ["Communication quality"]
    },
    "examples": {
      "weight": 10,
      "criteria": ["Practical examples provided"]
    }
  }
}
```

---

## AI Detection Patterns

The system checks for these indicators of AI-generated responses:

### Phrase Patterns (90+ detected)
- "It's worth noting"
- "Delve into"
- "Furthermore"
- "In conclusion"
- "Comprehensive approach"

### Structural Patterns
- Perfect bullet point formatting
- Exactly balanced pros/cons lists
- Overly complete coverage without prioritization

### Code Patterns
- Excessive comments explaining obvious code
- Perfect variable naming but logical errors
- Copy-paste indicators (unused imports, wrong language idioms)

---

## Scoring System

| Score Range | Grade | Result |
|-------------|-------|--------|
| 90-100% | A+ | PASS |
| 80-89% | A | PASS |
| 70-79% | B+ | PASS |
| 60-69% | B | PASS |
| 50-59% | C+ | FAIL |
| <50% | C/D | FAIL |

### AI Penalty
- If AI detection confidence > 70%: 15% score reduction
- If AI detection confidence > 85%: 30% score reduction
- If AI detection confidence > 95%: 50% score reduction

---

## How to Use for Model Training

### 1. Question Generation Training
Train the model to generate question variations:
```
Input: Base question + constraints
Output: 3-5 variations with modified numbers/scenarios
```

### 2. Response Evaluation Training
Train the model using the evaluation templates:
```
Input: Question + Candidate Response + Rubric
Output: Structured evaluation with scores
```

### 3. Follow-up Probe Training
Train the model to generate verification questions:
```
Input: Original question + Candidate response
Output: Follow-up question to verify understanding
```

---

## Sample Assessment Configuration

For a 60-minute assessment:

```json
{
  "sections": [
    {
      "type": "mcq",
      "count": 10,
      "time_minutes": 15,
      "points": 50
    },
    {
      "type": "short_answer",
      "count": 4,
      "time_minutes": 30,
      "points": 45
    },
    {
      "type": "coding",
      "count": 1,
      "time_minutes": 15,
      "points": 20
    }
  ],
  "total_points": 115,
  "pass_threshold": 69
}
```

---

## Recommended Next Steps

1. **Import to PostgreSQL**: Convert JSON to seed database tables
2. **Train Evaluation Model**: Use evaluation prompts with Ollama/Mistral
3. **Test Anti-Gaming**: Run sample AI-generated answers through detection
4. **Calibrate Difficulty**: Pilot with known-skill candidates
5. **Add More Questions**: Target 50+ per role for variety

---

## Key Technologies Tested

### Frontend (SDE-2/3)
- React.js, Redux, State Management
- Performance (virtualization, memoization, code splitting)
- Micro Frontends (Module Federation)
- Testing, Debugging, DevTools

### Backend (SDE-2)
- Java, Spring Boot
- PostgreSQL, MongoDB
- Apache Kafka (producer/consumer)
- Redis (caching, rate limiting)

### Backend (SDE-3)
- All SDE-2 + 
- System Design (HLD/LLD)
- Docker, Kubernetes
- Distributed Systems patterns
- Saga, Circuit Breaker, CQRS

---

*Built for Reliance Retail Swadesh Technical Hiring*
