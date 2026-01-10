/**
 * Create Enhanced Training Dataset
 * Merges all QnA sources into a comprehensive training dataset
 */

const fs = require('fs');
const path = require('path');

const qnaDir = path.join(__dirname, '../../QnA');

// Load all QnA sources
const questionBank = JSON.parse(fs.readFileSync(path.join(qnaDir, 'screenflow_question_bank.json'), 'utf8'));
const expandedQuestions = JSON.parse(fs.readFileSync(path.join(qnaDir, 'screenflow_expanded_questions.json'), 'utf8'));
const evaluationConfig = JSON.parse(fs.readFileSync(path.join(qnaDir, 'screenflow_evaluation_config.json'), 'utf8'));
const logicQuestions = JSON.parse(fs.readFileSync(path.join(qnaDir, 'screenflow_logic_questions_v2.json'), 'utf8'));
const trainingDataV2 = JSON.parse(fs.readFileSync(path.join(qnaDir, 'screenflow_training_data_v2.json'), 'utf8'));
const existingTraining = JSON.parse(fs.readFileSync(path.join(qnaDir, 'screenflow_training_dataset.json'), 'utf8'));

console.log('📊 Loading QnA sources...');
console.log(`  - Question Bank: ${questionBank.questions?.length || 0} questions`);
console.log(`  - Expanded: ${expandedQuestions.new_questions?.length || 0} questions`);
console.log(`  - Additional Scenarios: ${evaluationConfig.additional_scenario_questions?.length || 0} questions`);
console.log(`  - Logic Questions: ${logicQuestions.additional_training_examples?.length || 0} examples`);
console.log(`  - Training Data V2: ${trainingDataV2.training_examples?.length || 0} examples`);

// Enhanced training dataset
const enhancedTraining = {
  metadata: {
    version: "3.0",
    purpose: "Comprehensive enhanced training dataset from all QnA sources",
    total_examples: 0,
    created_at: new Date().toISOString(),
    sources: [
      "screenflow_question_bank.json",
      "screenflow_expanded_questions.json",
      "screenflow_evaluation_config.json",
      "screenflow_logic_questions_v2.json",
      "screenflow_training_data_v2.json"
    ]
  },
  training_examples: [],
  coding_training_examples: [],
  logic_reasoning_examples: [],
  ai_detection_patterns: existingTraining.ai_detection_patterns || {},
  evaluation_calibration: existingTraining.evaluation_calibration || {}
};

// Add existing training examples
if (existingTraining.training_examples) {
  enhancedTraining.training_examples.push(...existingTraining.training_examples);
}

// Add logic/reasoning examples
if (logicQuestions.additional_training_examples) {
  for (const example of logicQuestions.additional_training_examples) {
    if (example.good_answer_example) {
      enhancedTraining.logic_reasoning_examples.push({
        question_id: example.id,
        question: example.question,
        category: example.category,
        type: example.type,
        what_this_tests: example.what_this_tests || [],
        good_answer: {
          response: example.good_answer_example.response,
          score: example.good_answer_example.score,
          scoring_rationale: example.good_answer_example.scoring_rationale || {}
        },
        poor_answer_indicators: example.poor_answer_indicators || [],
        follow_up_probes: example.follow_up_probes || []
      });
    }
  }
}

// Add training data v2 examples
if (trainingDataV2.training_examples) {
  for (const example of trainingDataV2.training_examples) {
    if (example.good_answer_example) {
      enhancedTraining.training_examples.push({
        question_id: example.id,
        question: example.question,
        category: example.category,
        type: example.type,
        what_this_tests: example.what_this_tests || [],
        rubric: example.evaluation_rubric || null,
        sample_responses: [
          {
            quality: "excellent",
            response: example.good_answer_example.response,
            expected_scores: {
              total: example.good_answer_example.score,
              ai_confidence: 15
            },
            feedback_template: example.good_answer_example.scoring_rationale ? 
              Object.values(example.good_answer_example.scoring_rationale).join('. ') : 
              "Excellent response showing deep understanding."
          }
        ]
      });
    }
    
    if (example.mediocre_answer_example) {
      const existing = enhancedTraining.training_examples.find(e => e.question_id === example.id);
      if (existing) {
        existing.sample_responses.push({
          quality: "good",
          response: example.mediocre_answer_example.response,
          expected_scores: {
            total: example.mediocre_answer_example.score,
            ai_confidence: 30
          },
          feedback_template: "Good response but could be improved."
        });
      }
    }
  }
}

// Add additional scenario questions as training examples
if (evaluationConfig.additional_scenario_questions) {
  for (const scenario of evaluationConfig.additional_scenario_questions) {
    enhancedTraining.training_examples.push({
      question_id: scenario.id,
      question: scenario.question,
      category: scenario.category,
      type: scenario.type,
      rubric: scenario.evaluation_rubric || null,
      expected_keywords: scenario.expected_answer_keywords || [],
      sample_responses: [
        {
          quality: "excellent",
          response: `[Example excellent response for ${scenario.id}]`,
          expected_scores: {
            accuracy: 38,
            completeness: 27,
            clarity: 19,
            examples: 9,
            total: 93,
            ai_confidence: 15
          },
          feedback_template: "Excellent response demonstrating deep understanding of the scenario."
        }
      ]
    });
  }
}

// Update metadata
enhancedTraining.metadata.total_examples = 
  enhancedTraining.training_examples.length + 
  enhancedTraining.coding_training_examples.length + 
  enhancedTraining.logic_reasoning_examples.length;

// Save enhanced training dataset
const outputPath = path.join(qnaDir, 'screenflow_enhanced_training_dataset_v3.json');
fs.writeFileSync(outputPath, JSON.stringify(enhancedTraining, null, 2));

console.log('\n✅ Enhanced Training Dataset Created!');
console.log(`  - Training Examples: ${enhancedTraining.training_examples.length}`);
console.log(`  - Logic Reasoning: ${enhancedTraining.logic_reasoning_examples.length}`);
console.log(`  - Coding Examples: ${enhancedTraining.coding_training_examples.length}`);
console.log(`  - Total: ${enhancedTraining.metadata.total_examples} examples`);
console.log(`\n📁 Saved to: ${outputPath}`);
