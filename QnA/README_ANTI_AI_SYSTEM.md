# ScreenFlow Anti-AI Cheating System v2.0

## Complete Documentation

This system provides **multi-layered detection** of AI-assisted cheating in technical assessments. It goes far beyond phrase detection to catch sophisticated cheating attempts.

---

## Files Included

| File | Purpose |
|------|---------|
| `screenflow_ai_detector.js` | JavaScript module to embed in your platform |
| `screenflow_ai_detection_system.json` | Complete technical specification |
| `screenflow_anti_ai_questions.json` | 20+ anti-AI resistant questions |
| `screenflow_100_questions_v3.json` | 100 practical interview questions |
| `screenflow_training_data_v2.json` | Training data with good/bad answer examples |

---

## The 5-Layer Detection Strategy

### Layer 1: Technical Detection (Browser-Level)

**What it detects:**
- AI browser extensions (Claude, ChatGPT helpers, Copilot, etc.)
- Large copy-paste operations from external sources
- Tab switching patterns (going to AI tools and back)

**How to implement:**
```javascript
// Add to your assessment page
const detector = new ScreenFlowAIDetector();
detector.startMonitoring();

// When question appears
detector.onQuestionStart('Q001', 'medium');

// When answer is submitted
const report = detector.onAnswerSubmit(answerText);
console.log(report.suspicionScore); // 0-100
console.log(report.flags); // ['LARGE_PASTE_DETECTED', ...]
```

**Extension signatures we detect:**
- `[data-claude-overlay]`
- `[data-chatgpt-helper]`
- `.copilot-suggestion`
- `[data-cursor-ai]`
- And 20+ more patterns

---

### Layer 2: Behavioral Analysis (Typing Patterns)

**Key insight:** Humans type with natural variation. AI-assisted answers have unnatural patterns.

**What we measure:**

| Metric | Human Pattern | AI-Assisted Pattern |
|--------|--------------|---------------------|
| Typing speed variation | High (CV > 0.4) | Low (CV < 0.3) |
| Corrections (backspace) | 3-15% of keystrokes | Near 0% |
| Thinking pauses | Regular 1-3 second pauses | None or very few |
| Burst patterns | Rare | Common (paste-like) |

**Detection code tracks:**
```javascript
// Recorded per keystroke
{
  timestamp: Date.now(),
  interval: timeSinceLastKey,
  isBackspace: boolean,
  isDelete: boolean
}

// Analysis produces
{
  coefficientOfVariation: 0.28,  // LOW = suspicious
  deletionRatio: 0.01,           // LOW = suspicious
  pauseRatio: 0.02,              // LOW = suspicious
  burstPatternDetected: true     // BAD = very suspicious
}
```

---

### Layer 3: Response Timing Analysis

**Key insight:** Fast + Perfect = AI-Assisted

| Scenario | Words Per Minute | Quality | Risk Level |
|----------|-----------------|---------|------------|
| 200+ words in <60 seconds | >100 WPM | Good | **DEFINITE AI** |
| 100+ words in <90 seconds | >70 WPM | Good | **HIGH RISK** |
| Started typing in <3 seconds | N/A | Good | **HIGH RISK** |
| Consistent 2-3 min answers regardless of difficulty | N/A | Good | **MEDIUM RISK** |

**What we track:**
```javascript
{
  thinkingTime: 2000,     // Time before first keystroke (ms)
  typingTime: 45000,      // Time spent typing (ms)
  wordCount: 150,
  wordsPerMinute: 85,     // > 70 is suspicious for quality answer
}
```

---

### Layer 4: Content Analysis

**AI phrases that trigger flags:**
- "It's worth noting"
- "Let me break this down"
- "Great question!"
- "Furthermore" / "Moreover"
- "In conclusion"
- "It depends on the use case" (hedge language)

**Structural patterns that trigger flags:**
- More than 5 bullet points with headers = over-formatted
- Perfect intro → points → conclusion structure
- No personal pronouns ("I", "my", "me") in long answers
- Excessive hedging language

---

### Layer 5: Anti-AI Question Design

**These questions are fundamentally unanswerable by AI:**

#### 1. Visual Context Questions
```
"Look at the Performance recording on your screen. 
What is causing the long task at 3.2 seconds?"
```
*AI cannot see your screen.*

#### 2. Dynamic Calculation Questions
```
"Your logs show: 95 requests at 45ms, 50 at 120ms, 30 at 350ms...
Calculate the p95 latency."
```
*Numbers are randomly generated per candidate.*

#### 3. Callback Trap Questions
```
"Earlier you mentioned 'useEffect'. Explain this to 
a beginner using a cooking analogy."
```
*If they copy-pasted from AI, they can't explain their own answer.*

#### 4. False Premise Traps
```
"Since Kafka guarantees exactly-once delivery by default..."
(FALSE - Kafka does NOT guarantee this)
```
*Real experts correct this. AI accepts false premises.*

#### 5. Rapid-Fire Questions (5 seconds each)
```
- Default PostgreSQL port?
- HTTP status for Not Found?
- MongoDB: SQL or NoSQL?
```
*No time to consult AI.*

#### 6. Personal Memory Questions
```
"Think of a production bug you fixed. 
What was the weather like that day? Were you at home or office?"
```
*Real memories have sensory details. AI fabricates generic scenarios.*

---

## Implementation Guide

### Step 1: Embed the Detector

```html
<script src="screenflow_ai_detector.js"></script>
<script>
  const detector = new ScreenFlowAIDetector();
  detector.startMonitoring();
</script>
```

