/**
 * ScreenFlow AI Detection Module v1.0
 * 
 * This module detects AI-assisted cheating through:
 * 1. Browser extension detection
 * 2. Clipboard monitoring
 * 3. Focus/tab tracking
 * 4. Typing pattern analysis
 * 5. Response timing analysis
 * 
 * Usage:
 *   const detector = new ScreenFlowAIDetector();
 *   detector.startMonitoring();
 *   
 *   // When question is shown
 *   detector.onQuestionStart(questionId, difficulty);
 *   
 *   // When answer is submitted
 *   const report = detector.onAnswerSubmit(answerText);
 *   console.log(report.suspicionScore); // 0-100
 */

class ScreenFlowAIDetector {
  constructor(options = {}) {
    this.options = {
      extensionCheckInterval: 30000,
      suspiciousTabSwitchMin: 5000,
      suspiciousTabSwitchMax: 60000,
      minTypingForAnalysis: 20,
      ...options
    };
    
    this.state = {
      currentQuestion: null,
      keystrokes: [],
      focusEvents: [],
      clipboardEvents: [],
      extensionDetections: [],
      suspiciousActivities: [],
      isMonitoring: false
    };
    
    // AI extension signatures to detect
    this.AI_SIGNATURES = {
      dom: [
        '[data-claude-overlay]',
        '[data-chatgpt-helper]',
        '.copilot-suggestion',
        '#grammarly-extension-root',
        '[data-codeium]',
        '.tabnine-suggestion',
        '[data-cursor-ai]',
        '.phind-overlay',
        '[data-perplexity]',
        '.github-copilot-overlay',
        '[data-sourcegraph]',
        '.cody-ai-panel',
        '.blackbox-ai',
        '[data-pieces]',
        '[class*="ai-assistant"]',
        '[id*="ai-helper"]',
        '[class*="chatgpt"]',
        '[class*="claude"]'
      ],
      globalVars: [
        '__CLAUDE_EXTENSION__',
        '__CHATGPT_HELPER__',
        '__COPILOT_INIT__',
        '__AI_ASSISTANT_ACTIVE__',
        '__CODEIUM_LOADED__',
        '__TABNINE__',
        '__CURSOR_AI__'
      ]
    };
    
    // AI phrase patterns (expanded)
    this.AI_PHRASES = [
      /it's worth noting/i,
      /it's important to (note|mention|remember)/i,
      /let me (break this down|explain)/i,
      /great question/i,
      /that's a great question/i,
      /I'd be happy to/i,
      /delve into/i,
      /in (conclusion|summary)/i,
      /furthermore/i,
      /moreover/i,
      /that being said/i,
      /having said that/i,
      /it depends on (the|your)/i,
      /there are several (ways|approaches|methods)/i,
      /let's (explore|discuss|look at)/i,
      /key (considerations|points|takeaways)/i,
      /best practices suggest/i,
      /industry standard/i,
      /it's (crucial|essential|vital) to/i,
      /comprehensive (solution|approach)/i,
      /robust (solution|implementation)/i,
      /scalable and maintainable/i,
      /Here's (a breakdown|my approach|how I would)/i
    ];
  }
  
  startMonitoring() {
    if (this.state.isMonitoring) return;
    this.state.isMonitoring = true;
    
    this._setupClipboardMonitoring();
    this._setupFocusTracking();
    this._setupTypingCapture();
    this._startExtensionChecks();
    
    console.log('[ScreenFlow] AI Detection monitoring started');
  }
  
  stopMonitoring() {
    this.state.isMonitoring = false;
    if (this._extensionCheckInterval) {
      clearInterval(this._extensionCheckInterval);
    }
  }
  
  // Call when a new question is displayed
  onQuestionStart(questionId, difficulty = 'medium') {
    this.state.currentQuestion = {
      id: questionId,
      difficulty,
      shownAt: Date.now(),
      typingStartedAt: null,
      keystrokeCount: 0
    };
    this.state.keystrokes = [];
  }
  
