/**
 * AI-Powered Evaluation Module
 * Uses Ollama (local LLM) for intelligent grading
 */

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'mistral';

// Prompts for AI evaluation
const SHORT_ANSWER_PROMPT = `You are an expert technical interviewer evaluating a candidate's answer.

## Question
{{QUESTION}}

## Grading Rubric
{{RUBRIC}}

## Candidate's Answer
{{ANSWER}}

## Evaluation Criteria
Score from 0-10 based on:
1. **Technical Accuracy (40%)**: Is the information correct?
2. **Completeness (30%)**: Are all key points covered?
3. **Clarity (20%)**: Is the explanation clear and well-structured?
4. **Examples (10%)**: Are relevant examples provided?

## Instructions
- Be fair but rigorous
- Award partial credit for partially correct answers
- Consider the depth expected for a technical interview
- Provide specific, actionable feedback

Respond with ONLY valid JSON in this exact format:
{
  "score": <number 0-10>,
  "feedback": "<2-3 sentences explaining the score with specific strengths and improvements>"
}`;

const CODE_REVIEW_PROMPT = `You are a senior software engineer reviewing a candidate's code solution.

## Problem
{{PROBLEM}}

## Candidate's Code
\`\`\`{{LANGUAGE}}
{{CODE}}
\`\`\`

## Evaluation Criteria
Score from 0-100 based on:
1. **Correctness (40%)**: Does the code solve the problem?
2. **Code Quality (25%)**: Readability, naming, structure
3. **Best Practices (20%)**: Error handling, edge cases
4. **Efficiency (15%)**: Time/space complexity awareness

## Instructions
- Evaluate if the core logic is correct
- Check for proper use of required patterns/methods
- Consider code organization and clarity
- Note any bugs or edge cases missed

Respond with ONLY valid JSON in this exact format:
{
  "score": <number 0-100>,
  "feedback": "<3-4 sentences with specific technical feedback on strengths and areas for improvement>"
}`;

interface AIEvaluationResult {
  score: number;
  feedback: string;
}

/**
 * Call Ollama API for AI evaluation
 */
async function callOllama(prompt: string): Promise<string> {
  try {
    // Use a 30-second timeout for Ollama calls (faster fallback)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 seconds

    const response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
        format: 'json',
        options: {
          temperature: 0.3, // Lower temperature for more consistent grading
          num_predict: 300, // Reduced from 500 for faster responses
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
      console.error('Ollama API call timed out after 30 seconds');
    } else {
      console.error('Ollama API call failed:', error);
    }
    throw error;
  }
}

/**
 * Evaluate a short answer question using AI
 */
export async function evaluateShortAnswerWithAI(
  question: string,
  rubric: string,
  answer: string,
  maxPoints: number
): Promise<{ score: number; feedback: string }> {
  // If no answer provided
  if (!answer || answer.trim().length < 10) {
    return {
      score: 0,
      feedback: 'No answer or insufficient response provided.',
    };
  }

  try {
    const prompt = SHORT_ANSWER_PROMPT
      .replace('{{QUESTION}}', question)
      .replace('{{RUBRIC}}', rubric || 'Evaluate for technical accuracy, completeness, and clarity.')
      .replace('{{ANSWER}}', answer);

    const response = await callOllama(prompt);
    const result: AIEvaluationResult = JSON.parse(response);

    // Scale score to maxPoints (AI gives 0-10, we need to scale)
    const scaledScore = (Math.min(10, Math.max(0, result.score)) / 10) * maxPoints;

    return {
      score: Math.round(scaledScore * 10) / 10,
      feedback: result.feedback || 'Evaluation completed.',
    };
  } catch (error) {
    console.error('AI evaluation failed, using fallback:', error);
    return evaluateShortAnswerFallback(answer, maxPoints);
  }
}

/**
 * Evaluate a coding question using AI
 */
export async function evaluateCodingWithAI(
  problem: string,
  code: string,
  language: string,
  maxPoints: number
): Promise<{ score: number; feedback: string }> {
  // If no code provided
  if (!code || code.trim().length < 20) {
    return {
      score: 0,
      feedback: 'No code submitted or code is too short.',
    };
  }

  try {
    const prompt = CODE_REVIEW_PROMPT
      .replace('{{PROBLEM}}', problem)
      .replace('{{LANGUAGE}}', language || 'javascript')
      .replace('{{CODE}}', code);

    const response = await callOllama(prompt);
    const result: AIEvaluationResult = JSON.parse(response);

    // Scale score to maxPoints (AI gives 0-100, we need to scale)
    const scaledScore = (Math.min(100, Math.max(0, result.score)) / 100) * maxPoints;

    return {
      score: Math.round(scaledScore * 10) / 10,
      feedback: result.feedback || 'Code review completed.',
    };
  } catch (error) {
    console.error('AI code review failed, using fallback:', error);
    return evaluateCodingFallback(code, maxPoints);
  }
}

