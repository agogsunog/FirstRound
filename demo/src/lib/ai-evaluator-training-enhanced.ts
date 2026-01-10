/**
 * Training-Enhanced AI Evaluator
 * Uses training dataset patterns and examples for improved evaluation
 */

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'mistral';

// AI Detection Patterns from Training Dataset
const AI_PHRASE_PATTERNS = [
  "it's worth noting", "delve into", "furthermore", "in conclusion",
  "comprehensive approach", "it is important to note", "it should be noted that",
  "in order to", "with regard to", "as a matter of fact", "it goes without saying",
  "needless to say", "to put it simply", "in other words", "to summarize",
  "in essence", "it is crucial to", "it is essential to", "it is imperative to",
  "one must consider", "it is worth mentioning", "it is worth emphasizing",
  "it is important to understand", "it is worth exploring", "it is worth investigating"
];

// Training-based quality indicators
const QUALITY_INDICATORS = {
  excellent: [
    "Deep technical understanding",
    "Specific tool names and commands",
    "Real-world examples from experience",
    "Prioritization based on impact",
    "Trade-off discussions",
    "Practical experience indicators"
  ],
  good: [
    "Solid understanding",
    "Some specific details",
    "Basic prioritization",
    "Minor gaps in depth"
  ],
  poor: [
    "Very vague responses",
    "No specific technical details",
    "Generic textbook answers",
    "Shows lack of experience"
  ],
  ai_generated: [
    "Filler phrases without substance",
    "Overly formal structure",
    "Perfect formatting without depth",
    "Overly complete coverage without prioritization",
    "Textbook answers missing real-world nuances"
  ]
};

// Load enhanced training examples
const ENHANCED_TRAINING_EXAMPLES = {
  excellent: [
    "Shows deep technical understanding with specific tool names and commands",
    "Provides real-world examples from practical experience",
    "Clear prioritization and trade-off discussions",
    "Demonstrates hands-on experience with concrete details",
    "Acknowledges what NOT to do and why",
    "Shows estimation skills and quantitative reasoning",
    "Handles conflicting requirements creatively",
    "Asks clarifying questions before jumping to solutions"
  ],
  good: [
    "Solid understanding with some specific details",
    "Basic prioritization present",
    "Minor gaps in depth or examples",
    "Correct approach but lacks nuance"
  ],
  poor: [
    "Very vague with no specific technical details",
    "Generic textbook answers without context",
    "Shows lack of practical experience",
    "Jumps to solutions without analysis",
    "Cannot prioritize effectively"
  ],
  logic_reasoning: [
    "Shows estimation and calculation methodology",
    "Handles contradictory requirements with creative solutions",
    "Prioritizes under time constraints with clear reasoning",
    "Debugs with incomplete information systematically",
    "Forms and defends technical opinions with examples"
  ]
};

