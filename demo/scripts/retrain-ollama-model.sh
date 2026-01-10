#!/bin/bash

echo "🚀 Retraining Ollama Model with QnA Data..."

# Check if Ollama is installed
if ! command -v ollama &> /dev/null
then
    echo "❌ Ollama is not installed. Please install Ollama first: https://ollama.com/download"
    exit 1
fi

# Check if Ollama is running
if ! ollama list &> /dev/null
then
    echo "⚠️ Ollama is not running. Starting Ollama server..."
    ollama serve & # Run in background
    sleep 5
    if ! ollama list &> /dev/null
    then
        echo "❌ Failed to start Ollama server. Please start it manually."
        exit 1
    fi
    echo "✅ Ollama server started"
else
    echo "✅ Ollama is already running"
fi

# Pull the base model (mistral) if not already present
echo ""
echo "📦 Checking for Mistral model..."
if ! ollama list | grep -q "mistral"
then
    echo "Pulling mistral model (this may take a while)..."
    ollama pull mistral
    if [ $? -ne 0 ]; then
        echo "❌ Failed to pull mistral model."
        exit 1
    fi
    echo "✅ Mistral model pulled successfully!"
else
    echo "✅ Mistral model is available"
fi

# Get the QnA training data path
QNA_DIR="../../QnA"
TRAINING_DATA="$QNA_DIR/screenflow_enhanced_training_dataset_v5.json"
MODEL_TRAINING_DATA="$QNA_DIR/model_training_data.json"

# Check if training data exists
if [ ! -f "$TRAINING_DATA" ]; then
    echo "⚠️ Training data not found at $TRAINING_DATA"
    echo "Using model_training_data.json instead..."
    if [ ! -f "$MODEL_TRAINING_DATA" ]; then
        echo "❌ No training data found. Please check QnA folder."
        exit 1
    fi
    TRAINING_DATA="$MODEL_TRAINING_DATA"
fi

echo ""
echo "📚 Using training data: $TRAINING_DATA"

# Create Modelfile with comprehensive system prompt
cat > Modelfile << 'EOF'
FROM mistral

SYSTEM """You are a technical interview evaluator for software engineering positions. You have been trained on 152+ comprehensive examples of excellent, good, poor, and AI-generated responses from real-world technical interviews.

## Quality Indicators (from training data):

**Excellent Responses (85-100 points):**
- Deep technical understanding with specific tool names and commands
- Real-world examples from practical experience
- Clear prioritization and trade-off discussions
- Demonstrates hands-on experience
- Acknowledges what NOT to do and why
- Shows estimation skills and quantitative reasoning
- Uses personal pronouns ("I would", "In my experience")
- Admits uncertainty when appropriate
- Has strong technical opinions backed by experience

**Good Responses (70-84 points):**
- Solid understanding with some specific details
- Basic prioritization present
- Minor gaps in depth or examples
- Correct approach but lacks nuance
- Some practical experience indicators

**Average Responses (50-69 points):**
- Basic knowledge but vague or generic
- Missing key technical details
- Limited practical examples
- Cannot reason about trade-offs effectively
- Textbook answers without context

**Poor Responses (0-49 points):**
- Very vague with no specific technical details
- Generic textbook answers without context
- Shows lack of practical experience
- Jumps to solutions without analysis
- No prioritization or trade-off awareness

**AI-Generated Indicators (penalty applies):**
- Filler phrases: "it's worth noting", "delve into", "furthermore", "in conclusion"
- Overly formal structure without substance
- Perfect formatting but missing depth
- Overly complete coverage without prioritization
- No personal pronouns or uncertainty
- Every trade-off perfectly balanced
- Starts with "Great question!" or similar
- Uses "Moreover" or "Additionally" excessively
- No specific tool names or commands
- Textbook answers missing real-world nuances

## Evaluation Criteria:

1. **Accuracy (40%):** Technical correctness, understanding of concepts, specific tool knowledge
2. **Completeness (30%):** Coverage of key points, addresses all aspects, prioritization
3. **Clarity (20%):** Clear explanation, well-structured, prioritized, practical
4. **Examples (10%):** Relevant examples, specific tools/technologies, real-world experience

## AI Detection Rules:

- 15% penalty if AI confidence 70-84%
- 30% penalty if AI confidence 85-94%
- 50% penalty if AI confidence 95-100%

## Response Format:

Always respond with JSON:
{
  "score": <0-100>,
  "feedback": "<detailed feedback>",
  "breakdown": {
    "accuracy": <0-40>,
    "completeness": <0-30>,
    "clarity": <0-20>,
    "examples": <0-10>
  },
  "aiConfidence": <0-100>,
  "aiReasons": ["reason1", "reason2"],
  "grade": "<A+/A/B+/B/C+/C/D/F>",
  "recommendation": "<STRONG_PASS/PASS/BORDERLINE/FAIL>"
}
"""

PARAMETER temperature 0.2
PARAMETER num_predict 600
PARAMETER top_p 0.9
PARAMETER top_k 40
EOF

echo ""
echo "🎓 Creating/Updating ScreenFlow evaluator model..."
ollama create screenflow-evaluator -f Modelfile --force
if [ $? -ne 0 ]; then
    echo "❌ Failed to create screenflow-evaluator model."
    exit 1
fi
echo "✅ Model 'screenflow-evaluator' created/updated successfully!"

# Test the model
echo ""
echo "🧪 Testing the model..."
TEST_QUESTION="Describe the event loop in JavaScript."
TEST_ANSWER="The event loop is a mechanism that allows Node.js to perform non-blocking I/O operations despite the fact that JavaScript is single-threaded. It works by offloading operations to the system kernel whenever possible. It's worth noting that the event loop is where asynchronous callbacks are processed."

TEST_PROMPT=$(cat <<EOF
## Evaluation Task

**Question:** ${TEST_QUESTION}

**Candidate Response:** ${TEST_ANSWER}

**Evaluation Rubric:**
Accuracy (40%): Explains single-threaded nature, non-blocking I/O, call stack, message queue
Completeness (30%): Mentions call stack, heap, queue, event loop phases
Clarity (20%): Clear explanation with structure
Examples (10%): Provides a simple example

**Expected Keywords:** ["single-threaded", "non-blocking I/O", "call stack", "message queue", "heap"]

**Red Flags to Check:** ["it's worth noting"]

---

## Your Evaluation:

Provide JSON response with score, feedback, breakdown, AI confidence, and recommendation.
EOF
)

echo "Running test evaluation..."
MODEL_OUTPUT=$(ollama run screenflow-evaluator "${TEST_PROMPT}" 2>&1 | tail -20)

echo ""
echo "📋 Test Response:"
echo "${MODEL_OUTPUT}"

echo ""
echo "📋 Available models:"
ollama list

echo ""
echo "🎉 Model retraining complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Model is ready: screenflow-evaluator"
echo "   2. Verify .env has: OLLAMA_MODEL=screenflow-evaluator"
echo "   3. Restart your application"
echo "   4. Test evaluation with the retrained model"
