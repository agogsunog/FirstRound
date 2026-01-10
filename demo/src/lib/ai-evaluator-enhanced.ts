/**
 * Enhanced AI-Powered Evaluation Module
 * Uses QnA training data rubrics for more accurate evaluation
 */

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'mistral';

// Load training examples for better context
const TRAINING_EXAMPLES = {
  excellent: "Excellent responses show: deep technical understanding, specific tool names and commands, real-world examples, prioritization and trade-offs, practical experience indicators.",
  good: "Good responses show: solid understanding, some specific details, basic prioritization, minor gaps in depth.",
  poor: "Poor responses show: very vague answers, no specific technical details, generic textbook answers, lack of practical experience.",
  ai_generated: "AI-generated responses often contain: filler phrases ('it's worth noting', 'delve into', 'furthermore'), overly formal structure, perfect formatting without substance, overly complete coverage without prioritization."
};

// Enhanced prompt using QnA evaluation structure with training examples
const ENHANCED_SHORT_ANSWER_PROMPT = `You are a technical interview evaluator for software engineering positions. Evaluate candidate responses based on the provided rubric. Be critical but fair. Look for practical experience indicators, not just theoretical knowledge.

## Training Context
${TRAINING_EXAMPLES.excellent}
${TRAINING_EXAMPLES.good}
${TRAINING_EXAMPLES.poor}
${TRAINING_EXAMPLES.ai_generated}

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

## AI Detection Guidelines
Detect potential AI-generated answers by checking for:
- Overly generic responses without specific technical details
- Perfect structure without substance
- Filler phrases like "it's worth noting", "delve into", "furthermore", "in conclusion"
- Overly complete coverage without prioritization
- Textbook answers that miss real-world nuances

Real engineers often use imperfect language but demonstrate deep understanding through:
- Specific tool names and commands
- Real-world examples from experience
- Prioritization based on impact
- Trade-off discussions

---

## Your Evaluation:

Evaluate the response and provide scores for each rubric category:

1. **Accuracy Score (0-{{ACCURACY_WEIGHT}}):** [Score with detailed justification]
   - Check: {{ACCURACY_CRITERIA}}

2. **Completeness Score (0-{{COMPLETENESS_WEIGHT}}):** [Score with detailed justification]
   - Check: {{COMPLETENESS_CRITERIA}}

3. **Clarity Score (0-{{CLARITY_WEIGHT}}):** [Score with detailed justification]
   - Check: {{CLARITY_CRITERIA}}

4. **Examples Score (0-{{EXAMPLES_WEIGHT}}):** [Score with detailed justification]
   - Check: {{EXAMPLES_CRITERIA}}

5. **AI Detection Confidence (0-100):** [Confidence that response is AI-generated with reasoning]
   - 0-30: Likely human-written
   - 31-70: Possibly AI-assisted
   - 71-100: Likely AI-generated

6. **Total Score:** [Sum of 1-4, before AI penalty]

7. **Final Score (after AI penalty):** [Total Score - penalty if AI confidence > 70%]

8. **Grade:** [A+/A/B+/B/C+/C/D based on final score]

9. **Key Strengths:** [List 2-3 specific strengths]

10. **Key Weaknesses:** [List 2-3 specific areas for improvement]

11. **Detailed Feedback:** [2-3 sentences with specific technical feedback]

Respond with ONLY valid JSON in this exact format:
{
  "accuracy": <number 0-{{ACCURACY_WEIGHT}}>,
  "completeness": <number 0-{{COMPLETENESS_WEIGHT}}>,
  "clarity": <number 0-{{CLARITY_WEIGHT}}>,
  "examples": <number 0-{{EXAMPLES_WEIGHT}}>,
  "totalScore": <sum of above>,
  "aiConfidence": <number 0-100>,
  "finalScore": <totalScore after AI penalty>,
  "grade": "<A+/A/B+/B/C+/C/D>",
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "feedback": "<detailed feedback>"
}`;