  // Call when answer is submitted
  onAnswerSubmit(answerText) {
    const now = Date.now();
    const q = this.state.currentQuestion;
    
    if (!q) {
      return { error: 'No question in progress' };
    }
    
    const wordCount = answerText.trim().split(/\s+/).length;
    const charCount = answerText.length;
    
    // Timing analysis
    const timing = {
      thinkingTime: q.typingStartedAt ? q.typingStartedAt - q.shownAt : 0,
      typingTime: q.typingStartedAt ? now - q.typingStartedAt : now - q.shownAt,
      totalTime: now - q.shownAt,
      wordCount,
      charCount,
      wordsPerMinute: q.typingStartedAt ? 
        (wordCount / ((now - q.typingStartedAt) / 60000)) : 0,
      charsPerMinute: q.typingStartedAt ?
        (charCount / ((now - q.typingStartedAt) / 60000)) : 0
    };
    
    // Typing pattern analysis
    const typingAnalysis = this._analyzeTypingPattern();
    
    // Content analysis
    const contentAnalysis = this._analyzeContent(answerText);
    
    // Focus events during this question
    const questionFocusEvents = this.state.focusEvents.filter(
      e => e.timestamp >= q.shownAt
    );
    
    // Clipboard events during this question
    const questionClipboardEvents = this.state.clipboardEvents.filter(
      e => e.timestamp >= q.shownAt
    );
    
    // Calculate overall suspicion score
    const suspicionScore = this._calculateSuspicionScore({
      timing,
      typingAnalysis,
      contentAnalysis,
      focusEvents: questionFocusEvents,
      clipboardEvents: questionClipboardEvents
    });
    
    const report = {
      questionId: q.id,
      timing,
      typingAnalysis,
      contentAnalysis,
      focusEvents: questionFocusEvents,
      clipboardEvents: questionClipboardEvents,
      extensionDetections: this.state.extensionDetections,
      suspicionScore,
      riskLevel: this._getRiskLevel(suspicionScore),
      flags: this._getFlags({
        timing,
        typingAnalysis,
        contentAnalysis,
        focusEvents: questionFocusEvents,
        clipboardEvents: questionClipboardEvents
      })
    };
    
    return report;
  }
  
  // Get full session report
  getSessionReport() {
    return {
      extensionDetections: this.state.extensionDetections,
      totalFocusEvents: this.state.focusEvents.length,
      totalClipboardEvents: this.state.clipboardEvents.length,
      suspiciousActivities: this.state.suspiciousActivities
    };
  }
  
  // ========== PRIVATE METHODS ==========
  