// Enhanced prompt with comprehensive training examples
const TRAINING_ENHANCED_SHORT_ANSWER_PROMPT = `You are a technical interview evaluator for software engineering positions. You have been trained on a comprehensive dataset of 31+ examples including excellent, good, poor, AI-generated, and logic/reasoning responses.

## Quality Indicators (from enhanced training data):

**Excellent Responses (85-100 points):**
${ENHANCED_TRAINING_EXAMPLES.excellent.map(e => `- ${e}`).join('\n')}

**Good Responses (70-84 points):**
${ENHANCED_TRAINING_EXAMPLES.good.map(e => `- ${e}`).join('\n')}

**Average Responses (50-69 points):**
- Basic knowledge but vague or generic
- Missing key technical details
- Limited practical examples
- Cannot reason about trade-offs effectively

**Poor Responses (0-49 points):**
${ENHANCED_TRAINING_EXAMPLES.poor.map(e => `- ${e}`).join('\n')}

**Logic/Reasoning Excellence:**
${ENHANCED_TRAINING_EXAMPLES.logic_reasoning.map(e => `- ${e}`).join('\n')}

**AI-Generated Indicators (penalty applies):**
- Filler phrases: "it's worth noting", "delve into", "furthermore", "in conclusion"
- Overly formal structure without substance
- Perfect formatting but missing depth
- Overly complete coverage without prioritization

## Question
{{QUESTION}}

## Candidate Response
{{ANSWER}}

## Evaluation Rubric
{{RUBRIC}}

## Expected Keywords
{{KEYWORDS}}

## Red Flags to Check
{{RED_FLAGS}}

---

## Your Evaluation:

1. **Accuracy Score (0-{{ACCURACY_WEIGHT}}):** [Score with detailed justification]
   - Check: {{ACCURACY_CRITERIA}}
   - Look for: Specific tools, commands, real-world patterns

2. **Completeness Score (0-{{COMPLETENESS_WEIGHT}}):** [Score with detailed justification]
   - Check: {{COMPLETENESS_CRITERIA}}
   - Look for: Coverage of key points, prioritization

3. **Clarity Score (0-{{CLARITY_WEIGHT}}):** [Score with detailed justification]
   - Check: {{CLARITY_CRITERIA}}
   - Look for: Clear explanation, structured response

4. **Examples Score (0-{{EXAMPLES_WEIGHT}}):** [Score with detailed justification]
   - Check: {{EXAMPLES_CRITERIA}}
   - Look for: Real-world examples, specific implementations

5. **AI Detection Analysis:**
   - Count filler phrases found: [count]
   - Structural analysis: [perfect formatting? overly formal?]
   - Depth vs breadth: [substance or just coverage?]
   - **AI Detection Confidence (0-100):** [Confidence with reasoning]
     - 0-30: Likely human-written (natural language, practical details)
     - 31-70: Possibly AI-assisted (some patterns but has substance)
     - 71-100: Likely AI-generated (multiple patterns, lacks depth)

6. **Total Score:** [Sum of 1-4, before AI penalty]

7. **Final Score (after AI penalty):** [Total Score - penalty if AI confidence > 70%]
   - Penalty: 15% if confidence 70-84%, 30% if 85-94%, 50% if 95-100%

8. **Grade:** [A+/A/B+/B/C+/C/D based on final score]

9. **Key Strengths:** [List 2-3 specific strengths based on quality indicators]

10. **Key Weaknesses:** [List 2-3 specific areas for improvement]

11. **Detailed Feedback:** [2-3 sentences with specific technical feedback, referencing training examples]

Respond with ONLY valid JSON in this exact format:
{
  "accuracy": <number 0-{{ACCURACY_WEIGHT}}>,
  "completeness": <number 0-{{COMPLETENESS_WEIGHT}}>,
  "clarity": <number 0-{{CLARITY_WEIGHT}}>,
  "examples": <number 0-{{EXAMPLES_WEIGHT}}>,
  "totalScore": <sum of above>,
  "aiConfidence": <number 0-100>,
  "aiPhraseCount": <number of filler phrases found>,
  "finalScore": <totalScore after AI penalty>,
  "grade": "<A+/A/B+/B/C+/C/D>",
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "feedback": "<detailed feedback>"
}`;

