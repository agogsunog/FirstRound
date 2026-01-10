/**
 * Import Questions from QnA Training Data
 * Converts screenflow_question_bank.json to Prisma seed format
 */

const fs = require('fs');
const path = require('path');

const qnaPath = path.join(__dirname, '../../QnA/screenflow_question_bank.json');
const qnaData = JSON.parse(fs.readFileSync(qnaPath, 'utf8'));

// Map QnA categories to assessment IDs
const categoryMap = {
  'FE_SDE2': 'fe-sde2',
  'FE_SDE3': 'fe-sde3',
  'BE_SDE2': 'be-sde2',
  'BE_SDE3': 'be-sde3',
};

// Convert QnA question to Prisma format
function convertQuestion(qnaQuestion, orderIndex) {
  const baseQuestion = {
    type: qnaQuestion.type,
    content: qnaQuestion.question,
    points: qnaQuestion.points || 10,
    orderIndex: orderIndex,
  };

  // Handle MCQ
  if (qnaQuestion.type === 'mcq' && qnaQuestion.options) {
    const options = qnaQuestion.options.map(opt => ({
      id: opt.id.toLowerCase(),
      text: opt.text,
      isCorrect: opt.is_correct || false,
    }));
    
    const correctAnswer = qnaQuestion.options.find(opt => opt.is_correct)?.id?.toLowerCase();
    
    return {
      ...baseQuestion,
      options: options,
      correctAnswer: correctAnswer,
      keyPoints: qnaQuestion.expected_answer_keywords || [],
    };
  }

  // Handle Short Answer
  if (qnaQuestion.type === 'short_answer') {
    const rubric = qnaQuestion.evaluation_rubric 
      ? formatRubric(qnaQuestion.evaluation_rubric)
      : null;
    
    return {
      ...baseQuestion,
      rubric: rubric,
      keyPoints: qnaQuestion.expected_answer_keywords || [],
    };
  }

  // Handle Coding
  if (qnaQuestion.type === 'coding') {
    return {
      ...baseQuestion,
      starterCode: qnaQuestion.starter_code || null,
      language: qnaQuestion.language || 'javascript',
      rubric: qnaQuestion.evaluation_rubric 
        ? formatRubric(qnaQuestion.evaluation_rubric)
        : null,
      keyPoints: qnaQuestion.expected_answer_keywords || [],
    };
  }

  return baseQuestion;
}

function formatRubric(rubric) {
  if (!rubric) return null;
  
  const parts = [];
  
  if (rubric.accuracy) {
    parts.push(`Accuracy (${rubric.accuracy.weight}%): ${rubric.accuracy.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.completeness) {
    parts.push(`Completeness (${rubric.completeness.weight}%): ${rubric.completeness.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.clarity) {
    parts.push(`Clarity (${rubric.clarity.weight}%): ${rubric.clarity.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.examples) {
    parts.push(`Examples (${rubric.examples.weight}%): ${rubric.examples.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.correctness) {
    parts.push(`Correctness (${rubric.correctness.weight}%): ${rubric.correctness.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.code_quality) {
    parts.push(`Code Quality (${rubric.code_quality.weight}%): ${rubric.code_quality.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.best_practices) {
    parts.push(`Best Practices (${rubric.best_practices.weight}%): ${rubric.best_practices.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.efficiency) {
    parts.push(`Efficiency (${rubric.efficiency.weight}%): ${rubric.efficiency.criteria?.join(', ') || 'N/A'}`);
  }
  
  return parts.join('\n\n');
}

// Group questions by category
const questionsByCategory = {};
qnaData.questions.forEach(q => {
  const assessmentId = categoryMap[q.category];
  if (!assessmentId) {
    console.warn(`Unknown category: ${q.category}`);
    return;
  }
  
  if (!questionsByCategory[assessmentId]) {
    questionsByCategory[assessmentId] = [];
  }
  
  questionsByCategory[assessmentId].push(q);
});

// Sort by difficulty and type
Object.keys(questionsByCategory).forEach(assessmentId => {
  questionsByCategory[assessmentId].sort((a, b) => {
    // Sort by type: mcq first, then short_answer, then coding
    const typeOrder = { 'mcq': 1, 'short_answer': 2, 'coding': 3 };
    const typeDiff = typeOrder[a.type] - typeOrder[b.type];
    if (typeDiff !== 0) return typeDiff;
    
    // Then by difficulty
    const difficultyOrder = { 'medium': 1, 'hard': 2 };
    return (difficultyOrder[a.difficulty] || 0) - (difficultyOrder[b.difficulty] || 0);
  });
});

// Export for use in seed.ts
const output = {
  questionsByCategory,
  metadata: {
    totalQuestions: qnaData.questions.length,
    importedAt: new Date().toISOString(),
    source: 'QnA/screenflow_question_bank.json',
  },
};

console.log('✅ Converted QnA questions:');
Object.keys(questionsByCategory).forEach(assessmentId => {
  console.log(`  ${assessmentId}: ${questionsByCategory[assessmentId].length} questions`);
});

// Write to a JSON file that seed.ts can import
const outputPath = path.join(__dirname, '../prisma/qna-questions.json');
fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
console.log(`\n✅ Exported to: ${outputPath}`);

// Also export as TypeScript module for easier import
const tsOutput = `// Auto-generated from QnA training data
export const qnaQuestions = ${JSON.stringify(output, null, 2)} as const;
`;
const tsOutputPath = path.join(__dirname, '../prisma/qna-questions.ts');
fs.writeFileSync(tsOutputPath, tsOutput);
console.log(`✅ Exported TypeScript to: ${tsOutputPath}`);