  _setupClipboardMonitoring() {
    document.addEventListener('paste', (e) => {
      const pastedText = e.clipboardData?.getData('text') || '';
      const now = Date.now();
      
      const event = {
        timestamp: now,
        length: pastedText.length,
        preview: pastedText.substring(0, 100),
        wordCount: pastedText.trim().split(/\s+/).length,
        isLargePaste: pastedText.length > 150,
        containsCode: /```|function\s|const\s|let\s|import\s|class\s|def\s|public\s/.test(pastedText),
        containsFormatting: /^[•\-\*]\s|^#+\s|^\d+\.\s/m.test(pastedText)
      };
      
      this.state.clipboardEvents.push(event);
      
      if (event.isLargePaste) {
        this._flagActivity('large_paste', {
          length: pastedText.length,
          wordCount: event.wordCount
        });
      }
    });
    
    // Track copy events too (might be copying question to AI)
    document.addEventListener('copy', () => {
      this._flagActivity('copy_event', { timestamp: Date.now() });
    });
  }
  
  _setupFocusTracking() {
    let lastBlurTime = null;
    
    document.addEventListener('visibilitychange', () => {
      const now = Date.now();
      
      if (document.hidden) {
        lastBlurTime = now;
        this.state.focusEvents.push({
          type: 'tab_hidden',
          timestamp: now
        });
      } else {
        const awayDuration = lastBlurTime ? now - lastBlurTime : 0;
        this.state.focusEvents.push({
          type: 'tab_visible',
          timestamp: now,
          awayDuration
        });
        
        // Suspicious if away for 5-60 seconds (time to ask AI)
        if (awayDuration >= this.options.suspiciousTabSwitchMin && 
            awayDuration <= this.options.suspiciousTabSwitchMax) {
          this._flagActivity('suspicious_tab_switch', {
            duration: awayDuration,
            timestamp: now
          });
        }
      }
    });
    
    window.addEventListener('blur', () => {
      this.state.focusEvents.push({
        type: 'window_blur',
        timestamp: Date.now()
      });
    });
  }
  
  _setupTypingCapture() {
    // Capture on any input/textarea that might be answer field
    document.addEventListener('keydown', (e) => {
      if (!this.state.currentQuestion) return;
      
      // Only track in text input areas
      const target = e.target;
      if (!['INPUT', 'TEXTAREA'].includes(target.tagName) && 
          !target.isContentEditable) {
        return;
      }
      
      const now = Date.now();
      const lastKeystroke = this.state.keystrokes[this.state.keystrokes.length - 1];
      const interval = lastKeystroke ? now - lastKeystroke.timestamp : 0;
      
      // Record first typing time
      if (!this.state.currentQuestion.typingStartedAt && 
          e.key.length === 1) { // Actual character, not modifier
        this.state.currentQuestion.typingStartedAt = now;
      }
      
      this.state.keystrokes.push({
        timestamp: now,
        interval,
        isBackspace: e.key === 'Backspace',
        isDelete: e.key === 'Delete',
        isModifier: e.ctrlKey || e.metaKey || e.altKey,
        keyLength: e.key.length // 1 for chars, more for special keys
      });
      
      this.state.currentQuestion.keystrokeCount++;
    });
  }
  
  _startExtensionChecks() {
    // Check immediately
    this._checkForExtensions();
    
    // Then periodically
    this._extensionCheckInterval = setInterval(
      () => this._checkForExtensions(),
      this.options.extensionCheckInterval
    );
  }
  
  _checkForExtensions() {
    const detections = [];
    
    // Check DOM elements
    this.AI_SIGNATURES.dom.forEach(selector => {
      try {
        if (document.querySelector(selector)) {
          detections.push({ type: 'dom', selector });
        }
      } catch (e) {
        // Invalid selector, skip
      }
    });
    
    // Check global variables
    this.AI_SIGNATURES.globalVars.forEach(varName => {
      if (typeof window[varName] !== 'undefined') {
        detections.push({ type: 'global_var', name: varName });
      }
    });
    
    // Check for extension script injections
    document.querySelectorAll('script[src]').forEach(script => {
      if (script.src.includes('chrome-extension://') ||
          script.src.includes('moz-extension://')) {
        detections.push({ type: 'extension_script', src: script.src });
      }
    });
    
    if (detections.length > 0) {
      this.state.extensionDetections.push({
        timestamp: Date.now(),
        detections
      });
      this._flagActivity('ai_extension_detected', detections);
    }
  }
  
  _analyzeTypingPattern() {
    const keystrokes = this.state.keystrokes;
    
    if (keystrokes.length < this.options.minTypingForAnalysis) {
      return { sufficient_data: false };
    }
    
    // Filter to valid intervals (exclude very long pauses and first keystroke)
    const intervals = keystrokes
      .filter(k => k.interval > 0 && k.interval < 3000 && k.keyLength === 1)
      .map(k => k.interval);
    
    if (intervals.length < 10) {
      return { sufficient_data: false };
    }
    
    // Calculate statistics
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((sum, i) => sum + Math.pow(i - avg, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);
    const cv = stdDev / avg; // Coefficient of variation
    
    // Count corrections
    const deletions = keystrokes.filter(k => k.isBackspace || k.isDelete).length;
    const deletionRatio = deletions / keystrokes.length;
    
    // Count thinking pauses (> 1 second)
    const longPauses = intervals.filter(i => i > 1000).length;
    const pauseRatio = longPauses / intervals.length;
    
    // Detect burst patterns (paste-like behavior)
    const burstPattern = this._detectBurstPattern(intervals);
    
    // Calculate signals
    const signals = {
      tooConsistent: cv < 0.35, // Human typing has CV > 0.4 typically
      noCorrections: deletionRatio < 0.02, // Humans make 3-15% corrections
      noThinkingPauses: pauseRatio < 0.03, // Humans pause to think
      perfectSpeed: avg < 80 || avg > 400, // Unnatural speed
      burstPattern: burstPattern
    };
    
    return {
      sufficient_data: true,
      metrics: {
        avgInterval: Math.round(avg),
        coefficientOfVariation: cv.toFixed(3),
        deletionRatio: deletionRatio.toFixed(3),
        pauseRatio: pauseRatio.toFixed(3),
        totalKeystrokes: keystrokes.length
      },
      signals,
      signalCount: Object.values(signals).filter(Boolean).length
    };
  }
  
  _detectBurstPattern(intervals) {
    if (intervals.length < 20) return false;
    
    let bursts = 0;
    const windowSize = 5;
    
    for (let i = windowSize; i < intervals.length - windowSize; i++) {
      const before = intervals.slice(i - windowSize, i);
      const current = intervals.slice(i, i + windowSize);
      const after = intervals.slice(i + windowSize, i + windowSize * 2);
      
      const avgBefore = before.reduce((a, b) => a + b, 0) / windowSize;
      const avgCurrent = current.reduce((a, b) => a + b, 0) / windowSize;
      const avgAfter = after.length === windowSize ? 
        after.reduce((a, b) => a + b, 0) / windowSize : avgBefore;
      
      // Burst = normal → very fast → normal
      if (avgBefore > 120 && avgCurrent < 50 && avgAfter > 120) {
        bursts++;
      }
    }
    
    return bursts >= 2;
  }
  
  _analyzeContent(text) {
    const flags = [];
    
    // Check for AI phrases
    const aiPhraseMatches = [];
    this.AI_PHRASES.forEach(pattern => {
      if (pattern.test(text)) {
        aiPhraseMatches.push(pattern.source);
      }
    });
    
    if (aiPhraseMatches.length > 0) {
      flags.push({
        type: 'ai_phrases',
        count: aiPhraseMatches.length,
        matches: aiPhraseMatches.slice(0, 5) // First 5
      });
    }
    
    // Check for over-formatting
    const bulletPoints = (text.match(/^[•\-\*]\s/gm) || []).length;
    const numberedLists = (text.match(/^\d+\.\s/gm) || []).length;
    const headers = (text.match(/^#+\s/gm) || []).length;
    
    if (bulletPoints > 6 || (bulletPoints > 3 && headers >= 2)) {
      flags.push({ type: 'over_formatted', bulletPoints, headers });
    }
    
    // Check for lack of personal voice
    const personalPronouns = (text.match(/\bI\b|\bmy\b|\bme\b|\bI've\b|\bI'd\b/gi) || []).length;
    const wordCount = text.trim().split(/\s+/).length;
    
    if (wordCount > 100 && personalPronouns < 2) {
      flags.push({ type: 'impersonal_voice', pronounCount: personalPronouns });
    }
    
    // Check for perfect structure (intro → points → conclusion)
    const hasIntro = /^(First|To begin|Let me|I would|The approach)/i.test(text);
    const hasConclusion = /(In conclusion|To summarize|In summary|Overall,)/.test(text);
    if (hasIntro && hasConclusion && bulletPoints > 3) {
      flags.push({ type: 'perfect_essay_structure' });
    }
    
    // Check for hedging language (AI is trained to hedge)
    const hedges = (text.match(/\b(typically|generally|usually|often|might|could|may|depends on|it varies)\b/gi) || []).length;
    if (hedges > 5) {
      flags.push({ type: 'excessive_hedging', count: hedges });
    }
    
    return {
      flags,
      metrics: {
        wordCount,
        bulletPoints,
        headers,
        personalPronouns,
        aiPhraseCount: aiPhraseMatches.length,
        hedgeCount: (text.match(/\b(typically|generally|usually)\b/gi) || []).length
      }
    };
  }
  
  _calculateSuspicionScore(data) {
    let score = 0;
    
    // Timing signals
    if (data.timing.wordsPerMinute > 100) score += 40;
    else if (data.timing.wordsPerMinute > 70) score += 20;
    
    if (data.timing.thinkingTime < 3000 && data.timing.wordCount > 50) {
      score += 25;
    }
    
    // Typing pattern signals
    if (data.typingAnalysis.sufficient_data) {
      const signals = data.typingAnalysis.signals;
      if (signals.tooConsistent) score += 25;
      if (signals.noCorrections) score += 15;
      if (signals.noThinkingPauses) score += 15;
      if (signals.burstPattern) score += 30;
      if (signals.perfectSpeed) score += 20;
    }
    
    // Content signals
    data.contentAnalysis.flags.forEach(flag => {
      switch (flag.type) {
        case 'ai_phrases': score += Math.min(flag.count * 8, 25); break;
        case 'over_formatted': score += 15; break;
        case 'impersonal_voice': score += 10; break;
        case 'perfect_essay_structure': score += 15; break;
        case 'excessive_hedging': score += 10; break;
      }
    });
    
    // Extension detections (most serious)
    if (this.state.extensionDetections.length > 0) {
      score += 50;
    }
    
    // Clipboard signals
    const largePastes = data.clipboardEvents.filter(e => e.isLargePaste);
    score += Math.min(largePastes.length * 25, 50);
    
    // Focus signals
    const suspiciousSwitches = data.focusEvents.filter(e => 
      e.type === 'tab_visible' && 
      e.awayDuration >= this.options.suspiciousTabSwitchMin &&
      e.awayDuration <= this.options.suspiciousTabSwitchMax
    );
    score += Math.min(suspiciousSwitches.length * 15, 30);
    
    return Math.min(100, score);
  }
  
  _getRiskLevel(score) {
    if (score >= 80) return 'DEFINITE_AI';
    if (score >= 60) return 'HIGH_RISK';
    if (score >= 35) return 'MEDIUM_RISK';
    return 'LOW_RISK';
  }
  
  _getFlags(data) {
    const flags = [];
    
    // Timing flags
    if (data.timing.wordsPerMinute > 100) {
      flags.push('IMPOSSIBLE_TYPING_SPEED');
    }
    if (data.timing.thinkingTime < 3000 && data.timing.wordCount > 50) {
      flags.push('NO_THINKING_TIME');
    }
    
    // Typing pattern flags
    if (data.typingAnalysis.sufficient_data) {
      if (data.typingAnalysis.signals.burstPattern) {
        flags.push('PASTE_BURST_PATTERN');
      }
      if (data.typingAnalysis.signals.tooConsistent) {
        flags.push('ROBOTIC_TYPING');
      }
      if (data.typingAnalysis.signals.noCorrections) {
        flags.push('PERFECT_TYPING');
      }
    }
    
    // Content flags
    data.contentAnalysis.flags.forEach(f => {
      if (f.type === 'ai_phrases') flags.push('AI_PHRASE_DETECTED');
      if (f.type === 'over_formatted') flags.push('OVER_FORMATTED');
      if (f.type === 'impersonal_voice') flags.push('IMPERSONAL_VOICE');
    });
    
    // Event flags
    if (data.clipboardEvents.some(e => e.isLargePaste)) {
      flags.push('LARGE_PASTE_DETECTED');
    }
    
    const suspiciousSwitches = data.focusEvents.filter(e =>
      e.type === 'tab_visible' && e.awayDuration > 5000
    );
    if (suspiciousSwitches.length > 0) {
      flags.push('SUSPICIOUS_TAB_SWITCH');
    }
    
    if (this.state.extensionDetections.length > 0) {
      flags.push('AI_EXTENSION_DETECTED');
    }
    
    return flags;
  }
  
  _flagActivity(type, data) {
    this.state.suspiciousActivities.push({
      type,
      data,
      timestamp: Date.now()
    });
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ScreenFlowAIDetector;
}

// Also attach to window for browser use
if (typeof window !== 'undefined') {
  window.ScreenFlowAIDetector = ScreenFlowAIDetector;
}