const TRAINING_ENHANCED_CODE_REVIEW_PROMPT = `You are a code reviewer evaluating technical interview coding submissions. You have been trained on examples of excellent, good, poor, and AI-generated code.

## Code Quality Indicators (from training data):

**Excellent Code (85-100 points):**
- Correct implementation with proper patterns
- Clean, readable code with good naming
- Proper error handling and edge cases
- Efficient solution with good complexity

**Good Code (70-84 points):**
- Mostly correct but missing some edge cases
- Some code quality issues
- Missing some best practices

**Poor Code (0-49 points):**
- Incorrect or incomplete implementation
- Poor code quality
- Missing critical functionality

**AI-Generated Code Indicators (penalty applies):**
- Excessive comments explaining obvious code
- Perfect variable naming but logical errors
- Unused imports or variables
- Over-engineered solutions for simple problems
- Perfect formatting but missing edge cases

## Problem
{{PROBLEM}}

## Candidate Code
\`\`\`{{LANGUAGE}}
{{CODE}}
\`\`\`

## Expected Solution Pattern
{{EXPECTED_PATTERN}}

## Test Cases
{{TEST_CASES}}

## Evaluation Rubric
{{RUBRIC}}

---

## Your Evaluation:

1. **Correctness (0-{{CORRECTNESS_WEIGHT}}):** [Does code solve the problem correctly?]
   - Check: {{CORRECTNESS_CRITERIA}}
   - Look for: Correct logic, handles edge cases

2. **Code Quality (0-{{CODE_QUALITY_WEIGHT}}):** [Readability, naming, structure]
   - Check: {{CODE_QUALITY_CRITERIA}}
   - Look for: Clean code, good naming, proper structure

3. **Best Practices (0-{{BEST_PRACTICES_WEIGHT}}):** [Language idioms, error handling]
   - Check: {{BEST_PRACTICES_CRITERIA}}
   - Look for: Proper error handling, language idioms

4. **Efficiency (0-{{EFFICIENCY_WEIGHT}}):** [Time/space complexity, performance]
   - Check: {{EFFICIENCY_CRITERIA}}
   - Look for: Optimal complexity, performance considerations

5. **AI/Plagiarism Detection (0-100):** [Confidence response is copied/AI-generated]
   - Check for: Excessive comments, perfect naming but errors, unused code
   - 0-30: Likely original (natural code style, some imperfections)
   - 31-70: Possibly AI-assisted (some patterns but functional)
   - 71-100: Likely AI-generated (multiple patterns, over-engineered)

6. **Total Score:** [Sum of 1-4]

7. **Issues Found:** [List specific bugs or problems]

8. **Recommendation:** [PASS/FAIL]

Respond with ONLY valid JSON in this exact format:
{
  "correctness": <number 0-{{CORRECTNESS_WEIGHT}}>,
  "codeQuality": <number 0-{{CODE_QUALITY_WEIGHT}}>,
  "bestPractices": <number 0-{{BEST_PRACTICES_WEIGHT}}>,
  "efficiency": <number 0-{{EFFICIENCY_WEIGHT}}>,
  "totalScore": <sum of above>,
  "aiConfidence": <number 0-100>,
  "issues": ["issue1", "issue2"],
  "recommendation": "<PASS/FAIL>",
  "feedback": "<detailed feedback>"
}`;

interface TrainingEnhancedResult {
  accuracy?: number;
  completeness?: number;
  clarity?: number;
  examples?: number;
  correctness?: number;
  codeQuality?: number;
  bestPractices?: number;
  efficiency?: number;
  totalScore: number;
  aiConfidence: number;
  aiPhraseCount?: number;
  finalScore: number;
  grade?: string;
  strengths?: string[];
  weaknesses?: string[];
  issues?: string[];
  recommendation?: string;
  feedback: string;
}

/**
 * Enhanced AI detection using training patterns
 */
export function detectAIPatterns(text: string): {
  phraseCount: number;
  confidence: number;
  reasons: string[];
} {
  const lowerText = text.toLowerCase();
  let phraseCount = 0;
  const reasons: string[] = [];

  // Check for filler phrases
  for (const phrase of AI_PHRASE_PATTERNS) {
    if (lowerText.includes(phrase.toLowerCase())) {
      phraseCount++;
      reasons.push(`Filler phrase: "${phrase}"`);
    }
  }

  // Structural analysis
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const hasPerfectStructure = sentences.length > 3 && 
    sentences.every(s => s.trim().length > 20 && s.trim().length < 100);
  
  if (hasPerfectStructure && phraseCount > 2) {
    reasons.push('Perfect sentence structure with multiple filler phrases');
  }

  // Check for overly formal language
  const formalPatterns = ['it is', 'it should be', 'one must', 'it is worth'];
  const formalCount = formalPatterns.filter(p => lowerText.includes(p)).length;
  if (formalCount > 3) {
    reasons.push('Overly formal language pattern');
  }

  // Calculate confidence
  let confidence = 0;
  if (phraseCount >= 5) confidence = 90;
  else if (phraseCount >= 3) confidence = 75;
  else if (phraseCount >= 2) confidence = 60;
  else if (phraseCount >= 1) confidence = 45;

  if (reasons.length > 3) confidence = Math.min(100, confidence + 10);

  return { phraseCount, confidence, reasons };
}

