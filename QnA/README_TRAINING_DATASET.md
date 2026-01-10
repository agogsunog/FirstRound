# ScreenFlow Training Dataset v2.0 - Complete Documentation

## Overview

This dataset is designed to train an Ollama/Mistral model for evaluating technical interview responses. The key design principle is **testing reasoning and judgment, not memorization**.

---

## File Structure

```
📁 ScreenFlow Training Dataset
├── screenflow_question_bank.json          # Original 29 questions (MCQ, Short Answer, Coding)
├── screenflow_evaluation_config.json      # Evaluation prompts + 8 scenarios + randomization rules
├── screenflow_training_data_v2.json       # 10 deep training examples with good/bad answers
├── screenflow_logic_questions_v2.json     # 10 additional logic-focused questions
└── README_TRAINING_DATASET.md             # This file
```

---

## What Makes These Questions Anti-AI

### 1. **No Single Correct Answer**
```
❌ Traditional: "What is React.memo?"
✅ Our approach: "You have ONE DAY to improve Lighthouse from 45 to 70. 
                  What do you tackle first and what do you SKIP?"
```

### 2. **Requires Personal Experience**
```
❌ Traditional: "Explain the saga pattern"
✅ Our approach: "Describe a production incident you caused. What broke, 
                  how did you respond, and what systemic changes resulted?"
```

### 3. **Forces Trade-off Analysis**
```
❌ Traditional: "What are the pros and cons of Redux?"
✅ Our approach: "Your team debates event sourcing. What questions do you 
                  ask BEFORE agreeing, and when is it NOT worth the complexity?"
```

### 4. **Contradictory Requirements**
```
❌ Traditional: "How do you optimize images?"
✅ Our approach: "Designer wants 2000px images. Performance lead wants <100KB. 
                  How do you satisfy BOTH?"
```

### 5. **Incomplete Information**
```
❌ Traditional: "How do you debug performance issues?"
✅ Our approach: "User reports 'checkout button doesn't work.' That's all the info.
                  What are your first 5 questions?"
```

---

## Question Types

| Type | Count | Purpose | AI Gaming Resistance |
|------|-------|---------|---------------------|
| Scenario Reasoning | 8 | Test decision-making in context | High - requires judgment calls |
| Failure Stories | 4 | Test accountability and learning | Very High - requires real experience |
| Trade-off Analysis | 6 | Test depth of understanding | High - no single right answer |
| Estimation/Logic | 5 | Test quantitative reasoning | High - requires calculations |
| Debugging | 5 | Test systematic thinking | Medium-High - requires tool knowledge |
| Prioritization | 4 | Test under-pressure decisions | High - requires explicit skipping |
| Opinion Defense | 4 | Test technical convictions | Very High - requires personal stance |
| Ambiguous Requirements | 3 | Test clarification skills | High - must ask questions back |
| Code Review | 2 | Test mentorship approach | High - tests soft skills |

---

## Training Data Format

### Each question includes:

```json
{
  "id": "TRAIN_FE_001",
  "category": "FE_SDE2",
  "type": "scenario_reasoning",
  "question": "...",
  
  "what_this_tests": [
    "Pragmatic decision-making",
    "Risk assessment",
    "..."
  ],
  
  "good_answer_example": {
    "response": "Full example of strong answer...",
    "score": 92,
    "scoring_rationale": {
      "pragmatism": "Excellent - focuses on...",
      "risk_awareness": "Strong - explicitly avoids..."
    }
  },
  
  "mediocre_answer_example": {
    "response": "Example of weak answer...",
    "score": 45,
    "scoring_rationale": {
      "pragmatism": "Poor - suggests full rewrites..."
    }
  },
  
  "poor_answer_indicators": [
    "Suggests rewriting everything",
    "Uses 'best practice' without context",
    "..."
  ],
  
  "follow_up_probes": [
    "What if the PM pushes back?",
    "How would you convince a junior developer?",
    "..."
  ]
}
```

---

## AI Detection Patterns

### High Confidence AI Indicators (flag if present)
- Starts with "Great question!"
- Uses "It's worth noting" or "delve into"
- Perfect parallel bullet points
- Covers everything but prioritizes nothing
- Uses "Furthermore" or "Moreover" frequently
- Ends with "In conclusion"
- No personal pronouns ("I would", "In my experience")
- No uncertainty ("I think", "probably", "might")
- Every trade-off perfectly balanced

### Human Authenticity Indicators (positive signals)
- Uses "I" and shares personal experience
- Admits uncertainty
- Has strong opinions
- Mentions specific failures or mistakes
- Asks clarifying questions
- Response has imperfect structure
- Uses casual language or contractions

---

## How to Train the Model

### Step 1: Load Training Examples
```python
import json

with open('screenflow_training_data_v2.json') as f:
    training_data = json.load(f)

examples = training_data['training_examples']
```

### Step 2: Create Fine-tuning Dataset
```python
finetune_data = []

for example in examples:
    # Create training pairs
    finetune_data.append({
        "prompt": f"Question: {example['question']}\n\nCandidate Response: {example['good_answer_example']['response']}",
        "completion": f"Score: {example['good_answer_example']['score']}\n\nRationale: {json.dumps(example['good_answer_example']['scoring_rationale'])}"
    })
    
    # Also train on poor answers
    if 'mediocre_answer_example' in example:
        finetune_data.append({
            "prompt": f"Question: {example['question']}\n\nCandidate Response: {example['mediocre_answer_example']['response']}",
            "completion": f"Score: {example['mediocre_answer_example']['score']}\n\nRationale: {json.dumps(example['mediocre_answer_example']['scoring_rationale'])}"
        })
```

