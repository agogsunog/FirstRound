/**
 * Enhanced Import Script - Merges Original + Expanded Questions
 * Converts screenflow_question_bank.json + screenflow_expanded_questions.json to Prisma seed format
 */

const fs = require('fs');
const path = require('path');

const qnaPath = path.join(__dirname, '../../QnA/screenflow_question_bank.json');
const expandedPath = path.join(__dirname, '../../QnA/screenflow_expanded_questions.json');
const evaluationConfigPath = path.join(__dirname, '../../QnA/screenflow_evaluation_config.json');
const trainingPath = path.join(__dirname, '../../QnA/screenflow_training_dataset.json');
const enhancedTrainingPath = path.join(__dirname, '../../QnA/screenflow_enhanced_training_dataset_v3.json');

// Read all question sources
const qnaData = JSON.parse(fs.readFileSync(qnaPath, 'utf8'));
let expandedData = { new_questions: [] };
let evaluationConfig = { additional_scenario_questions: [] };
let trainingData = { training_examples: [] };
let enhancedTraining = { training_examples: [], logic_reasoning_examples: [] };

try {
  expandedData = JSON.parse(fs.readFileSync(expandedPath, 'utf8'));
  console.log(`✅ Loaded ${expandedData.new_questions?.length || 0} expanded questions`);
} catch (e) {
  console.warn('⚠️  Expanded questions file not found, using original only');
}

try {
  evaluationConfig = JSON.parse(fs.readFileSync(evaluationConfigPath, 'utf8'));
  console.log(`✅ Loaded ${evaluationConfig.additional_scenario_questions?.length || 0} additional scenario questions`);
} catch (e) {
  console.warn('⚠️  Evaluation config file not found');
}

try {
  trainingData = JSON.parse(fs.readFileSync(trainingPath, 'utf8'));
  console.log(`✅ Loaded ${trainingData.training_examples?.length || 0} training examples`);
} catch (e) {
  console.warn('⚠️  Training dataset file not found');
}

try {
  enhancedTraining = JSON.parse(fs.readFileSync(enhancedTrainingPath, 'utf8'));
  console.log(`✅ Loaded ${enhancedTraining.training_examples?.length || 0} enhanced training examples`);
  console.log(`✅ Loaded ${enhancedTraining.logic_reasoning_examples?.length || 0} logic reasoning examples`);
} catch (e) {
  console.warn('⚠️  Enhanced training dataset file not found');
}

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

// Merge original questions with expanded questions
const allQuestions = [...(qnaData.questions || [])];

// Add expanded questions
if (expandedData.new_questions && expandedData.new_questions.length > 0) {
  console.log(`📦 Merging ${expandedData.new_questions.length} expanded questions...`);
  allQuestions.push(...expandedData.new_questions);
}

// Add additional scenario questions from evaluation config
if (evaluationConfig.additional_scenario_questions && evaluationConfig.additional_scenario_questions.length > 0) {
  console.log(`📦 Merging ${evaluationConfig.additional_scenario_questions.length} additional scenario questions...`);
  allQuestions.push(...evaluationConfig.additional_scenario_questions);
}

const originalCount = qnaData.questions?.length || 0;
const expandedCount = expandedData.new_questions?.length || 0;
const scenarioCount = evaluationConfig.additional_scenario_questions?.length || 0;
console.log(`📊 Total questions: ${allQuestions.length} (${originalCount} original + ${expandedCount} expanded + ${scenarioCount} scenarios)`);

// Group questions by category
const questionsByCategory = {};
allQuestions.forEach(q => {
  const assessmentId = categoryMap[q.category];
  if (!assessmentId) {
    console.warn(`⚠️  Unknown category: ${q.category}`);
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
    totalQuestions: allQuestions.length,
    originalQuestions: qnaData.questions?.length || 0,
    expandedQuestions: expandedData.new_questions?.length || 0,
    scenarioQuestions: evaluationConfig.additional_scenario_questions?.length || 0,
    trainingExamples: trainingData.training_examples?.length || 0,
    enhancedTrainingExamples: enhancedTraining.training_examples?.length || 0,
    logicReasoningExamples: enhancedTraining.logic_reasoning_examples?.length || 0,
    importedAt: new Date().toISOString(),
    source: 'QnA/screenflow_question_bank.json + screenflow_expanded_questions.json + screenflow_evaluation_config.json + screenflow_enhanced_training_dataset_v3.json',
  },
};

console.log('\n✅ Converted QnA questions by category:');
Object.keys(questionsByCategory).forEach(assessmentId => {
  const questions = questionsByCategory[assessmentId];
  const mcq = questions.filter(q => q.type === 'mcq').length;
  const short = questions.filter(q => q.type === 'short_answer').length;
  const coding = questions.filter(q => q.type === 'coding').length;
  console.log(`  ${assessmentId}: ${questions.length} total (${mcq} MCQ, ${short} Short Answer, ${coding} Coding)`);
});

// Write to a JSON file that seed.ts can import
const outputPath = path.join(__dirname, '../prisma/qna-questions.json');
fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
console.log(`\n✅ Exported to: ${outputPath}`);

// Also export as TypeScript module for easier import
const tsOutput = `// Auto-generated from QnA training data (Original + Expanded)
// Total: ${allQuestions.length} questions
export const qnaQuestions = ${JSON.stringify(output, null, 2)} as const;
`;
const tsOutputPath = path.join(__dirname, '../prisma/qna-questions.ts');
fs.writeFileSync(tsOutputPath, tsOutput);
console.log(`✅ Exported TypeScript to: ${tsOutputPath}`);

console.log('\n🎉 Enhanced question import complete!');
console.log(`   - Original questions: ${qnaData.questions?.length || 0}`);
console.log(`   - Expanded questions: ${expandedData.new_questions?.length || 0}`);
console.log(`   - Scenario questions: ${evaluationConfig.additional_scenario_questions?.length || 0}`);
console.log(`   - Training examples: ${enhancedTraining.training_examples?.length || 0}`);
console.log(`   - Logic reasoning: ${enhancedTraining.logic_reasoning_examples?.length || 0}`);
console.log(`   - Total: ${allQuestions.length} questions ready for seeding`);
