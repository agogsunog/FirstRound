const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Docker = require('dockerode');
const fetch = require('node-fetch');

const app = express();
const port = process.env.PORT || 3001;

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Docker client
const docker = new Docker({ socketPath: '/var/run/docker.sock' });

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============================================
// ADMIN ENDPOINTS
// ============================================

// Get all assessments
app.get('/admin/assessments', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        a.*,
        COUNT(DISTINCT c.id) as candidate_count,
        COUNT(DISTINCT CASE WHEN c.status = 'evaluated' THEN c.id END) as completed_count
      FROM assessments a
      LEFT JOIN candidates c ON c.assessment_id = a.id
      GROUP BY a.id
      ORDER BY a.created_at DESC
    `);
    res.json({ assessments: result.rows });
  } catch (error) {
    console.error('Error fetching assessments:', error);
    res.status(500).json({ error: 'Failed to fetch assessments' });
  }
});

// Get assessment details
app.get('/admin/assessments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const assessmentResult = await pool.query(
      'SELECT * FROM assessments WHERE id = $1',
      [id]
    );
    
    if (assessmentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    const questionsResult = await pool.query(
      'SELECT * FROM questions WHERE assessment_id = $1 ORDER BY order_index',
      [id]
    );

    res.json({
      assessment: {
        ...assessmentResult.rows[0],
        questions: questionsResult.rows,
      },
    });
  } catch (error) {
    console.error('Error fetching assessment:', error);
    res.status(500).json({ error: 'Failed to fetch assessment' });
  }
});

// Get candidates for an assessment
app.get('/admin/assessments/:id/candidates', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(`
      SELECT 
        c.*,
        r.overall_score,
        r.passed
      FROM candidates c
      LEFT JOIN reports r ON r.candidate_id = c.id
      WHERE c.assessment_id = $1
      ORDER BY c.created_at DESC
    `, [id]);

    res.json({ candidates: result.rows });
  } catch (error) {
    console.error('Error fetching candidates:', error);
    res.status(500).json({ error: 'Failed to fetch candidates' });
  }
});

// Generate assessment from JD
app.post('/admin/assessments/generate', async (req, res) => {
  try {
    const { jd_text, track, seniority, time_limit_minutes } = req.body;

    // Generate assessment using Ollama
    const assessment = await generateAssessmentWithAI(jd_text, track, seniority);

    res.json({ assessment });
  } catch (error) {
    console.error('Error generating assessment:', error);
    // Fallback to template-based generation
    const fallbackAssessment = generateFallbackAssessment(req.body.track, req.body.seniority);
    res.json({ assessment: fallbackAssessment });
  }
});

// Create assessment
app.post('/admin/assessments', async (req, res) => {
  try {
    const { 
      title, track, seniority, jd_text, competency_matrix,
      time_limit_minutes, status, pass_threshold, questions 
    } = req.body;

    const assessmentId = uuidv4();

    // Insert assessment
    await pool.query(`
      INSERT INTO assessments (id, title, track, seniority, jd_text, competency_matrix, time_limit_minutes, status, pass_threshold)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `, [
      assessmentId,
      title,
      track,
      seniority,
      jd_text,
      JSON.stringify(competency_matrix),
      time_limit_minutes || 60,
      status || 'published',
      pass_threshold || 60,
    ]);

    // Insert questions
    if (questions && questions.length > 0) {
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        await pool.query(`
          INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, rubric, test_cases, starter_code, language, points, order_index)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        `, [
          uuidv4(),
          assessmentId,
          q.type,
          q.content,
          q.options ? JSON.stringify(q.options) : null,
          q.correct_answer,
          q.rubric,
          q.test_cases ? JSON.stringify(q.test_cases) : null,
          q.starter_code,
          q.language,
          q.points || 10,
          i + 1,
        ]);
      }
    }

    res.json({ 
      success: true, 
      assessmentId,
      link: `/assess/${assessmentId}`,
    });
  } catch (error) {
    console.error('Error creating assessment:', error);
    res.status(500).json({ error: 'Failed to create assessment' });
  }
});

// Get report for a candidate
app.get('/admin/reports/:candidateId', async (req, res) => {
  try {
    const { candidateId } = req.params;

    const reportResult = await pool.query(`
      SELECT r.*, 
             c.name as candidate_name, c.email as candidate_email, 
             c.started_at, c.submitted_at,
             a.title as assessment_title, a.track, a.seniority, a.pass_threshold
      FROM reports r
      JOIN candidates c ON c.id = r.candidate_id
      JOIN assessments a ON a.id = c.assessment_id
      WHERE r.candidate_id = $1
    `, [candidateId]);

    if (reportResult.rows.length === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const report = reportResult.rows[0];

    res.json({
      report: {
        id: report.id,
        candidate: {
          id: candidateId,
          name: report.candidate_name,
          email: report.candidate_email,
          started_at: report.started_at,
          submitted_at: report.submitted_at,
        },
        assessment: {
          id: report.assessment_id,
          title: report.assessment_title,
          track: report.track,
          seniority: report.seniority,
          pass_threshold: report.pass_threshold,
        },
        mcq_score: parseFloat(report.mcq_score) || 0,
        mcq_total: report.mcq_total || 0,
        short_answer_score: parseFloat(report.short_answer_score) || 0,
        short_answer_total: report.short_answer_total || 0,
        coding_score: parseFloat(report.coding_score) || 0,
        coding_total: report.coding_total || 0,
        lint_score: parseFloat(report.lint_score) || 0,
        overall_score: parseFloat(report.overall_score) || 0,
        passed: report.passed,
        question_scores: report.question_scores || [],
        generated_at: report.generated_at,
      },
    });
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

// Export report
app.get('/admin/reports/:candidateId/export', async (req, res) => {
  try {
    const { candidateId } = req.params;
    const { format } = req.query;

    const reportResult = await pool.query(`
      SELECT r.*, 
             c.name as candidate_name, c.email as candidate_email, 
             c.started_at, c.submitted_at,
             a.title as assessment_title, a.track, a.seniority, a.pass_threshold
      FROM reports r
      JOIN candidates c ON c.id = r.candidate_id
      JOIN assessments a ON a.id = c.assessment_id
      WHERE r.candidate_id = $1
    `, [candidateId]);

    if (reportResult.rows.length === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const report = reportResult.rows[0];

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename=report-${candidateId}.json`);
      res.json(report);
    } else {
      // Generate HTML report
      const html = generateHTMLReport(report);
      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Content-Disposition', `attachment; filename=report-${candidateId}.html`);
      res.send(html);
    }
  } catch (error) {
    console.error('Error exporting report:', error);
    res.status(500).json({ error: 'Failed to export report' });
  }
});