/**
 * Call Ollama API for AI evaluation
 */
async function callOllama(prompt: string): Promise<string> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    const response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
        format: 'json',
        options: {
          temperature: 0.2,
          num_predict: 600, // More tokens for detailed evaluation
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();
    return data.response;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error('Ollama API call timed out after 45 seconds');
    } else {
      console.error('Ollama API call failed:', error);
    }
    throw error;
  }
}

/**
 * Parse rubric from QnA format
 */
function parseRubric(rubric: string | null): {
  accuracy: { weight: number; criteria: string[] };
  completeness: { weight: number; criteria: string[] };
  clarity: { weight: number; criteria: string[] };
  examples: { weight: number; criteria: string[] };
} {
  const defaultRubric = {
    accuracy: { weight: 40, criteria: ['Technical correctness', 'Understanding of concepts'] },
    completeness: { weight: 30, criteria: ['Coverage of key points', 'Addresses all aspects'] },
    clarity: { weight: 20, criteria: ['Clear explanation', 'Well-structured response'] },
    examples: { weight: 10, criteria: ['Relevant examples provided'] },
  };

  if (!rubric) return defaultRubric;

  try {
    if (rubric.includes('Accuracy (') && rubric.includes('Completeness (')) {
      const accuracyMatch = rubric.match(/Accuracy \((\d+)%\): (.+?)(?=\n|$)/);
      const completenessMatch = rubric.match(/Completeness \((\d+)%\): (.+?)(?=\n|$)/);
      const clarityMatch = rubric.match(/Clarity \((\d+)%\): (.+?)(?=\n|$)/);
      const examplesMatch = rubric.match(/Examples \((\d+)%\): (.+?)(?=\n|$)/);

      return {
        accuracy: {
          weight: accuracyMatch ? parseInt(accuracyMatch[1]) : 40,
          criteria: accuracyMatch ? accuracyMatch[2].split(',').map(s => s.trim()) : defaultRubric.accuracy.criteria,
        },
        completeness: {
          weight: completenessMatch ? parseInt(completenessMatch[1]) : 30,
          criteria: completenessMatch ? completenessMatch[2].split(',').map(s => s.trim()) : defaultRubric.completeness.criteria,
        },
        clarity: {
          weight: clarityMatch ? parseInt(clarityMatch[1]) : 20,
          criteria: clarityMatch ? clarityMatch[2].split(',').map(s => s.trim()) : defaultRubric.clarity.criteria,
        },
        examples: {
          weight: examplesMatch ? parseInt(examplesMatch[1]) : 10,
          criteria: examplesMatch ? examplesMatch[2].split(',').map(s => s.trim()) : defaultRubric.examples.criteria,
        },
      };
    }
  } catch (e) {
    console.warn('Failed to parse structured rubric, using default');
  }

  return defaultRubric;
}

/**
 * Training-enhanced evaluation using QnA rubrics and training patterns
 */
