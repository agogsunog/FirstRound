/**
 * Enhanced AI Content Detection Module v2.0
 * Multi-layer detection based on QnA strategies
 */

interface AIDetectionResult {
  isLikelyAI: boolean;
  confidence: number; // 0-1
  reasons: string[];
  penalty: number; // 0-1 (percentage to reduce score)
  layer1_technical?: number; // Browser/extension detection
  layer2_behavioral?: number; // Typing patterns
  layer3_timing?: number; // Response timing
  layer4_content?: number; // Content analysis
  layer5_structure?: number; // Structural patterns
}

// Expanded AI phrases from QnA
const AI_PHRASES = [
  'in conclusion', 'it is important to note', "it's worth noting",
  'it is worth mentioning', 'in summary', 'to summarize', 'in essence',
  'fundamentally', 'essentially', 'comprehensively', 'holistically',
  'leveraging', 'utilizing', 'implementing', 'facilitating', 'streamlining',
  'optimizing', 'enhancing', 'delve into', 'delve deeper', 'dive into',
  'dive deeper', 'crucial aspect', 'key aspect', 'pivotal role',
  "plays a crucial role", "it's crucial to", 'it is crucial to',
  "it's essential to", 'it is essential to', "it's important to",
  'it is important to', 'furthermore', 'moreover', 'additionally',
  'consequently', 'subsequently', 'nevertheless', 'nonetheless',
  'henceforth', 'thereby', 'therein', 'wherein', 'whilst', 'amongst',
  'firstly', 'secondly', 'thirdly', 'lastly', 'in this context',
  'in the context of', 'in the realm of', 'in terms of',
  'with respect to', 'with regard to', 'pertaining to',
  'as previously mentioned', 'as mentioned earlier', 'as noted above',
  'as discussed', 'moving forward', 'going forward', 'at the end of the day',
  'when it comes to', "it goes without saying", 'needless to say',
  'this allows for', 'this enables', 'this ensures', 'this provides',
  'robust solution', 'robust implementation', 'seamless integration',
  'seamlessly', 'scalable solution', 'efficient manner', 'effective manner',
  'best practices', 'industry standard', 'state-of-the-art', 'cutting-edge',
  'game-changer', 'paradigm shift', 'synergy', 'leverage the power',
  'harness the power', 'unlock the potential', 'empower', 'revolutionize',
  'transformative', "let's explore", "let's discuss", "let's break this down",
  "here's a comprehensive", "here's a detailed", 'great question',
  "that's a great question", "I'd be happy to", 'I can help you',
  'it depends on the use case', 'there are several ways',
  'there are several approaches', 'there are several methods',
  'key considerations', 'key points', 'key takeaways',
  'best practices suggest', 'comprehensive approach',
  'scalable and maintainable', "Here's my approach",
  'having said that', 'that being said'
];

// AI writing patterns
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