// ============================================
// CANDIDATE ENDPOINTS
// ============================================

// Validate access code
app.post('/assess/validate', async (req, res) => {
  try {
    const { accessCode } = req.body;

    // Check if it's an assessment ID
    const assessmentResult = await pool.query(
      'SELECT id FROM assessments WHERE id = $1 AND status = $2',
      [accessCode, 'published']
    );

    if (assessmentResult.rows.length > 0) {
      return res.json({ 
        valid: true, 
        type: 'assessment',
        assessmentId: assessmentResult.rows[0].id,
      });
    }

    // Check if it's a candidate token
    const candidateResult = await pool.query(
      'SELECT c.*, a.id as assessment_id FROM candidates c JOIN assessments a ON a.id = c.assessment_id WHERE c.access_token = $1',
      [accessCode]
    );

    if (candidateResult.rows.length > 0) {
      return res.json({
        valid: true,
        type: 'candidate',
        assessmentId: candidateResult.rows[0].assessment_id,
        token: accessCode,
      });
    }

    res.json({ valid: false, error: 'Invalid access code' });
  } catch (error) {
    console.error('Error validating access code:', error);
    res.status(500).json({ valid: false, error: 'Validation failed' });
  }
});

// Get assessment for candidate
app.get('/assess/:assessmentId', async (req, res) => {
  try {
    const { assessmentId } = req.params;

    const assessmentResult = await pool.query(
      'SELECT id, title, track, seniority, time_limit_minutes FROM assessments WHERE id = $1 AND status = $2',
      [assessmentId, 'published']
    );

    if (assessmentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    const questionsResult = await pool.query(`
      SELECT id, type, content, options, starter_code, language, points, order_index
      FROM questions 
      WHERE assessment_id = $1 
      ORDER BY order_index
    `, [assessmentId]);

    // Remove correct answers from options for MCQs
    const sanitizedQuestions = questionsResult.rows.map(q => {
      if (q.type === 'mcq' && q.options) {
        const options = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
        return {
          ...q,
          options: options.map(({ id, text }) => ({ id, text })),
        };
      }
      return q;
    });

    res.json({
      assessment: {
        ...assessmentResult.rows[0],
        questions: sanitizedQuestions,
      },
    });
  } catch (error) {
    console.error('Error fetching assessment:', error);
    res.status(500).json({ error: 'Failed to fetch assessment' });
  }
});

// Register candidate
app.post('/assess/:assessmentId/register', async (req, res) => {
  try {
    const { assessmentId } = req.params;
    const { name, email } = req.body;

    // Check if assessment exists
    const assessmentResult = await pool.query(
      'SELECT time_limit_minutes FROM assessments WHERE id = $1 AND status = $2',
      [assessmentId, 'published']
    );

    if (assessmentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    // Check if candidate already exists
    const existingCandidate = await pool.query(
      'SELECT id, access_token, status FROM candidates WHERE assessment_id = $1 AND email = $2',
      [assessmentId, email]
    );

    if (existingCandidate.rows.length > 0) {
      const candidate = existingCandidate.rows[0];
      if (candidate.status === 'submitted' || candidate.status === 'evaluated') {
        return res.status(400).json({ error: 'You have already submitted this assessment' });
      }
      return res.json({
        token: candidate.access_token,
        timeRemaining: assessmentResult.rows[0].time_limit_minutes * 60,
      });
    }

    // Create new candidate
    const token = uuidv4().replace(/-/g, '');
    const candidateId = uuidv4();

    await pool.query(`
      INSERT INTO candidates (id, assessment_id, name, email, access_token, status, started_at, time_remaining_seconds)
      VALUES ($1, $2, $3, $4, $5, 'in_progress', NOW(), $6)
    `, [
      candidateId,
      assessmentId,
      name,
      email,
      token,
      assessmentResult.rows[0].time_limit_minutes * 60,
    ]);

    res.json({
      token,
      timeRemaining: assessmentResult.rows[0].time_limit_minutes * 60,
    });
  } catch (error) {
    console.error('Error registering candidate:', error);
    res.status(500).json({ error: 'Failed to register' });
  }
});

// Check existing session
app.get('/assess/session/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const candidateResult = await pool.query(`
      SELECT c.*, a.time_limit_minutes
      FROM candidates c
      JOIN assessments a ON a.id = c.assessment_id
      WHERE c.access_token = $1
    `, [token]);

    if (candidateResult.rows.length === 0) {
      return res.json({ valid: false });
    }

    const candidate = candidateResult.rows[0];

    // Get existing responses
    const responsesResult = await pool.query(
      'SELECT question_id, answer_text, code_submission, language FROM responses WHERE candidate_id = $1',
      [candidate.id]
    );

    const responses = {};
    responsesResult.rows.forEach(r => {
      responses[r.question_id] = {
        questionId: r.question_id,
        answer: r.answer_text,
        code: r.code_submission,
        language: r.language,
      };
    });

    res.json({
      valid: true,
      status: candidate.status,
      timeRemaining: candidate.time_remaining_seconds,
      responses,
    });
  } catch (error) {
    console.error('Error checking session:', error);
    res.status(500).json({ valid: false });
  }
});

// Save progress
app.post('/assess/save', async (req, res) => {
  try {
    const { token, responses, timeRemaining } = req.body;

    const candidateResult = await pool.query(
      'SELECT id FROM candidates WHERE access_token = $1 AND status = $2',
      [token, 'in_progress']
    );

    if (candidateResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid session' });
    }

    const candidateId = candidateResult.rows[0].id;

    // Update time remaining
    await pool.query(
      'UPDATE candidates SET time_remaining_seconds = $1 WHERE id = $2',
      [timeRemaining, candidateId]
    );

    // Save responses
    for (const [questionId, response] of Object.entries(responses)) {
      await pool.query(`
        INSERT INTO responses (id, candidate_id, question_id, answer_text, code_submission, language)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (candidate_id, question_id) 
        DO UPDATE SET answer_text = $4, code_submission = $5, language = $6, updated_at = NOW()
      `, [
        uuidv4(),
        candidateId,
        questionId,
        response.answer || null,
        response.code || null,
        response.language || null,
      ]);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error saving progress:', error);
    res.status(500).json({ error: 'Failed to save' });
  }
});

// Run code
app.post('/assess/run-code', async (req, res) => {
  try {
    const { token, questionId, code, language } = req.body;

    // Verify candidate
    const candidateResult = await pool.query(
      'SELECT id FROM candidates WHERE access_token = $1',
      [token]
    );

    if (candidateResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid session' });
    }

    // Run code in sandbox
    const result = await runCodeInSandbox(code, language);

    res.json(result);
  } catch (error) {
    console.error('Error running code:', error);
    res.status(500).json({ error: 'Failed to run code' });
  }
});

// Submit assessment
app.post('/assess/submit', async (req, res) => {
  try {
    const { token, responses } = req.body;

    const candidateResult = await pool.query(
      'SELECT id FROM candidates WHERE access_token = $1 AND status = $2',
      [token, 'in_progress']
    );

    if (candidateResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid session or already submitted' });
    }

    const candidateId = candidateResult.rows[0].id;

    // Save final responses
    for (const [questionId, response] of Object.entries(responses)) {
      await pool.query(`
        INSERT INTO responses (id, candidate_id, question_id, answer_text, code_submission, language)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (candidate_id, question_id) 
        DO UPDATE SET answer_text = $4, code_submission = $5, language = $6, updated_at = NOW()
      `, [
        uuidv4(),
        candidateId,
        questionId,
        response.answer || null,
        response.code || null,
        response.language || null,
      ]);
    }

    // Update candidate status
    await pool.query(
      'UPDATE candidates SET status = $1, submitted_at = NOW() WHERE id = $2',
      ['submitted', candidateId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error submitting assessment:', error);
    res.status(500).json({ error: 'Failed to submit' });
  }
});

// ============================================
// HELPER FUNCTIONS
// ============================================

async function generateAssessmentWithAI(jdText, track, seniority) {
  const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
  
  const prompt = `You are an expert technical interviewer. Based on the following job description, generate a technical assessment for a ${seniority} ${track} developer.

Job Description:
${jdText}

Generate a JSON assessment with the following structure:
{
  "title": "Assessment title based on JD",
  "competency_matrix": {
    "core_skills": ["skill1", "skill2"],
    "secondary_skills": ["skill1", "skill2"],
    "concepts": ["concept1", "concept2"]
  },
  "questions": [
    // 5 MCQ questions
    {
      "type": "mcq",
      "content": "Question text",
      "options": [
        {"id": "a", "text": "Option A", "isCorrect": false},
        {"id": "b", "text": "Option B", "isCorrect": true},
        {"id": "c", "text": "Option C", "isCorrect": false},
        {"id": "d", "text": "Option D", "isCorrect": false}
      ],
      "correct_answer": "b",
      "points": 10
    },
    // 2 short answer questions
    {
      "type": "short_answer",
      "content": "Question requiring explanation",
      "rubric": "Scoring criteria for this question",
      "points": 15
    },
    // 1 coding task
    {
      "type": "coding",
      "content": "Coding problem description",
      "language": "${track === 'frontend' ? 'javascript' : 'javascript'}",
      "starter_code": "// Starter code here",
      "test_cases": [
        {"input": "test input", "expectedOutput": "expected", "isHidden": false, "description": "Test description"}
      ],
      "points": 30
    }
  ]
}

Ensure questions are appropriate for ${seniority} level and relevant to ${track} development.
Output ONLY valid JSON, no additional text.`;

  try {
    const response = await fetch(`${ollamaUrl}/api/generate`, {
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
    const assessment = JSON.parse(data.response);
    return assessment;
  } catch (error) {
    console.error('AI generation failed:', error);
    throw error;
  }
}

function generateFallbackAssessment(track, seniority) {
  // Fallback template-based assessment
  const isFrontend = track === 'frontend';
  
  return {
    title: `${seniority.charAt(0).toUpperCase() + seniority.slice(1)} ${isFrontend ? 'Frontend' : 'Backend'} Developer Assessment`,
    competency_matrix: {
      core_skills: isFrontend 
        ? ['JavaScript', 'React', 'CSS', 'HTML']
        : ['Node.js', 'SQL', 'REST APIs', 'Database Design'],
      secondary_skills: isFrontend
        ? ['TypeScript', 'Testing', 'Performance']
        : ['Docker', 'Authentication', 'Caching'],
      concepts: isFrontend
        ? ['Component Architecture', 'State Management', 'Responsive Design']
        : ['API Design', 'Security', 'Scalability'],
    },
    questions: [
      // MCQs
      {
        type: 'mcq',
        content: isFrontend 
          ? 'What is the correct way to update state based on previous state in React?'
          : 'What HTTP status code should be returned when a resource is successfully created?',
        options: isFrontend ? [
          { id: 'a', text: 'setState(count + 1)', isCorrect: false },
          { id: 'b', text: 'setState(prev => prev + 1)', isCorrect: true },
          { id: 'c', text: 'state.count = count + 1', isCorrect: false },
          { id: 'd', text: 'this.state = count + 1', isCorrect: false },
        ] : [
          { id: 'a', text: '200 OK', isCorrect: false },
          { id: 'b', text: '201 Created', isCorrect: true },
          { id: 'c', text: '204 No Content', isCorrect: false },
          { id: 'd', text: '202 Accepted', isCorrect: false },
        ],
        correct_answer: 'b',
        points: 10,
      },
      // More MCQs...
      {
        type: 'mcq',
        content: isFrontend
          ? 'Which hook should you use to perform side effects in a functional component?'
          : 'Which SQL clause is used to filter grouped results?',
        options: isFrontend ? [
          { id: 'a', text: 'useState', isCorrect: false },
          { id: 'b', text: 'useContext', isCorrect: false },
          { id: 'c', text: 'useEffect', isCorrect: true },
          { id: 'd', text: 'useReducer', isCorrect: false },
        ] : [
          { id: 'a', text: 'WHERE', isCorrect: false },
          { id: 'b', text: 'FILTER', isCorrect: false },
          { id: 'c', text: 'HAVING', isCorrect: true },
          { id: 'd', text: 'GROUP BY', isCorrect: false },
        ],
        correct_answer: 'c',
        points: 10,
      },
      // Short answer
      {
        type: 'short_answer',
        content: isFrontend
          ? 'Explain the difference between controlled and uncontrolled components in React. When would you use each approach?'
          : 'Explain the concept of database transactions and the ACID properties. Why are they important?',
        rubric: 'Score 0-10 based on: accuracy of explanation (4 pts), examples provided (3 pts), understanding of use cases (3 pts)',
        points: 15,
      },
      // Coding task
      {
        type: 'coding',
        content: isFrontend
          ? 'Implement a debounce function that delays invoking the provided function until after the specified delay has elapsed since the last invocation.'
          : 'Implement a groupBy function that groups an array of objects by a key returned by the provided function.',
        language: 'javascript',
        starter_code: isFrontend ? `function debounce(fn, delay) {
  // Your implementation here
  
}

// Test
let count = 0;
const increment = () => count++;
const debounced = debounce(increment, 100);

debounced();
debounced();
debounced();

setTimeout(() => console.log("Count:", count), 150);` : `function groupBy(array, keyFn) {
  // Your implementation here
  
}

// Test
const users = [
  { name: "Alice", dept: "Engineering" },
  { name: "Bob", dept: "Sales" },
  { name: "Charlie", dept: "Engineering" }
];

console.log(JSON.stringify(groupBy(users, u => u.dept), null, 2));`,
        test_cases: [
          { input: 'basic test', expectedOutput: 'function works', isHidden: false, description: 'Basic functionality' },
          { input: 'edge case', expectedOutput: 'handles edge cases', isHidden: true, description: 'Edge case handling' },
        ],
        points: 30,
      },
    ],
  };
}

async function runCodeInSandbox(code, language) {
  const runnerImage = process.env.RUNNER_IMAGE || 'screenflow-runner';
  
  try {
    // Create container with strict limits
    const container = await docker.createContainer({
      Image: language === 'python' ? 'python:3.11-alpine' : 'node:20-alpine',
      Cmd: language === 'python' 
        ? ['python', '-c', code]
        : ['node', '-e', code],
      NetworkDisabled: true,
      HostConfig: {
        Memory: 256 * 1024 * 1024, // 256MB
        MemorySwap: 256 * 1024 * 1024,
        CpuPeriod: 100000,
        CpuQuota: 50000, // 50% of one CPU
        PidsLimit: 50,
        ReadonlyRootfs: true,
        SecurityOpt: ['no-new-privileges'],
        CapDrop: ['ALL'],
      },
      Tty: false,
      OpenStdin: false,
    });

    // Start container
    await container.start();

    // Wait for completion with timeout
    const timeout = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Execution timeout')), 10000)
    );

    const execution = new Promise(async (resolve) => {
      const result = await container.wait();
      const logs = await container.logs({ stdout: true, stderr: true });
      resolve({ exitCode: result.StatusCode, logs: logs.toString() });
    });

    const result = await Promise.race([execution, timeout]);

    // Cleanup
    await container.remove({ force: true });

    return {
      output: result.logs,
      exitCode: result.exitCode,
      success: result.exitCode === 0,
    };
  } catch (error) {
    console.error('Sandbox execution error:', error);
    return {
      error: error.message || 'Execution failed',
      success: false,
    };
  }
}

function generateHTMLReport(report) {
  const passed = report.passed;
  const scores = report.question_scores || [];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Assessment Report - ${report.candidate_name}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; background: #f8fafc; color: #1e293b; line-height: 1.6; }
    .container { max-width: 800px; margin: 0 auto; padding: 40px 20px; }
    .header { background: linear-gradient(135deg, #0f172a, #1e293b); color: white; padding: 40px; border-radius: 16px; margin-bottom: 24px; }
    .header h1 { font-size: 28px; margin-bottom: 8px; }
    .header p { opacity: 0.8; }
    .score-card { background: white; border-radius: 16px; padding: 32px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .score-main { text-align: center; margin-bottom: 24px; }
    .score-value { font-size: 64px; font-weight: bold; color: ${passed ? '#10b981' : '#ef4444'}; }
    .score-label { font-size: 14px; color: #64748b; text-transform: uppercase; }
    .status { display: inline-block; padding: 8px 24px; border-radius: 999px; font-weight: 600; background: ${passed ? '#d1fae5' : '#fee2e2'}; color: ${passed ? '#065f46' : '#991b1b'}; }
    .breakdown { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; padding-top: 24px; border-top: 1px solid #e2e8f0; }
    .breakdown-item { text-align: center; }
    .breakdown-value { font-size: 24px; font-weight: bold; color: #0f172a; }
    .breakdown-label { font-size: 12px; color: #64748b; }
    .question { background: white; border-radius: 12px; padding: 24px; margin-bottom: 16px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .question-header { display: flex; justify-content: space-between; margin-bottom: 16px; }
    .question-type { font-size: 12px; font-weight: 600; text-transform: uppercase; color: #64748b; }
    .question-score { font-weight: 600; }
    .question-content { margin-bottom: 16px; }
    .answer { background: #f1f5f9; padding: 16px; border-radius: 8px; margin-bottom: 16px; }
    .answer-label { font-size: 12px; color: #64748b; margin-bottom: 8px; }
    .feedback { background: #eff6ff; border: 1px solid #bfdbfe; padding: 16px; border-radius: 8px; }
    .feedback-label { font-size: 12px; color: #1d4ed8; margin-bottom: 8px; font-weight: 600; }
    pre { white-space: pre-wrap; font-family: 'Fira Code', monospace; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${report.candidate_name}</h1>
      <p>${report.candidate_email}</p>
      <p style="margin-top: 16px; font-size: 14px;">${report.assessment_title}</p>
    </div>

    <div class="score-card">
      <div class="score-main">
        <div class="score-value">${parseFloat(report.overall_score).toFixed(1)}%</div>
        <div class="score-label">Overall Score</div>
        <div class="status" style="margin-top: 16px;">${passed ? 'PASSED' : 'FAILED'}</div>
      </div>
      <div class="breakdown">
        <div class="breakdown-item">
          <div class="breakdown-value">${report.mcq_score}/${report.mcq_total}</div>
          <div class="breakdown-label">MCQ</div>
        </div>
        <div class="breakdown-item">
          <div class="breakdown-value">${parseFloat(report.short_answer_score).toFixed(1)}/${report.short_answer_total}</div>
          <div class="breakdown-label">Short Answer</div>
        </div>
        <div class="breakdown-item">
          <div class="breakdown-value">${parseFloat(report.coding_score).toFixed(1)}/${report.coding_total}</div>
          <div class="breakdown-label">Coding</div>
        </div>
        <div class="breakdown-item">
          <div class="breakdown-value">${report.lint_score ? parseFloat(report.lint_score).toFixed(0) + '%' : 'N/A'}</div>
          <div class="breakdown-label">Code Quality</div>
        </div>
      </div>
    </div>

    <h2 style="margin-bottom: 16px; font-size: 20px;">Question Details</h2>
    ${scores.map((q, i) => `
      <div class="question">
        <div class="question-header">
          <span class="question-type">Q${i + 1} • ${q.type.replace('_', ' ')}</span>
          <span class="question-score" style="color: ${q.score >= q.maxScore * 0.7 ? '#10b981' : q.score >= q.maxScore * 0.4 ? '#f59e0b' : '#ef4444'}">${q.score}/${q.maxScore}</span>
        </div>
        <div class="question-content">${q.content}</div>
        <div class="answer">
          <div class="answer-label">Candidate's Answer</div>
          <pre>${q.answer || 'No answer provided'}</pre>
        </div>
        ${q.feedback ? `
          <div class="feedback">
            <div class="feedback-label">AI Feedback</div>
            <p>${q.feedback}</p>
          </div>
        ` : ''}
      </div>
    `).join('')}

    <p style="text-align: center; color: #64748b; font-size: 14px; margin-top: 32px;">
      Report generated on ${new Date(report.generated_at).toLocaleString()}
    </p>
  </div>
</body>
</html>`;
}

// Start server
app.listen(port, () => {
  console.log(`ScreenFlow API running on port ${port}`);
});