export async function evaluateShortAnswerTrainingEnhanced(
  question: string,
  rubric: string | null,
  answer: string,
  keyPoints: string[] = [],
  redFlags: string[] = [],
  maxPoints: number
): Promise<{ score: number; feedback: string; details?: any }> {
  if (!answer || answer.trim().length < 10) {
    return {
      score: 0,
      feedback: 'No answer or insufficient response provided.',
    };
  }

  try {
    // Enhanced AI detection using training patterns
    const aiDetection = detectAIPatterns(answer);
    
    const parsedRubric = parseRubric(rubric);
    
    const prompt = TRAINING_ENHANCED_SHORT_ANSWER_PROMPT
      .replace('{{QUESTION}}', question)
      .replace('{{ANSWER}}', answer)
      .replace('{{RUBRIC}}', rubric || 'Evaluate for technical accuracy, completeness, and clarity.')
      .replace('{{KEYWORDS}}', keyPoints.join(', ') || 'N/A')
      .replace('{{RED_FLAGS}}', redFlags.join(', ') || 'N/A')
      .replace(/{{ACCURACY_WEIGHT}}/g, parsedRubric.accuracy.weight.toString())
      .replace('{{ACCURACY_CRITERIA}}', parsedRubric.accuracy.criteria.join(', '))
      .replace(/{{COMPLETENESS_WEIGHT}}/g, parsedRubric.completeness.weight.toString())
      .replace('{{COMPLETENESS_CRITERIA}}', parsedRubric.completeness.criteria.join(', '))
      .replace(/{{CLARITY_WEIGHT}}/g, parsedRubric.clarity.weight.toString())
      .replace('{{CLARITY_CRITERIA}}', parsedRubric.clarity.criteria.join(', '))
      .replace(/{{EXAMPLES_WEIGHT}}/g, parsedRubric.examples.weight.toString())
      .replace('{{EXAMPLES_CRITERIA}}', parsedRubric.examples.criteria.join(', '));

    const response = await callOllama(prompt);
    const result: TrainingEnhancedResult = JSON.parse(response);

    // Use AI detection from training patterns if LLM didn't provide it
    const aiConfidence = result.aiConfidence || aiDetection.confidence;

    // Calculate final score with AI penalty
    let finalScore = result.finalScore || result.totalScore;
    
    // Apply AI penalty based on training thresholds
    if (aiConfidence > 70) {
      const penalty = aiConfidence > 95 ? 0.5 : aiConfidence > 85 ? 0.3 : 0.15;
      finalScore = finalScore * (1 - penalty);
    }

    // Scale to maxPoints
    const maxPossibleScore = parsedRubric.accuracy.weight + 
                            parsedRubric.completeness.weight + 
                            parsedRubric.clarity.weight + 
                            parsedRubric.examples.weight;
    
    const scaledScore = (finalScore / maxPossibleScore) * maxPoints;

    return {
      score: Math.round(Math.max(0, Math.min(maxPoints, scaledScore)) * 10) / 10,
      feedback: result.feedback || 'Evaluation completed.',
      details: {
        breakdown: {
          accuracy: result.accuracy,
          completeness: result.completeness,
          clarity: result.clarity,
          examples: result.examples,
        },
        aiConfidence: aiConfidence,
        aiPhraseCount: result.aiPhraseCount || aiDetection.phraseCount,
        grade: result.grade,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
        trainingBased: true,
      },
    };
  } catch (error) {
    console.error('Training-enhanced AI evaluation failed, using fallback:', error);
    // Fallback to basic evaluation
    return evaluateShortAnswerFallback(answer, maxPoints);
  }
}

/**
 * Training-enhanced code evaluation
 */