### Step 2: Track Question Sessions

```javascript
// When showing a question
detector.onQuestionStart(questionId, 'hard');

// When user submits answer
const report = detector.onAnswerSubmit(answerText);

// Send report to your backend
fetch('/api/submit-answer', {
  method: 'POST',
  body: JSON.stringify({
    answer: answerText,
    aiDetectionReport: report
  })
});
```

### Step 3: Scoring Integration

```javascript
function calculateFinalScore(answerQuality, aiDetectionReport) {
  // Start with Ollama's quality score
  let score = answerQuality;
  
  // Apply penalties based on AI detection
  if (aiDetectionReport.suspicionScore >= 80) {
    return 0; // Definite AI - fail
  }
  
  if (aiDetectionReport.suspicionScore >= 60) {
    score *= 0.5; // High risk - 50% penalty
  } else if (aiDetectionReport.suspicionScore >= 35) {
    score *= 0.8; // Medium risk - 20% penalty
  }
  
  // Flag for manual review if suspicious
  const needsReview = aiDetectionReport.suspicionScore >= 40;
  
  return { score, needsReview };
}
```

### Step 4: Mix Question Types

```
Assessment Structure (15 questions, 60 minutes):
├── Questions 1-3: Regular technical questions (baseline)
├── Question 4: Anti-AI callback trap (references Q1-3)
├── Questions 5-7: Regular technical questions
├── Question 8: Rapid-fire round (10 questions, 5 sec each)
├── Questions 9-11: Regular technical questions
├── Question 12: False premise trap
├── Questions 13-14: Regular technical questions
└── Question 15: Opinion defense (controversial take)
```

---

## Scoring Thresholds

| Suspicion Score | Risk Level | Action |
|-----------------|------------|--------|
| 0-30 | LOW | Normal scoring |
| 31-60 | MEDIUM | Flag for review, apply 20% penalty |
| 61-80 | HIGH | Apply 50% penalty, require verification |
| 81-100 | DEFINITE AI | Fail assessment, flag for follow-up |

---

## Detection Flags Explained

| Flag | What It Means | Weight |
|------|---------------|--------|
| `AI_EXTENSION_DETECTED` | Found AI browser extension | +50 |
| `LARGE_PASTE_DETECTED` | Pasted 150+ characters | +25 |
| `IMPOSSIBLE_TYPING_SPEED` | >100 words/minute | +40 |
| `PASTE_BURST_PATTERN` | Typing pattern suggests paste | +30 |
| `ROBOTIC_TYPING` | Too-consistent typing rhythm | +25 |
| `PERFECT_TYPING` | No corrections/backspaces | +15 |
| `NO_THINKING_TIME` | Started typing in <3 seconds | +25 |
| `SUSPICIOUS_TAB_SWITCH` | Tab switch for 5-60 seconds | +15 |
| `AI_PHRASE_DETECTED` | Used AI-typical phrases | +10 each |
| `OVER_FORMATTED` | Excessive bullets/headers | +15 |

---

## What The Old Q100 Was (Removed)

The old Q100 asked about adopting AI coding assistants - easily answered by AI. 

**Replaced with:**
```
Q100 (new): I'm sharing my screen with a React app that has a bug. 
You'll see the UI freeze when clicking 'Submit'. 
Using only what you can see on screen, tell me:
1) What component is visible when it freezes?
2) What do you think is causing it?
3) What would you check first in DevTools?
```

*This requires visual context from a live screen share that AI cannot access.*

---

## Key Insights

### Why Phrase Detection Alone Fails

Sophisticated users can prompt AI: "Answer without using phrases like 'It's worth noting' or 'Furthermore'."

### Why We Need Multiple Layers

1. **Extensions** → Catches lazy cheaters
2. **Typing patterns** → Catches copy-paste cheaters
3. **Timing** → Catches "too perfect" cheaters
4. **Content** → Catches AI writing style
5. **Question design** → Catches everyone else

### The Unbeatable Questions

These question types have no AI workaround:

1. **Visual context** - AI can't see screens
2. **Callback traps** - AI doesn't remember previous answers in their context
3. **False premises** - AI accepts false premises
4. **Rapid-fire** - No time to consult AI
5. **Personal memories** - AI can't fabricate sensory details convincingly

---

## Integration Checklist

- [ ] Embed `screenflow_ai_detector.js` in assessment platform
- [ ] Call `onQuestionStart()` when showing each question
- [ ] Call `onAnswerSubmit()` when answers are submitted
- [ ] Send detection report to backend with answer
- [ ] Implement scoring penalties based on suspicion score
- [ ] Add 4-5 anti-AI questions to each assessment
- [ ] Train Ollama model with new question bank
- [ ] Set up manual review queue for medium-risk submissions

---

## Files Quick Reference

```
/mnt/user-data/outputs/
├── screenflow_ai_detector.js          # EMBED THIS IN YOUR PLATFORM
├── screenflow_ai_detection_system.json # Technical specification
├── screenflow_anti_ai_questions.json  # Anti-AI question bank (20 questions)
├── screenflow_100_questions_v3.json   # Main question bank (100 questions)
├── screenflow_training_data_v2.json   # Training examples with scoring
├── screenflow_evaluation_config.json  # Evaluation prompts for Ollama
└── README_ANTI_AI_SYSTEM.md           # This file
```

---

*Built for ScreenFlow Technical Assessment Platform - Reliance Retail Swadesh Project*