// Structural patterns
const STRUCTURE_PATTERNS = [
  /^(introduction|overview|background):/im,
  /^(conclusion|summary|final thoughts):/im,
  /^\d+\.\s+\*\*[^*]+\*\*/m,
  /^#+\s+/m,
  /^\s*[-•]\s+\*\*[^*]+\*\*:/m,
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

// Detect vocabulary patterns
function detectVocabularyPatterns(text: string): number {
  const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
  if (words.length < 20) return 0;
  
  const uniqueWords = new Set(words);
  const diversityRatio = uniqueWords.size / words.length;
  
  if (diversityRatio > 0.75 && words.length < 100) return 0.2;
  if (diversityRatio > 0.8 && words.length < 200) return 0.3;
  
  return 0;
}

// Detect formality
function detectFormalityScore(text: string): number {
  const formalIndicators = [
    /\bshall\b/gi, /\bwhom\b/gi, /\bwhomever\b/gi, /\bwhereby\b/gi,
    /\btherefore\b/gi, /\bhence\b/gi, /\bthus\b/gi, /\bconsequently\b/gi,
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

// Check for lack of personal pronouns (AI often avoids "I", "my", "we")
function detectPersonalPronouns(text: string): number {
  const personalPronouns = /\b(I|my|me|we|our|us)\b/gi;
  const matches = text.match(personalPronouns);
  const wordCount = text.split(/\s+/).length;
  
  // Very long answers (>200 words) without personal pronouns are suspicious
  if (wordCount > 200 && (!matches || matches.length < 2)) {
    return 0.15;
  }
  
  return 0;
}

/**
 * Enhanced AI content detection with multi-layer analysis
 */
export function detectAIContent(text: string, metadata?: {
  typingPattern?: { cv: number; deletionRatio: number; pauseRatio: number };
  timing?: { wordsPerMinute: number; thinkingTime: number };
  browserEvents?: { tabSwitches: number; largePastes: number; extensionsDetected: number };
}): AIDetectionResult {
  if (!text || text.trim().length < 50) {
    return { isLikelyAI: false, confidence: 0, reasons: [], penalty: 0 };
  }

  const lowerText = text.toLowerCase();
  const reasons: string[] = [];
  let layer1 = 0, layer2 = 0, layer3 = 0, layer4 = 0, layer5 = 0;

  // Layer 1: Technical Detection (Browser/Extension)
  if (metadata?.browserEvents) {
    if (metadata.browserEvents.extensionsDetected > 0) {
      layer1 += 0.5;
      reasons.push('AI browser extension detected');
    }
    if (metadata.browserEvents.largePastes > 0) {
      layer1 += 0.3;
      reasons.push(`${metadata.browserEvents.largePastes} large paste operations detected`);
    }
    if (metadata.browserEvents.tabSwitches > 2) {
      layer1 += 0.2;
      reasons.push(`${metadata.browserEvents.tabSwitches} suspicious tab switches`);
    }
  }

  // Layer 2: Behavioral Analysis (Typing Patterns)
  if (metadata?.typingPattern) {
    const { cv, deletionRatio, pauseRatio } = metadata.typingPattern;
    
    if (cv < 0.3) {
      layer2 += 0.3;
      reasons.push('Robotic typing pattern (too consistent)');
    }
    if (deletionRatio < 0.02) {
      layer2 += 0.25;
      reasons.push('No corrections detected (suspiciously perfect typing)');
    }
    if (pauseRatio < 0.05) {
      layer2 += 0.2;
      reasons.push('No thinking pauses detected');
    }
  }

  // Layer 3: Timing Analysis
  if (metadata?.timing) {
    const { wordsPerMinute, thinkingTime } = metadata.timing;
    
    if (wordsPerMinute > 100) {
      layer3 += 0.4;
      reasons.push(`Impossible typing speed: ${Math.round(wordsPerMinute)} WPM`);
    } else if (wordsPerMinute > 70) {
      layer3 += 0.25;
      reasons.push(`Suspiciously fast typing: ${Math.round(wordsPerMinute)} WPM`);
    }
    
    if (thinkingTime < 3000 && text.split(/\s+/).length > 50) {
      layer3 += 0.25;
      reasons.push('Started typing immediately (likely copy-paste)');
    }
  }

  // Layer 4: Content Analysis
  let phraseMatches = 0;
  for (const phrase of AI_PHRASES) {
    if (lowerText.includes(phrase.toLowerCase())) {
      phraseMatches++;
    }
  }
  
  if (phraseMatches >= 5) {
    layer4 += 0.4;
    reasons.push(`Contains ${phraseMatches} AI-typical phrases`);
  } else if (phraseMatches >= 3) {
    layer4 += 0.25;
    reasons.push(`Contains ${phraseMatches} AI-typical phrases`);
  } else if (phraseMatches >= 1) {
    layer4 += 0.1;
  }

  let patternMatches = 0;
  for (const pattern of AI_PATTERNS) {
    if (pattern.test(text)) {
      patternMatches++;
    }
  }
  
  if (patternMatches >= 2) {
    layer4 += 0.3;
    reasons.push('Contains AI-typical writing patterns');
  } else if (patternMatches >= 1) {
    layer4 += 0.15;
  }

  // Check for lack of personal pronouns
  const pronounScore = detectPersonalPronouns(text);
  if (pronounScore > 0) {
    layer4 += pronounScore;
    reasons.push('Lacks personal pronouns in long answer');
  }

  // Layer 5: Structural Analysis
  let structureMatches = 0;
  for (const pattern of STRUCTURE_PATTERNS) {
    if (pattern.test(text)) {
      structureMatches++;
    }
  }
  
  if (structureMatches >= 2) {
    layer5 += 0.2;
    reasons.push('Unnaturally structured formatting');
  }

  const repetitiveScore = detectRepetitiveStructure(text);
  if (repetitiveScore > 0) {
    layer5 += repetitiveScore;
    reasons.push('Repetitive sentence structure');
  }

  const vocabScore = detectVocabularyPatterns(text);
  if (vocabScore > 0) {
    layer5 += vocabScore;
    reasons.push('Unusual vocabulary diversity');
  }

  const formalScore = detectFormalityScore(text);
  if (formalScore > 0) {
    layer5 += formalScore;
    reasons.push('Overly formal language');
  }

  // Check for suspiciously long, well-formatted response
  const wordCount = text.split(/\s+/).length;
  if (wordCount > 300 && structureMatches >= 1) {
    layer5 += 0.15;
    reasons.push('Suspiciously detailed and structured');
  }

  // Calculate overall confidence (weighted average)
  const totalScore = (layer1 * 0.25) + (layer2 * 0.25) + (layer3 * 0.20) + (layer4 * 0.20) + (layer5 * 0.10);
  const confidence = Math.min(totalScore, 1);
  const isLikelyAI = confidence >= 0.5;
  
  // Calculate penalty based on confidence
  const penalty = confidence >= 0.7 ? 0.5 : confidence >= 0.5 ? 0.3 : confidence >= 0.3 ? 0.15 : 0;

  return {
    isLikelyAI,
    confidence,
    reasons,
    penalty,
    layer1_technical: layer1,
    layer2_behavioral: layer2,
    layer3_timing: layer3,
    layer4_content: layer4,
    layer5_structure: layer5,
  };
}

/**
 * Enhanced AI code detection
 */
export function detectAICode(code: string, metadata?: {
  typingPattern?: { cv: number; deletionRatio: number };
  timing?: { wordsPerMinute: number };
}): AIDetectionResult {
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

  // Check for perfect structure
  const functionCount = (code.match(/function\s+\w+|const\s+\w+\s*=\s*(\([^)]*\)|[^=])\s*=>/g) || []).length;
  if (functionCount >= 4 && codeLines < 50) {
    score += 0.2;
    reasons.push('Unusually well-structured for length');
  }

  // Check for comprehensive error handling (unusual for quick coding tests)
  const tryCatchCount = (code.match(/try\s*{/g) || []).length;
  const throwCount = (code.match(/throw\s+/g) || []).length;
  if (tryCatchCount >= 2 || throwCount >= 2) {
    score += 0.15;
    reasons.push('Comprehensive error handling (unusual for timed test)');
  }

  // Add timing/typing penalties if available
  if (metadata?.timing && metadata.timing.wordsPerMinute > 80) {
    score += 0.2;
    reasons.push('Suspiciously fast code typing speed');
  }

  if (metadata?.typingPattern && metadata.typingPattern.deletionRatio < 0.01) {
    score += 0.15;
    reasons.push('No code corrections (suspiciously perfect)');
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