### Step 3: Train Ollama Model
```bash
# Create Modelfile
cat << 'EOF' > Modelfile
FROM mistral

SYSTEM """You are a technical interview evaluator. Score responses 0-100 based on:
- Reasoning quality (40%)
- Practical experience demonstrated (25%)
- Trade-off analysis (20%)
- Communication clarity (15%)

Flag AI-generated responses using detection patterns.
"""

PARAMETER temperature 0.3
EOF

# Create model
ollama create screenflow-evaluator -f Modelfile
```

---

## Evaluation Prompt Template

```
You are evaluating a candidate's response to a technical interview question.

**Question:** {question}

**What This Tests:** {what_this_tests}

**Candidate Response:** {response}

**Poor Answer Indicators to Check:**
{poor_answer_indicators}

---

Evaluate the response:

1. **Reasoning Score (0-40):** Does the candidate explain WHY, not just WHAT?

2. **Practicality Score (0-25):** Does this feel like real experience or textbook knowledge?

3. **Trade-off Analysis (0-20):** Does the candidate acknowledge what they're giving up?

4. **Communication (0-15):** Is the response clear and well-structured?

5. **AI Detection Flags:** List any AI-generated patterns detected.

6. **AI Confidence (0-100):** How likely is this AI-generated?

7. **Follow-up Questions:** What would you ask to verify understanding?

8. **Final Score:** Sum of 1-4, minus AI penalty if confidence > 70%

9. **Recommendation:** STRONG_PASS / PASS / BORDERLINE / FAIL
```

---

## Question Distribution by Role

### Frontend SDE-2 (5-7 years)
| Topic | Questions |
|-------|-----------|
| React Performance | 4 |
| State Management | 3 |
| Debugging | 3 |
| Code Review/Mentoring | 2 |
| Build/Tooling | 2 |

### Frontend SDE-3 (7-10 years)
| Topic | Questions |
|-------|-----------|
| Architecture Decisions | 4 |
| Performance at Scale | 3 |
| Micro Frontends | 2 |
| Technical Leadership | 2 |
| Opinion/Vision | 2 |

### Backend SDE-2 (3-6 years)
| Topic | Questions |
|-------|-----------|
| Kafka/Event-Driven | 4 |
| Database Optimization | 3 |
| Redis/Caching | 3 |
| Debugging Production | 2 |
| API Design | 2 |

### Backend SDE-3 (7-10 years)
| Topic | Questions |
|-------|-----------|
| System Design (HLD/LLD) | 4 |
| Distributed Systems | 3 |
| Incident Response | 2 |
| Technical Leadership | 2 |
| Architecture Patterns | 2 |

---

## Assessment Configuration

### Recommended 60-Minute Assessment
```json
{
  "sections": [
    {
      "type": "scenario_reasoning",
      "count": 2,
      "time_minutes": 20,
      "points": 40
    },
    {
      "type": "trade_off_analysis",
      "count": 1,
      "time_minutes": 10,
      "points": 20
    },
    {
      "type": "debugging",
      "count": 1,
      "time_minutes": 10,
      "points": 15
    },
    {
      "type": "prioritization",
      "count": 1,
      "time_minutes": 10,
      "points": 15
    },
    {
      "type": "failure_story",
      "count": 1,
      "time_minutes": 10,
      "points": 10
    }
  ],
  "passing_score": 60,
  "ai_penalty_threshold": 70
}
```

---

## Scoring Calibration

| Score | Label | What It Means |
|-------|-------|---------------|
| 90-100 | EXCEPTIONAL | Would hire immediately. Deep experience, nuanced thinking. |
| 75-89 | STRONG | Solid candidate. Minor gaps but clearly capable. |
| 60-74 | ADEQUATE | Meets minimum bar. May need mentoring. |
| 40-59 | WEAK | Significant gaps. Not ready for role. |
| 0-39 | UNQUALIFIED | Fundamental misunderstandings. |

### AI Penalty
- AI Confidence > 70%: -15 points
- AI Confidence > 85%: -30 points
- AI Confidence > 95%: -50 points

---

## Sample Questions Quick Reference

### Strongest Anti-AI Questions

1. **Failure Story** - "Tell me about a production incident you caused..."
2. **Opinion Defense** - "Hot take: RSC will make state management obsolete. Agree or disagree?"
3. **Prioritization** - "4 weeks to launch, 4 issues found. What order and what do you SKIP?"
4. **Contradictory Requirements** - "Security wants full logs. Privacy wants no PII. How do you satisfy both?"
5. **Estimation** - "100K rows in a table. Estimate memory usage. Why does this matter?"

### Why These Work
- Require personal experience or strong opinions
- Force explicit trade-offs
- Ask what NOT to do
- Demand calculations, not hand-waving
- Have no single correct answer

---

## Next Steps

1. **Import to Database:** Convert JSON to PostgreSQL seed scripts
2. **Fine-tune Model:** Use training examples with Ollama
3. **Calibrate:** Test with known-skill candidates
4. **Expand:** Add more role-specific scenarios
5. **Iterate:** Collect real candidate responses to improve detection

---

## Files Summary

| File | Questions | Purpose |
|------|-----------|---------|
| `screenflow_question_bank.json` | 29 | Assessment questions with rubrics |
| `screenflow_evaluation_config.json` | 8 + configs | Additional scenarios + evaluation templates |
| `screenflow_training_data_v2.json` | 10 | Deep training examples with good/bad answers |
| `screenflow_logic_questions_v2.json` | 10 | Logic and estimation focused questions |
| **Total** | **57** | Complete training dataset |

---

*Built for Reliance Retail Swadesh - ScreenFlow Technical Assessment Platform*
