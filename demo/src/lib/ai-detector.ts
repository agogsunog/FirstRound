/**
 * AI Content Detection Module
 * Detects patterns commonly found in AI-generated text
 */

interface AIDetectionResult {
  isLikelyAI: boolean;
  confidence: number; // 0-1
  reasons: string[];
  penalty: number; // 0-1 (percentage to reduce score)
}

// Common AI-generated phrases and patterns
const AI_PHRASES = [
  'in conclusion',
  'it is important to note',
  'it\'s worth noting',
  'it is worth mentioning',
  'in summary',
  'to summarize',
  'in essence',
  'fundamentally',
  'essentially',
  'comprehensively',
  'holistically',
  'leveraging',
  'utilizing',
  'implementing',
  'facilitating',
  'streamlining',
  'optimizing',
  'enhancing',
  'delve into',
  'delve deeper',
  'dive into',
  'dive deeper',
  'crucial aspect',
  'key aspect',
  'pivotal role',
  'plays a crucial role',
  'it\'s crucial to',
  'it is crucial to',
  'it\'s essential to',
  'it is essential to',
  'it\'s important to',
  'it is important to',
  'furthermore',
  'moreover',
  'additionally',
  'consequently',
  'subsequently',
  'nevertheless',
  'nonetheless',
  'henceforth',
  'thereby',
  'therein',
  'wherein',
  'whilst',
  'amongst',
  'firstly',
  'secondly',
  'thirdly',
  'lastly',
  'in this context',
  'in the context of',
  'in the realm of',
  'in terms of',
  'with respect to',
  'with regard to',
  'pertaining to',
  'as previously mentioned',
  'as mentioned earlier',
  'as noted above',
  'as discussed',
  'moving forward',
  'going forward',
  'at the end of the day',
  'when it comes to',
  'it goes without saying',
  'needless to say',
  'this allows for',
  'this enables',
  'this ensures',
  'this provides',
  'robust solution',
  'robust implementation',
  'seamless integration',
  'seamlessly',
  'scalable solution',
  'efficient manner',
  'effective manner',
  'best practices',
  'industry standard',
  'state-of-the-art',
  'cutting-edge',
  'game-changer',
  'paradigm shift',
  'synergy',
  'leverage the power',
  'harness the power',
  'unlock the potential',
  'empower',
  'revolutionize',
  'transformative',
];

// Patterns that indicate AI writing style
const AI_PATTERNS = [
  /\b(let's|let us) (explore|examine|discuss|consider|delve|dive)/i,
  /\b(here's|here is) (a|an|the) (comprehensive|detailed|complete|thorough)/i,
  /\bI'd be happy to\b/i,
  /\bI can help you\b/i,
  /\bAs an AI\b/i,
  /\bAs a language model\b/i,
  /\bI don't have personal\b/i,
  /\bI cannot provide\b/i,
  /\b(great|excellent|good) question\b/i,
  /\bthis (is|represents) a (great|excellent|good|important)/i,
  /\b(first|1\.).*\b(second|2\.).*\b(third|3\.)/is,
  /\b(key (benefits|advantages|features|points)|main (benefits|advantages|features|points))\b/i,
  /\bpros and cons\b/i,
  /\bin a nutshell\b/i,
  /\bto put it simply\b/i,
  /\bsimply put\b/i,
  /\bthe bottom line\b/i,
  /\blong story short\b/i,
];

// Check for unnaturally perfect structure
const STRUCTURE_PATTERNS = [
  /^(introduction|overview|background):/im,
  /^(conclusion|summary|final thoughts):/im,
  /^\d+\.\s+\*\*[^*]+\*\*/m, // Numbered bold headers
  /^#+\s+/m, // Markdown headers
  /^\s*[-•]\s+\*\*[^*]+\*\*:/m, // Bullet points with bold
];

// Detect repetitive sentence structures
function detectRepetitiveStructure(text: string): number {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
  if (sentences.length < 3) return 0;
  
  const starters: Record<string, number> = {};
  sentences.forEach(s => {
    const firstWords = s.trim().split(/\s+/).slice(0, 3).join(' ').toLowerCase();
    starters[firstWords] = (starters[firstWords] || 0) + 1;
  });
  
  const maxRepeat = Math.max(...Object.values(starters));
  return maxRepeat >= 3 ? 0.3 : maxRepeat >= 2 ? 0.1 : 0;
}

// Detect unnaturally high vocabulary diversity (AI tends to use varied synonyms)
function detectVocabularyPatterns(text: string): number {
  const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
  if (words.length < 20) return 0;
  
  const uniqueWords = new Set(words);
  const diversityRatio = uniqueWords.size / words.length;
  
  // Very high diversity (>0.7) in short texts is suspicious
  if (diversityRatio > 0.75 && words.length < 100) return 0.2;
  if (diversityRatio > 0.8 && words.length < 200) return 0.3;
  
  return 0;
}

// Detect overly formal or perfect grammar
function detectFormalityScore(text: string): number {
  const formalIndicators = [
    /\bshall\b/gi,
    /\bwhom\b/gi,
    /\bwhomever\b/gi,
    /\bwhereby\b/gi,
    /\btherefore\b/gi,
    /\bhence\b/gi,
    /\bthus\b/gi,
    /\bconsequently\b/gi,
  ];
  
  let formalCount = 0;
  formalIndicators.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) formalCount += matches.length;
  });
  
  const wordCount = text.split(/\s+/).length;
  const formalRatio = formalCount / wordCount;
  
  return formalRatio > 0.05 ? 0.2 : formalRatio > 0.02 ? 0.1 : 0;
}

