/**
 * ScreenFlow LLM Prompts
 * 
 * These prompts are used for:
 * 1. Assessment generation from JD
 * 2. Short answer grading
 * 3. Code review and quality scoring
 */

// ============================================
// ASSESSMENT GENERATION PROMPT
// ============================================

const ASSESSMENT_GENERATION_PROMPT = `You are an expert technical interviewer creating an assessment for a {{SENIORITY}} {{TRACK}} developer position.

## Job Description
{{JD_TEXT}}

## Task
Create a comprehensive technical assessment with the following structure:

1. **Competency Matrix**: Extract key skills and concepts from the JD
2. **MCQ Questions (5)**: Multiple choice questions testing theoretical knowledge
3. **Short Answer Questions (2)**: Questions requiring explanation of concepts
4. **Coding Task (1)**: A practical coding problem

## Requirements by Seniority

### Junior Level
- Focus on fundamentals and basic syntax
- Simple algorithmic problems
- Basic concept explanations

### Mid Level  
- Include framework-specific questions
- Medium complexity algorithms
- Architecture and design pattern questions

### Senior Level
- System design considerations
- Performance optimization
- Complex problem-solving
- Leadership and mentoring aspects

## Output Format
Return ONLY valid JSON in this exact structure:

{
  "title": "Position-specific assessment title",
  "competency_matrix": {
    "core_skills": ["skill1", "skill2", "skill3"],
    "secondary_skills": ["skill1", "skill2"],
    "concepts": ["concept1", "concept2", "concept3"]
  },
  "questions": [
    {
      "type": "mcq",
      "content": "Clear question text",
      "options": [
        {"id": "a", "text": "Option A", "isCorrect": false},
        {"id": "b", "text": "Option B", "isCorrect": true},
        {"id": "c", "text": "Option C", "isCorrect": false},
        {"id": "d", "text": "Option D", "isCorrect": false}
      ],
      "correct_answer": "b",
      "points": 10
    },
    {
      "type": "short_answer",
      "content": "Question requiring detailed explanation",
      "rubric": "Detailed scoring criteria",
      "points": 15
    },
    {
      "type": "coding",
      "content": "Problem description with requirements",
      "language": "javascript",
      "starter_code": "// Function signature and comments",
      "test_cases": [
        {"input": "example", "expectedOutput": "result", "isHidden": false, "description": "Basic test"},
        {"input": "edge", "expectedOutput": "result", "isHidden": true, "description": "Edge case"}
      ],
      "points": 30
    }
  ]
}`;

// ============================================
// SHORT ANSWER GRADING PROMPT
// ============================================

const SHORT_ANSWER_GRADING_PROMPT = `You are an expert technical interviewer evaluating a candidate's written response.

## Question
{{QUESTION}}

## Scoring Rubric
{{RUBRIC}}

## Candidate's Answer
{{ANSWER}}

## Evaluation Criteria
1. **Accuracy (40%)**: Is the information technically correct?
2. **Completeness (30%)**: Does the answer cover all key points?
3. **Clarity (20%)**: Is the explanation clear and well-structured?
4. **Examples (10%)**: Are relevant examples or use cases provided?

## Instructions
- Be fair but rigorous in your evaluation
- Award partial credit for partially correct answers
- Consider the seniority level when evaluating depth
- Penalize factual errors appropriately

## Output Format
Return ONLY valid JSON:

{
  "score": <number from 0 to 10>,
  "breakdown": {
    "accuracy": <0-4>,
    "completeness": <0-3>,
    "clarity": <0-2>,
    "examples": <0-1>
  },
  "feedback": "<2-3 sentences explaining the score, mentioning strengths and areas for improvement>"
}`;

// ============================================
// CODE REVIEW PROMPT
// ============================================

const CODE_REVIEW_PROMPT = `You are a senior software engineer reviewing a candidate's code submission.

## Problem Statement
{{PROBLEM}}

## Submitted Code
\`\`\`{{LANGUAGE}}
{{CODE}}
\`\`\`

## Test Results
{{TEST_RESULTS}}

## Evaluation Criteria

### Correctness (from test results)
- All tests passing = Excellent
- Most tests passing = Good
- Some tests passing = Needs improvement
- No tests passing = Poor

### Code Quality (0-100 score)
Evaluate based on:

1. **Readability (25 points)**
   - Clear variable/function names
   - Appropriate comments
   - Consistent formatting

2. **Structure (25 points)**
   - Logical organization
   - Appropriate function decomposition
   - No unnecessary complexity

3. **Best Practices (25 points)**
   - Follows language idioms
   - Proper error handling
   - No obvious bugs or edge cases missed

4. **Efficiency (25 points)**
   - Reasonable time complexity
   - Reasonable space complexity
   - No obvious performance issues

## Output Format
Return ONLY valid JSON:

{
  "lintScore": <number from 0 to 100>,
  "breakdown": {
    "readability": <0-25>,
    "structure": <0-25>,
    "bestPractices": <0-25>,
    "efficiency": <0-25>
  },
  "feedback": "<3-4 sentences with specific technical feedback on the code, mentioning both strengths and areas for improvement>",
  "suggestions": ["<specific improvement suggestion 1>", "<specific improvement suggestion 2>"]
}`;