/**
 * Fallback evaluation for short answers when AI is unavailable
 * Uses strict keyword matching - no credit for gibberish
 */
function evaluateShortAnswerFallback(answer: string, maxPoints: number): { score: number; feedback: string } {
  const trimmed = answer.trim().toLowerCase();
  const length = trimmed.length;
  
  // Check if answer contains actual words (not gibberish)
  const words = trimmed.split(/\s+/).filter(w => w.length > 2);
  const hasRealWords = words.some(word => 
    /^[a-z]+$/.test(word) && word.length >= 3 && 
    // Common English patterns - must have vowels
    /[aeiou]/.test(word)
  );
  
  // Reject gibberish or very short answers
  if (!hasRealWords || words.length < 5) {
    return { score: 0, feedback: 'Answer does not contain meaningful content. Please provide a proper response.' };
  }
  
  if (length < 50) {
    return { score: 0, feedback: 'Answer is too brief. Please provide more detail.' };
  }
  if (length < 100) {
    return { score: maxPoints * 0.2, feedback: 'Very brief answer. Needs significant elaboration.' };
  }
  if (length < 200) {
    return { score: maxPoints * 0.35, feedback: 'Partial answer. Consider elaborating on key concepts.' };
  }
  if (length < 400) {
    return { score: maxPoints * 0.5, feedback: 'Moderate answer. Could include more specific examples.' };
  }
  return { score: maxPoints * 0.6, feedback: 'Detailed answer. AI evaluation unavailable for full assessment.' };
}

/**
 * Fallback evaluation for coding when AI is unavailable
 * Requires actual code structure - no credit for gibberish
 */
function evaluateCodingFallback(code: string, maxPoints: number): { score: number; feedback: string } {
  const trimmed = code.trim();
  
  // Check if it looks like actual code (has programming constructs)
  const hasCodeStructure = 
    trimmed.includes('function') || 
    trimmed.includes('=>') || 
    trimmed.includes('const ') || 
    trimmed.includes('let ') || 
    trimmed.includes('var ') ||
    trimmed.includes('class ') ||
    trimmed.includes('if (') ||
    trimmed.includes('for (') ||
    trimmed.includes('while (');
  
  // Reject non-code submissions
  if (!hasCodeStructure || trimmed.length < 50) {
    return { score: 0, feedback: 'No valid code structure detected. Please write actual code.' };
  }

  let score = 0;
  const feedback: string[] = [];

  // Check for basic code structure
  if (trimmed.includes('function') || trimmed.includes('=>')) {
    score += maxPoints * 0.15;
    feedback.push('Function structure detected.');
  }

  if (trimmed.includes('return')) {
    score += maxPoints * 0.15;
    feedback.push('Return statement present.');
  }

  if (trimmed.includes('//') || trimmed.includes('/*')) {
    score += maxPoints * 0.05;
    feedback.push('Comments included.');
  }

  // Check for common patterns based on question type
  if (trimmed.includes('useState') || trimmed.includes('useEffect')) {
    score += maxPoints * 0.15;
    feedback.push('React hooks used.');
  }
  
  if (trimmed.includes('setTimeout') || trimmed.includes('clearTimeout')) {
    score += maxPoints * 0.1;
    feedback.push('Timer functions used.');
  }

  if (trimmed.includes('async') || trimmed.includes('await') || trimmed.includes('Promise')) {
    score += maxPoints * 0.1;
    feedback.push('Async patterns detected.');
  }

  // Reasonable code length bonus
  if (trimmed.length > 150) score += maxPoints * 0.05;
  if (trimmed.length > 300) score += maxPoints * 0.05;

  // Cap at 60% for fallback (AI should do proper evaluation)
  score = Math.min(score, maxPoints * 0.6);

  return {
    score: Math.round(score * 10) / 10,
    feedback: feedback.length > 0 
      ? feedback.join(' ') + ' AI evaluation unavailable for full code review.'
      : 'Basic code submitted. AI evaluation unavailable for detailed review.',
  };
}

/**
 * Check if Ollama is available
 */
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

/**
 * Get evaluation mode (AI or fallback)
 */
export async function getEvaluationMode(): Promise<'ai' | 'fallback'> {
  const isAvailable = await checkOllamaHealth();
  return isAvailable ? 'ai' : 'fallback';
}

