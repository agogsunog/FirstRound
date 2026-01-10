/**
 * Parse questions from QnA folder and convert to seed format
 */

const fs = require('fs');
const path = require('path');

const QNA_DIR = path.join(__dirname, '../../QnA');
const OUTPUT_FILE = path.join(__dirname, '../prisma/parsed-questions.json');

// Read all JSON files from QnA folder
const questionFiles = [
  'screenflow_question_bank.json',
  'screenflow_100_questions_v3.json',
  'screenflow_anti_ai_questions.json',
  'screenflow_expanded_questions.json',
  'screenflow_logic_questions_v2.json',
  'screenflow_evaluation_config.json'
];

function parseQuestions() {
  const allQuestions = {
    FE_SDE2: [],
    FE_SDE3: [],
    BE_SDE2: [],
    BE_SDE3: []
  };

  questionFiles.forEach(file => {
    const filePath = path.join(QNA_DIR, file);
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  File not found: ${file}`);
      return;
    }

    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      
      // Handle different file structures
      let questions = [];
      if (data.questions) {
        questions = data.questions;
      } else if (Array.isArray(data)) {
        questions = data;
      } else if (data.anti_ai_question_bank) {
        questions = data.anti_ai_question_bank;
      } else if (data.additional_scenario_questions) {
        questions = data.additional_scenario_questions;
      }

      questions.forEach(q => {
        const role = q.role || q.category || '';
        let mappedRole = null;

        if (role.includes('FE_SDE2') || role.includes('FE') && role.includes('2')) {
          mappedRole = 'FE_SDE2';
        } else if (role.includes('FE_SDE3') || role.includes('FE') && role.includes('3')) {
          mappedRole = 'FE_SDE3';
        } else if (role.includes('BE_SDE2') || role.includes('BE') && role.includes('2')) {
          mappedRole = 'BE_SDE2';
        } else if (role.includes('BE_SDE3') || role.includes('BE') && role.includes('3')) {
          mappedRole = 'BE_SDE3';
        }

        if (mappedRole && allQuestions[mappedRole]) {
          allQuestions[mappedRole].push({
            id: q.id || `Q${Date.now()}_${Math.random()}`,
            type: q.type || 'short_answer',
            content: q.question || q.question_template || q.content,
            rubric: q.evaluation_rubric || q.rubric || '',
            keyPoints: q.expected_answer_keywords || q.keyPoints || [],
            points: q.points || 10,
            options: q.options || null,
            correctAnswer: q.correctAnswer || null,
            starterCode: q.starterCode || null,
            language: q.language || null,
            difficulty: q.difficulty || 'medium',
            timeLimit: q.time_limit_seconds || 300,
            antiAI: q.anti_gaming_notes || q.why_anti_ai || null
          });
        }
      });

      console.log(`✓ Parsed ${questions.length} questions from ${file}`);
    } catch (error) {
      console.error(`✗ Error parsing ${file}:`, error.message);
    }
  });

  // Write parsed questions
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(allQuestions, null, 2));
  console.log(`\n✅ Parsed questions written to ${OUTPUT_FILE}`);
  console.log(`\nSummary:`);
  Object.keys(allQuestions).forEach(role => {
    console.log(`  ${role}: ${allQuestions[role].length} questions`);
  });

  return allQuestions;
}

if (require.main === module) {
  parseQuestions();
}

module.exports = { parseQuestions };