// ============================================
// COMPETENCY EXTRACTION PROMPT
// ============================================

const COMPETENCY_EXTRACTION_PROMPT = `Analyze the following job description and extract a competency matrix.

## Job Description
{{JD_TEXT}}

## Track
{{TRACK}} (frontend or backend)

## Seniority
{{SENIORITY}} (junior, mid, or senior)

## Instructions
Extract and categorize the skills and competencies mentioned or implied in the JD.

## Output Format
Return ONLY valid JSON:

{
  "core_skills": [
    // 3-5 primary technical skills required for the role
    // These should be the most important skills mentioned
  ],
  "secondary_skills": [
    // 2-4 nice-to-have or supporting skills
  ],
  "concepts": [
    // 3-5 technical concepts or knowledge areas
    // e.g., "REST API Design", "State Management", "Database Optimization"
  ],
  "soft_skills": [
    // 2-3 soft skills if mentioned
    // e.g., "Communication", "Team Collaboration"
  ],
  "experience_indicators": {
    "years": "<extracted years of experience or 'not specified'>",
    "domain": "<industry domain if specified or 'general'>",
    "team_size": "<team context if mentioned or 'not specified'>"
  }
}`;

// ============================================
// QUESTION GENERATION PROMPT (Individual)
// ============================================

const MCQ_GENERATION_PROMPT = `Generate a multiple choice question for a {{SENIORITY}} {{TRACK}} developer.

## Topic
{{TOPIC}}

## Skill Being Tested
{{SKILL}}

## Requirements
- Question should be clear and unambiguous
- Exactly 4 options (a, b, c, d)
- Only one correct answer
- Distractors should be plausible but clearly wrong
- Appropriate difficulty for {{SENIORITY}} level

## Output Format
Return ONLY valid JSON:

{
  "content": "<question text>",
  "options": [
    {"id": "a", "text": "<option text>", "isCorrect": false},
    {"id": "b", "text": "<option text>", "isCorrect": true},
    {"id": "c", "text": "<option text>", "isCorrect": false},
    {"id": "d", "text": "<option text>", "isCorrect": false}
  ],
  "correct_answer": "b",
  "explanation": "<why the correct answer is correct>",
  "points": 10
}`;

const SHORT_ANSWER_GENERATION_PROMPT = `Generate a short answer question for a {{SENIORITY}} {{TRACK}} developer.

## Topic
{{TOPIC}}

## Skill Being Tested  
{{SKILL}}

## Requirements
- Question should require explanation, not just a one-word answer
- Should test understanding, not just memorization
- Appropriate depth for {{SENIORITY}} level
- Include a detailed rubric for grading

## Output Format
Return ONLY valid JSON:

{
  "content": "<question text>",
  "rubric": "<detailed scoring criteria from 0-10, listing what earns each score range>",
  "key_points": ["<point 1>", "<point 2>", "<point 3>"],
  "points": 15
}`;

const CODING_TASK_GENERATION_PROMPT = `Generate a coding task for a {{SENIORITY}} {{TRACK}} developer.

## Topic
{{TOPIC}}

## Skills Being Tested
{{SKILLS}}

## Language
{{LANGUAGE}}

## Requirements
- Clear problem statement with examples
- Appropriate complexity for {{SENIORITY}} level
- Include starter code with function signature
- Include 2 visible test cases and 2 hidden test cases
- Problem should be solvable in 15-20 minutes

## Complexity Guidelines
- Junior: Basic algorithms, simple data manipulation
- Mid: Medium algorithms, some optimization needed
- Senior: Complex algorithms, edge cases, optimization required

## Output Format
Return ONLY valid JSON:

{
  "content": "<detailed problem description with examples>",
  "language": "{{LANGUAGE}}",
  "starter_code": "<function signature with comments>",
  "test_cases": [
    {"input": "<test input>", "expectedOutput": "<expected>", "isHidden": false, "description": "Basic case"},
    {"input": "<test input>", "expectedOutput": "<expected>", "isHidden": false, "description": "Another visible case"},
    {"input": "<test input>", "expectedOutput": "<expected>", "isHidden": true, "description": "Edge case"},
    {"input": "<test input>", "expectedOutput": "<expected>", "isHidden": true, "description": "Performance case"}
  ],
  "hints": ["<hint 1>", "<hint 2>"],
  "solution_approach": "<brief description of expected solution approach>",
  "time_complexity": "<expected time complexity>",
  "space_complexity": "<expected space complexity>",
  "points": 30
}`;

// Export all prompts
module.exports = {
  ASSESSMENT_GENERATION_PROMPT,
  SHORT_ANSWER_GRADING_PROMPT,
  CODE_REVIEW_PROMPT,
  COMPETENCY_EXTRACTION_PROMPT,
  MCQ_GENERATION_PROMPT,
  SHORT_ANSWER_GENERATION_PROMPT,
  CODING_TASK_GENERATION_PROMPT,
};