export async function evaluateCodingTrainingEnhanced(
  problem: string,
  code: string,
  language: string,
  rubric: string | null,
  expectedPattern: string = '',
  testCases: any[] = [],
  maxPoints: number
): Promise<{ score: number; feedback: string; details?: any }> {
  if (!code || code.trim().length < 20) {
    return {
      score: 0,
      feedback: 'No code submitted or code is too short.',
    };
  }

  try {
    const prompt = TRAINING_ENHANCED_CODE_REVIEW_PROMPT
      .replace('{{PROBLEM}}', problem)
      .replace('{{CODE}}', code)
      .replace('{{LANGUAGE}}', language || 'javascript')
      .replace('{{EXPECTED_PATTERN}}', expectedPattern || 'N/A')
      .replace('{{TEST_CASES}}', JSON.stringify(testCases) || '[]')
      .replace('{{RUBRIC}}', rubric || 'Evaluate for correctness, code quality, best practices, and efficiency.')
      .replace(/{{CORRECTNESS_WEIGHT}}/g, '40')
      .replace('{{CORRECTNESS_CRITERIA}}', 'Does code solve the problem correctly?')
      .replace(/{{CODE_QUALITY_WEIGHT}}/g, '25')
      .replace('{{CODE_QUALITY_CRITERIA}}', 'Readability, naming, structure')
      .replace(/{{BEST_PRACTICES_WEIGHT}}/g, '20')
      .replace('{{BEST_PRACTICES_CRITERIA}}', 'Language idioms, error handling')
      .replace(/{{EFFICIENCY_WEIGHT}}/g, '15')
      .replace('{{EFFICIENCY_CRITERIA}}', 'Time/space complexity, performance');

    const response = await callOllama(prompt);
    const result: TrainingEnhancedResult = JSON.parse(response);

    // Apply AI penalty
    let finalScore = result.totalScore;
    if (result.aiConfidence > 70) {
      const penalty = result.aiConfidence > 95 ? 0.5 : result.aiConfidence > 85 ? 0.3 : 0.15;
      finalScore = finalScore * (1 - penalty);
    }

    // Scale to maxPoints
    const scaledScore = (finalScore / 100) * maxPoints;

    return {
      score: Math.round(Math.max(0, Math.min(maxPoints, scaledScore)) * 10) / 10,
      feedback: result.feedback || 'Code review completed.',
      details: {
        breakdown: {
          correctness: result.correctness,
          codeQuality: result.codeQuality,
          bestPractices: result.bestPractices,
          efficiency: result.efficiency,
        },
        aiConfidence: result.aiConfidence,
        issues: result.issues,
        recommendation: result.recommendation,
        trainingBased: true,
      },
    };
  } catch (error) {
    console.error('Training-enhanced code review failed, using fallback:', error);
    return evaluateCodingFallback(code, maxPoints);
  }
}

// Re-export fallback functions
function evaluateShortAnswerFallback(answer: string, maxPoints: number): { score: number; feedback: string } {
  const trimmed = answer.trim().toLowerCase();
  const length = trimmed.length;
  
  const words = trimmed.split(/\s+/).filter(w => w.length > 2);
  const hasRealWords = words.some(word => 
    /^[a-z]+$/.test(word) && word.length >= 3 && /[aeiou]/.test(word)
  );
  
  if (!hasRealWords || words.length < 5) {
    return { score: 0, feedback: 'Answer does not contain meaningful content.' };
  }
  
  if (length < 50) return { score: 0, feedback: 'Answer is too brief.' };
  if (length < 100) return { score: maxPoints * 0.2, feedback: 'Very brief answer.' };
  if (length < 200) return { score: maxPoints * 0.35, feedback: 'Partial answer.' };
  if (length < 400) return { score: maxPoints * 0.5, feedback: 'Moderate answer.' };
  return { score: maxPoints * 0.6, feedback: 'Detailed answer. AI evaluation unavailable.' };
}

function evaluateCodingFallback(code: string, maxPoints: number): { score: number; feedback: string } {
  const trimmed = code.trim();
  const hasCodeStructure = 
    trimmed.includes('function') || trimmed.includes('=>') || 
    trimmed.includes('const ') || trimmed.includes('class ') ||
    trimmed.includes('if (') || trimmed.includes('for (');
  
  if (!hasCodeStructure || trimmed.length < 50) {
    return { score: 0, feedback: 'No valid code structure detected.' };
  }

  let score = 0;
  if (trimmed.includes('function') || trimmed.includes('=>')) score += maxPoints * 0.15;
  if (trimmed.includes('return')) score += maxPoints * 0.15;
  if (trimmed.includes('useState') || trimmed.includes('useEffect')) score += maxPoints * 0.15;
  if (trimmed.length > 150) score += maxPoints * 0.1;
  
  score = Math.min(score, maxPoints * 0.6);
  return { score: Math.round(score * 10) / 10, feedback: 'Basic code submitted. AI evaluation unavailable.' };
}

export async function checkOllamaHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/tags`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