/**
 * Detect if text is likely AI-generated
 */
export function detectAIContent(text: string): AIDetectionResult {
  if (!text || text.trim().length < 50) {
    return { isLikelyAI: false, confidence: 0, reasons: [], penalty: 0 };
  }

  const lowerText = text.toLowerCase();
  const reasons: string[] = [];
  let score = 0;

  // Check for AI phrases
  let phraseMatches = 0;
  for (const phrase of AI_PHRASES) {
    if (lowerText.includes(phrase.toLowerCase())) {
      phraseMatches++;
    }
  }
  
  if (phraseMatches >= 5) {
    score += 0.4;
    reasons.push(`Contains ${phraseMatches} AI-typical phrases`);
  } else if (phraseMatches >= 3) {
    score += 0.25;
    reasons.push(`Contains ${phraseMatches} AI-typical phrases`);
  } else if (phraseMatches >= 1) {
    score += 0.1;
  }

  // Check for AI patterns
  let patternMatches = 0;
  for (const pattern of AI_PATTERNS) {
    if (pattern.test(text)) {
      patternMatches++;
    }
  }
  
  if (patternMatches >= 2) {
    score += 0.3;
    reasons.push('Contains AI-typical writing patterns');
  } else if (patternMatches >= 1) {
    score += 0.15;
  }

  // Check for structured formatting
  let structureMatches = 0;
  for (const pattern of STRUCTURE_PATTERNS) {
    if (pattern.test(text)) {
      structureMatches++;
    }
  }
  
  if (structureMatches >= 2) {
    score += 0.2;
    reasons.push('Unnaturally structured formatting');
  }

  // Check repetitive structure
  const repetitiveScore = detectRepetitiveStructure(text);
  if (repetitiveScore > 0) {
    score += repetitiveScore;
    reasons.push('Repetitive sentence structure');
  }

  // Check vocabulary patterns
  const vocabScore = detectVocabularyPatterns(text);
  if (vocabScore > 0) {
    score += vocabScore;
    reasons.push('Unusual vocabulary diversity');
  }

  // Check formality
  const formalScore = detectFormalityScore(text);
  if (formalScore > 0) {
    score += formalScore;
    reasons.push('Overly formal language');
  }

  // Check for suspiciously long, well-formatted response
  const wordCount = text.split(/\s+/).length;
  if (wordCount > 300 && structureMatches >= 1) {
    score += 0.15;
    reasons.push('Suspiciously detailed and structured');
  }

  // Normalize score
  const confidence = Math.min(score, 1);
  const isLikelyAI = confidence >= 0.5;
  
  // Calculate penalty (50% reduction for high confidence AI)
  const penalty = confidence >= 0.7 ? 0.5 : confidence >= 0.5 ? 0.3 : confidence >= 0.3 ? 0.15 : 0;

  return {
    isLikelyAI,
    confidence,
    reasons,
    penalty,
  };
}

/**
 * Detect AI-generated code
 */
export function detectAICode(code: string): AIDetectionResult {
  if (!code || code.trim().length < 50) {
    return { isLikelyAI: false, confidence: 0, reasons: [], penalty: 0 };
  }

  const reasons: string[] = [];
  let score = 0;

  // Check for overly detailed comments
  const commentLines = code.match(/\/\/.*|\/\*[\s\S]*?\*\//g) || [];
  const codeLines = code.split('\n').filter(l => l.trim() && !l.trim().startsWith('//')).length;
  const commentRatio = commentLines.length / Math.max(codeLines, 1);
  
  if (commentRatio > 0.5) {
    score += 0.25;
    reasons.push('Unusually high comment ratio');
  }

  // Check for AI-typical code comments
  const aiCommentPatterns = [
    /\/\/\s*(step|first|then|next|finally)/i,
    /\/\/\s*(this|here|we|now)\s+(is|are|will|can)/i,
    /\/\/\s*initialize/i,
    /\/\/\s*helper function/i,
    /\/\/\s*main logic/i,
    /\/\/\s*error handling/i,
    /\/\/\s*edge case/i,
  ];
  
  let aiCommentCount = 0;
  for (const pattern of aiCommentPatterns) {
    if (pattern.test(code)) aiCommentCount++;
  }
  
  if (aiCommentCount >= 3) {
    score += 0.3;
    reasons.push('AI-typical comment style');
  } else if (aiCommentCount >= 2) {
    score += 0.15;
  }

  // Check for perfect structure (multiple well-named functions)
  const functionCount = (code.match(/function\s+\w+|const\s+\w+\s*=\s*(\([^)]*\)|[^=])\s*=>/g) || []).length;
  if (functionCount >= 4 && codeLines < 50) {
    score += 0.2;
    reasons.push('Unusually well-structured for length');
  }

  // Check for comprehensive error handling
  const tryCatchCount = (code.match(/try\s*{/g) || []).length;
  const throwCount = (code.match(/throw\s+/g) || []).length;
  if (tryCatchCount >= 2 || throwCount >= 2) {
    score += 0.15;
    reasons.push('Comprehensive error handling');
  }

  const confidence = Math.min(score, 1);
  const isLikelyAI = confidence >= 0.5;
  const penalty = confidence >= 0.6 ? 0.4 : confidence >= 0.4 ? 0.2 : confidence >= 0.25 ? 0.1 : 0;

  return {
    isLikelyAI,
    confidence,
    reasons,
    penalty,
  };
}

