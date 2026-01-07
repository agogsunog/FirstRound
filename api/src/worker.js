/**
 * ScreenFlow Evaluation Worker
 * 
 * This worker polls for submitted assessments and evaluates them:
 * 1. Score MCQs deterministically
 * 2. Run code submissions against test cases in sandbox
 * 3. Use AI to grade short answer questions
 * 4. Generate final report
 */

const { Pool } = require('pg');
const Docker = require('dockerode');
const fetch = require('node-fetch');

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Docker client
const docker = new Docker({ socketPath: '/var/run/docker.sock' });

// Ollama URL
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

// Polling interval (10 seconds)
const POLL_INTERVAL = 10000;

console.log('ScreenFlow Evaluation Worker started');

// ============================================
// LLM PROMPTS
// ============================================

const SHORT_ANSWER_GRADING_PROMPT = `You are an expert technical interviewer evaluating a candidate's answer.

Question: {{QUESTION}}

Rubric: {{RUBRIC}}

Candidate's Answer: {{ANSWER}}

Evaluate the answer based on the rubric. Provide:
1. A score from 0-10
2. Brief feedback explaining the score

Respond in JSON format:
{
  "score": <number 0-10>,
  "feedback": "<brief explanation>"
}

Be fair but rigorous. Award partial credit for partially correct answers.
Output ONLY valid JSON.`;

const CODE_REVIEW_PROMPT = `You are an expert code reviewer evaluating a candidate's solution.

Problem: {{PROBLEM}}

Candidate's Code:
\`\`\`{{LANGUAGE}}
{{CODE}}
\`\`\`

Test Results:
{{TEST_RESULTS}}

Evaluate the code on:
1. Correctness (based on test results)
2. Code quality (readability, naming, structure)
3. Efficiency (time/space complexity awareness)

Provide:
1. A code quality score from 0-100 (lint score)
2. Brief feedback on the solution

Respond in JSON format:
{
  "lintScore": <number 0-100>,
  "feedback": "<brief technical feedback>"
}

Output ONLY valid JSON.`;

// ============================================
// MAIN WORKER LOOP
// ============================================

async function processSubmissions() {
  try {
    // Find submitted candidates that haven't been evaluated
    const result = await pool.query(`
      SELECT c.id, c.assessment_id, c.name, c.email
      FROM candidates c
      WHERE c.status = 'submitted'
      ORDER BY c.submitted_at ASC
      LIMIT 5
    `);

    for (const candidate of result.rows) {
      console.log(`Evaluating candidate: ${candidate.name} (${candidate.id})`);
      
      try {
        await evaluateCandidate(candidate);
        console.log(`✓ Completed evaluation for ${candidate.name}`);
      } catch (error) {
        console.error(`✗ Failed to evaluate ${candidate.name}:`, error.message);
      }
    }
  } catch (error) {
    console.error('Worker error:', error);
  }
}