const ENHANCED_CODE_REVIEW_PROMPT = `You are a code reviewer evaluating technical interview coding submissions. Focus on: correctness (does it work?), code quality (is it readable and maintainable?), best practices (does it follow language idioms?), efficiency (is it performant?).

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

## AI/Plagiarism Detection
Check for signs of copy-pasted solutions:
- Perfect formatting but logical errors
- Unused variables or imports
- Over-engineered solutions for simple problems
- Comments explaining obvious code
- Perfect variable naming but logical errors

---

## Your Evaluation:

1. **Correctness (0-{{CORRECTNESS_WEIGHT}}):** [Does code solve the problem correctly?]
   - Check: {{CORRECTNESS_CRITERIA}}

2. **Code Quality (0-{{CODE_QUALITY_WEIGHT}}):** [Readability, naming, structure]
   - Check: {{CODE_QUALITY_CRITERIA}}

3. **Best Practices (0-{{BEST_PRACTICES_WEIGHT}}):** [Language idioms, error handling]
   - Check: {{BEST_PRACTICES_CRITERIA}}

4. **Efficiency (0-{{EFFICIENCY_WEIGHT}}):** [Time/space complexity, performance]
   - Check: {{EFFICIENCY_CRITERIA}}

5. **AI/Plagiarism Detection (0-100):** [Confidence response is copied/AI-generated]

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

interface EnhancedEvaluationResult {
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
  finalScore: number;
  grade?: string;
  strengths?: string[];
  weaknesses?: string[];
  issues?: string[];
  recommendation?: string;
  feedback: string;
}

/**
 * Call Ollama API for AI evaluation
 */
async function callOllama(prompt: string): Promise<string> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000); // 45 seconds for enhanced evaluation

    const response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
        format: 'json',
        options: {
          temperature: 0.2, // Lower for more consistent grading
          num_predict: 500, // More tokens for detailed evaluation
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
 * Parse rubric from QnA format to prompt variables
 */
function parseRubric(rubric: string | null): {
  accuracy: { weight: number; criteria: string[] };
  completeness: { weight: number; criteria: string[] };
  clarity: { weight: number; criteria: string[] };
  examples: { weight: number; criteria: string[] };
} {
  // Default rubric if not provided
  const defaultRubric = {
    accuracy: { weight: 40, criteria: ['Technical correctness', 'Understanding of concepts'] },
    completeness: { weight: 30, criteria: ['Coverage of key points', 'Addresses all aspects'] },
    clarity: { weight: 20, criteria: ['Clear explanation', 'Well-structured response'] },
    examples: { weight: 10, criteria: ['Relevant examples provided'] },
  };

  if (!rubric) return defaultRubric;

  // Try to parse structured rubric from QnA format
  try {
    // Check if rubric contains structured format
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
 * Enhanced evaluation using QnA rubrics
 */
export async function evaluateShortAnswerEnhanced(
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
    const parsedRubric = parseRubric(rubric);
    
    const prompt = ENHANCED_SHORT_ANSWER_PROMPT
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
    const result: EnhancedEvaluationResult = JSON.parse(response);

    // Calculate final score with AI penalty
    let finalScore = result.finalScore || result.totalScore;
    
    // Apply AI penalty if confidence is high
    if (result.aiConfidence > 70) {
      const penalty = result.aiConfidence > 95 ? 0.5 : result.aiConfidence > 85 ? 0.3 : 0.15;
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
        aiConfidence: result.aiConfidence,
        grade: result.grade,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
      },
    };
  } catch (error) {
    console.error('Enhanced AI evaluation failed, using fallback:', error);
    // Fallback to basic evaluation
    return evaluateShortAnswerFallback(answer, maxPoints);
  }
}

/**
 * Enhanced code evaluation using QnA rubrics
 */
export async function evaluateCodingEnhanced(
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
    // Parse coding rubric
    const parsedRubric = parseRubric(rubric);
    
    const prompt = ENHANCED_CODE_REVIEW_PROMPT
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
    const result: EnhancedEvaluationResult = JSON.parse(response);

    // Apply AI penalty
    let finalScore = result.totalScore;
    if (result.aiConfidence > 70) {
      const penalty = result.aiConfidence > 95 ? 0.5 : result.aiConfidence > 85 ? 0.3 : 0.15;
      finalScore = finalScore * (1 - penalty);
    }

    // Scale to maxPoints (coding is 0-100 scale)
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
      },
    };
  } catch (error) {
    console.error('Enhanced AI code review failed, using fallback:', error);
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