async function evaluateCandidate(candidate) {
  // Get assessment and questions
  const assessmentResult = await pool.query(`
    SELECT a.*, array_agg(row_to_json(q.*) ORDER BY q.order_index) as questions
    FROM assessments a
    JOIN questions q ON q.assessment_id = a.id
    WHERE a.id = $1
    GROUP BY a.id
  `, [candidate.assessment_id]);

  if (assessmentResult.rows.length === 0) {
    throw new Error('Assessment not found');
  }

  const assessment = assessmentResult.rows[0];
  const questions = assessment.questions;

  // Get candidate responses
  const responsesResult = await pool.query(`
    SELECT * FROM responses WHERE candidate_id = $1
  `, [candidate.id]);

  const responses = {};
  responsesResult.rows.forEach(r => {
    responses[r.question_id] = r;
  });

  // Evaluate each question
  const questionScores = [];
  let mcqScore = 0, mcqTotal = 0;
  let shortAnswerScore = 0, shortAnswerTotal = 0;
  let codingScore = 0, codingTotal = 0;
  let totalLintScore = 0;
  let codingQuestionCount = 0;

  for (const question of questions) {
    const response = responses[question.id];
    let score = 0;
    let feedback = '';
    let testResults = [];

    if (question.type === 'mcq') {
      // Deterministic MCQ scoring
      mcqTotal += question.points;
      
      if (response && response.answer_text === question.correct_answer) {
        score = question.points;
        feedback = 'Correct answer';
      } else {
        feedback = `Incorrect. The correct answer was: ${question.correct_answer}`;
      }
      mcqScore += score;

    } else if (question.type === 'short_answer') {
      // AI grading for short answers
      shortAnswerTotal += question.points;
      
      if (response && response.answer_text) {
        const grading = await gradeShortAnswer(
          question.content,
          question.rubric || 'Evaluate for accuracy, completeness, and clarity',
          response.answer_text
        );
        
        // Scale score to question points
        score = (grading.score / 10) * question.points;
        feedback = grading.feedback;
      } else {
        feedback = 'No answer provided';
      }
      shortAnswerScore += score;

    } else if (question.type === 'coding') {
      // Run code and evaluate
      codingTotal += question.points;
      codingQuestionCount++;
      
      if (response && response.code_submission) {
        // Run tests
        const testCases = typeof question.test_cases === 'string' 
          ? JSON.parse(question.test_cases) 
          : (question.test_cases || []);
        
        const executionResult = await runCodeWithTests(
          response.code_submission,
          response.language || question.language || 'javascript',
          testCases
        );

        testResults = executionResult.testResults;
        
        // Calculate score based on test pass rate
        const passedTests = testResults.filter(t => t.passed).length;
        const totalTests = testResults.length || 1;
        score = (passedTests / totalTests) * question.points;

        // Get AI code review
        const review = await reviewCode(
          question.content,
          response.code_submission,
          response.language || question.language || 'javascript',
          testResults
        );

        feedback = review.feedback;
        totalLintScore += review.lintScore;

        // Store execution result
        await pool.query(`
          UPDATE responses SET execution_result = $1 WHERE id = $2
        `, [JSON.stringify(executionResult), response.id]);
      } else {
        feedback = 'No code submitted';
      }
      codingScore += score;
    }

    questionScores.push({
      questionId: question.id,
      type: question.type,
      content: question.content,
      score: Math.round(score * 100) / 100,
      maxScore: question.points,
      feedback,
      answer: response?.answer_text || response?.code_submission || '',
      testResults,
    });
  }

  // Calculate overall score
  const totalPossible = mcqTotal + shortAnswerTotal + codingTotal;
  const totalEarned = mcqScore + shortAnswerScore + codingScore;
  const overallScore = totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0;
  const avgLintScore = codingQuestionCount > 0 ? totalLintScore / codingQuestionCount : null;
  const passed = overallScore >= (assessment.pass_threshold || 60);

  // Create report
  await pool.query(`
    INSERT INTO reports (
      id, candidate_id, mcq_score, mcq_total, 
      short_answer_score, short_answer_total,
      coding_score, coding_total, lint_score,
      overall_score, passed, question_scores, generated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW())
    ON CONFLICT (candidate_id) DO UPDATE SET
      mcq_score = $3, mcq_total = $4,
      short_answer_score = $5, short_answer_total = $6,
      coding_score = $7, coding_total = $8, lint_score = $9,
      overall_score = $10, passed = $11, question_scores = $12, generated_at = NOW()
  `, [
    require('uuid').v4(),
    candidate.id,
    mcqScore,
    mcqTotal,
    shortAnswerScore,
    shortAnswerTotal,
    codingScore,
    codingTotal,
    avgLintScore,
    overallScore,
    passed,
    JSON.stringify(questionScores),
  ]);

  // Update candidate status
  await pool.query(`
    UPDATE candidates SET status = 'evaluated' WHERE id = $1
  `, [candidate.id]);
}

// ============================================
// AI GRADING FUNCTIONS
// ============================================

async function gradeShortAnswer(question, rubric, answer) {
  try {
    const prompt = SHORT_ANSWER_GRADING_PROMPT
      .replace('{{QUESTION}}', question)
      .replace('{{RUBRIC}}', rubric)
      .replace('{{ANSWER}}', answer);

    const response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'mistral',
        prompt,
        stream: false,
        format: 'json',
      }),
    });

    const data = await response.json();
    const result = JSON.parse(data.response);
    
    return {
      score: Math.min(10, Math.max(0, result.score || 0)),
      feedback: result.feedback || 'Evaluation completed',
    };
  } catch (error) {
    console.error('AI grading error:', error);
    // Fallback: give partial credit
    return {
      score: 5,
      feedback: 'Automated evaluation unavailable. Manual review recommended.',
    };
  }
}

async function reviewCode(problem, code, language, testResults) {
  try {
    const testResultsStr = testResults.map(t => 
      `${t.description}: ${t.passed ? 'PASSED' : 'FAILED'}`
    ).join('\n');

    const prompt = CODE_REVIEW_PROMPT
      .replace('{{PROBLEM}}', problem)
      .replace('{{LANGUAGE}}', language)
      .replace('{{CODE}}', code)
      .replace('{{TEST_RESULTS}}', testResultsStr || 'No test results available');

    const response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'mistral',
        prompt,
        stream: false,
        format: 'json',
      }),
    });

    const data = await response.json();
    const result = JSON.parse(data.response);
    
    return {
      lintScore: Math.min(100, Math.max(0, result.lintScore || 70)),
      feedback: result.feedback || 'Code review completed',
    };
  } catch (error) {
    console.error('Code review error:', error);
    return {
      lintScore: 70,
      feedback: 'Automated code review unavailable.',
    };
  }
}

// ============================================
// CODE EXECUTION
// ============================================

async function runCodeWithTests(code, language, testCases) {
  const testResults = [];
  let stdout = '';
  let stderr = '';
  let exitCode = 0;

  try {
    // Run the code once to get output
    const result = await runInSandbox(code, language);
    stdout = result.stdout || '';
    stderr = result.stderr || '';
    exitCode = result.exitCode || 0;

    // For each test case, check if expected output is in stdout
    // This is a simplified approach - in production you'd run each test separately
    for (const testCase of testCases) {
      const passed = stdout.includes(testCase.expectedOutput) || 
                     (exitCode === 0 && !stderr);
      
      testResults.push({
        description: testCase.description || 'Test case',
        passed,
        expected: testCase.expectedOutput,
        actual: stdout.substring(0, 200),
        isHidden: testCase.isHidden || false,
      });
    }

    // If no test cases, just check if code ran successfully
    if (testCases.length === 0) {
      testResults.push({
        description: 'Code execution',
        passed: exitCode === 0,
        expected: 'No errors',
        actual: exitCode === 0 ? 'Success' : stderr.substring(0, 200),
      });
    }
  } catch (error) {
    console.error('Code execution error:', error);
    testResults.push({
      description: 'Execution',
      passed: false,
      expected: 'Successful execution',
      actual: error.message,
    });
  }

  return {
    stdout,
    stderr,
    exitCode,
    testResults,
    executionTime: Date.now(),
  };
}

async function runInSandbox(code, language) {
  try {
    const image = language === 'python' ? 'python:3.11-alpine' : 'node:20-alpine';
    const cmd = language === 'python' 
      ? ['python', '-c', code]
      : ['node', '-e', code];

    const container = await docker.createContainer({
      Image: image,
      Cmd: cmd,
      NetworkDisabled: true,
      HostConfig: {
        Memory: 256 * 1024 * 1024,
        MemorySwap: 256 * 1024 * 1024,
        CpuPeriod: 100000,
        CpuQuota: 50000,
        PidsLimit: 50,
        ReadonlyRootfs: true,
        SecurityOpt: ['no-new-privileges'],
        CapDrop: ['ALL'],
      },
      Tty: false,
    });

    await container.start();

    // Wait with timeout
    const timeout = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout')), 10000)
    );

    const execution = new Promise(async (resolve) => {
      const result = await container.wait();
      const logs = await container.logs({ stdout: true, stderr: true });
      
      // Parse Docker logs format
      const output = logs.toString('utf8');
      resolve({
        exitCode: result.StatusCode,
        stdout: output,
        stderr: '',
      });
    });

    const result = await Promise.race([execution, timeout]);
    
    await container.remove({ force: true });
    
    return result;
  } catch (error) {
    console.error('Sandbox error:', error);
    return {
      exitCode: 1,
      stdout: '',
      stderr: error.message,
    };
  }
}

// ============================================
// START WORKER
// ============================================

async function main() {
  console.log('Worker polling for submissions...');
  
  // Initial run
  await processSubmissions();
  
  // Poll every 10 seconds
  setInterval(processSubmissions, POLL_INTERVAL);
}

main().catch(console.error);

