/**
 * Real-time Cheating Detection Service
 * Detects copy-paste, tab switching, browser extensions, and other suspicious behaviors
 */

export interface CheatingEvent {
  type: 'copy_paste' | 'tab_switch' | 'extension_detected' | 'suspicious_behavior' | 'time_anomaly' | 'ai_detected';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  details?: Record<string, any>;
  timestamp: Date;
  questionId?: string;
}

class CheatingDetector {
  private events: CheatingEvent[] = [];
  private tabSwitchCount = 0;
  private copyPasteCount = 0;
  private lastActivityTime = Date.now();
  private isWindowFocused = true;
  private suspiciousPatterns: string[] = [];

  /**
   * Initialize cheating detection hooks
   */
  initialize() {
    if (typeof window === 'undefined') return;

    // Detect copy-paste
    this.detectCopyPaste();
    
    // Detect tab switching
    this.detectTabSwitch();
    
    // Detect browser extensions
    this.detectExtensions();
    
    // Monitor suspicious behaviors
    this.monitorSuspiciousBehaviors();
    
    // Monitor time anomalies
    this.monitorTimeAnomalies();
  }

  /**
   * Detect copy-paste events
   */
  private detectCopyPaste() {
    document.addEventListener('paste', (e) => {
      this.copyPasteCount++;
      const severity = this.copyPasteCount > 3 ? 'high' : this.copyPasteCount > 1 ? 'medium' : 'low';
      
      this.addEvent({
        type: 'copy_paste',
        severity,
        description: `Copy-paste detected (${this.copyPasteCount} time${this.copyPasteCount > 1 ? 's' : ''})`,
        details: {
          count: this.copyPasteCount,
          clipboardData: e.clipboardData?.getData('text/plain')?.substring(0, 100) || 'N/A',
        },
        timestamp: new Date(),
      });
    });

    // Detect Ctrl+V / Cmd+V
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        this.copyPasteCount++;
        const severity = this.copyPasteCount > 3 ? 'high' : this.copyPasteCount > 1 ? 'medium' : 'low';
        
        this.addEvent({
          type: 'copy_paste',
          severity,
          description: `Paste keyboard shortcut detected (${this.copyPasteCount} time${this.copyPasteCount > 1 ? 's' : ''})`,
          details: {
            count: this.copyPasteCount,
            keyCombo: e.ctrlKey ? 'Ctrl+V' : 'Cmd+V',
          },
          timestamp: new Date(),
        });
      }
    });
  }

  /**
   * Detect tab switching / window focus loss
   */
  private detectTabSwitch() {
    window.addEventListener('blur', () => {
      this.isWindowFocused = false;
      this.tabSwitchCount++;
      const severity = this.tabSwitchCount > 5 ? 'critical' : this.tabSwitchCount > 3 ? 'high' : 'medium';
      
      this.addEvent({
        type: 'tab_switch',
        severity,
        description: `Tab/window switched (${this.tabSwitchCount} time${this.tabSwitchCount > 1 ? 's' : ''})`,
        details: {
          count: this.tabSwitchCount,
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date(),
      });
    });

    window.addEventListener('focus', () => {
      if (!this.isWindowFocused) {
        // Calculate time away
        const timeAway = Date.now() - this.lastActivityTime;
        if (timeAway > 5000) { // More than 5 seconds away
          this.addEvent({
            type: 'tab_switch',
            severity: timeAway > 30000 ? 'critical' : 'high',
            description: `Returned to tab after ${Math.round(timeAway / 1000)} seconds`,
            details: {
              timeAwayMs: timeAway,
              timeAwaySeconds: Math.round(timeAway / 1000),
            },
            timestamp: new Date(),
          });
        }
      }
      this.isWindowFocused = true;
      this.lastActivityTime = Date.now();
    });

    // Detect visibility changes (more reliable)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.tabSwitchCount++;
        this.lastActivityTime = Date.now();
      } else {
        const timeAway = Date.now() - this.lastActivityTime;
        if (timeAway > 5000) {
          this.addEvent({
            type: 'tab_switch',
            severity: timeAway > 30000 ? 'critical' : timeAway > 10000 ? 'high' : 'medium',
            description: `Page hidden for ${Math.round(timeAway / 1000)} seconds`,
            details: {
              timeAwayMs: timeAway,
              timeAwaySeconds: Math.round(timeAway / 1000),
            },
            timestamp: new Date(),
          });
        }
      }
    });
  }

  /**
   * Detect browser extensions and external AI tools (Comet, Perplexity, etc.)
   */
  private detectExtensions() {
    // Check for common extension indicators
    const extensionIndicators = [
      'chrome-extension://',
      'moz-extension://',
      'safari-extension://',
    ];

    // External AI tool indicators (Comet, Perplexity, ChatGPT, etc.)
    const externalToolIndicators = [
      'comet',
      'perplexity',
      'chatgpt',
      'claude',
      'copilot',
      'cursor',
      'github-copilot',
      'tabby',
      'codeium',
      'ai-assistant',
    ];

    // Try to detect if extensions are modifying the page
    const originalConsole = console.log;
    let extensionDetected = false;
    let externalToolDetected = false;

    // Check for modified DOM elements (common extension behavior)
    setTimeout(() => {
      const scripts = Array.from(document.querySelectorAll('script'));
      const suspiciousScripts = scripts.filter(script => {
        const src = script.src || '';
        return extensionIndicators.some(indicator => src.includes(indicator));
      });

      if (suspiciousScripts.length > 0) {
        extensionDetected = true;
        this.addEvent({
          type: 'extension_detected',
          severity: 'medium',
          description: `Browser extension detected (${suspiciousScripts.length} script${suspiciousScripts.length > 1 ? 's' : ''})`,
          details: {
            scriptCount: suspiciousScripts.length,
            userAgent: navigator.userAgent,
          },
          timestamp: new Date(),
        });
      }

      // Check for external AI tools in window object
      const windowKeys = Object.keys(window);
      const detectedTools: string[] = [];
      
      windowKeys.forEach(key => {
        const lowerKey = key.toLowerCase();
        externalToolIndicators.forEach(tool => {
          if (lowerKey.includes(tool) && !detectedTools.includes(tool)) {
            detectedTools.push(tool);
          }
        });
      });

      // Check for AI tool DOM elements
      const aiToolSelectors = [
        '[data-comet]',
        '[data-perplexity]',
        '[id*="comet"]',
        '[id*="perplexity"]',
        '[class*="comet"]',
        '[class*="perplexity"]',
        '[class*="ai-assistant"]',
        '[class*="copilot"]',
      ];

      aiToolSelectors.forEach(selector => {
        try {
          const elements = document.querySelectorAll(selector);
          if (elements.length > 0) {
            const toolName = selector.replace(/[\[\]()]/g, '').replace(/data-|id|class|\*/g, '').trim();
            if (toolName && !detectedTools.includes(toolName)) {
              detectedTools.push(toolName);
            }
          }
        } catch (e) {
          // Ignore invalid selectors
        }
      });

      // Check for AI tool iframes
      const iframes = Array.from(document.querySelectorAll('iframe'));
      iframes.forEach(iframe => {
        try {
          const src = iframe.src || '';
          externalToolIndicators.forEach(tool => {
            if (src.toLowerCase().includes(tool) && !detectedTools.includes(tool)) {
              detectedTools.push(tool);
            }
          });
        } catch (e) {
          // Cross-origin iframe, can't access
        }
      });

      // Check localStorage and sessionStorage for AI tool indicators
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)?.toLowerCase() || '';
          externalToolIndicators.forEach(tool => {
            if (key.includes(tool) && !detectedTools.includes(tool)) {
              detectedTools.push(tool);
            }
          });
        }
      } catch (e) {
        // Ignore storage access errors
      }

      if (detectedTools.length > 0) {
        externalToolDetected = true;
        this.addEvent({
          type: 'extension_detected',
          severity: 'critical',
          description: `External AI tool detected: ${detectedTools.join(', ')}`,
          details: {
            tools: detectedTools,
            userAgent: navigator.userAgent,
            detectionMethod: 'window-object-dom-storage',
          },
          timestamp: new Date(),
        });
      }
    }, 2000);

    // Monitor for AI tool API calls (if possible)
    const originalFetch = window.fetch;
    window.fetch = function(...args) {
      const url = args[0]?.toString() || '';
      externalToolIndicators.forEach(tool => {
        if (url.toLowerCase().includes(tool) && !externalToolDetected) {
          externalToolDetected = true;
          // This will be called in the context of the detector
          // We'll handle it via a callback
        }
      });
      return originalFetch.apply(this, args);
    };

    // Detect if DevTools is open (common for cheating)
    let devToolsOpen = false;
    const checkDevTools = () => {
      const widthThreshold = window.outerWidth - window.innerWidth > 160;
      const heightThreshold = window.outerHeight - window.innerHeight > 160;
      
      if (widthThreshold || heightThreshold) {
        if (!devToolsOpen) {
          devToolsOpen = true;
          this.addEvent({
            type: 'suspicious_behavior',
            severity: 'medium',
            description: 'Developer tools may be open',
            details: {
              widthDiff: window.outerWidth - window.innerWidth,
              heightDiff: window.outerHeight - window.innerHeight,
            },
            timestamp: new Date(),
          });
        }
      } else {
        devToolsOpen = false;
      }
    };

    setInterval(checkDevTools, 2000);
  }

  /**
   * Monitor suspicious behaviors
   */
  private monitorSuspiciousBehaviors() {
    // Detect rapid typing (possible copy-paste)
    let lastKeyTime = Date.now();
    let rapidKeyCount = 0;

    document.addEventListener('keydown', (e) => {
      const now = Date.now();
      const timeDiff = now - lastKeyTime;

      if (timeDiff < 50) { // Very fast typing (< 50ms between keys)
        rapidKeyCount++;
        if (rapidKeyCount > 10) {
          this.addEvent({
            type: 'suspicious_behavior',
            severity: 'high',
            description: 'Unusually rapid typing detected (possible copy-paste)',
            details: {
              rapidKeyCount,
              averageTimeBetweenKeys: timeDiff,
            },
            timestamp: new Date(),
          });
          rapidKeyCount = 0;
        }
      } else {
        rapidKeyCount = 0;
      }

      lastKeyTime = now;
    });

    // Detect right-click (common for copy-paste)
    let rightClickCount = 0;
    document.addEventListener('contextmenu', (e) => {
      rightClickCount++;
      if (rightClickCount > 2) {
        this.addEvent({
          type: 'suspicious_behavior',
          severity: 'low',
          description: 'Multiple right-clicks detected',
          details: {
            rightClickCount,
          },
          timestamp: new Date(),
        });
      }
    });

    // Detect if user is selecting text frequently (copy behavior)
    let selectionCount = 0;
    document.addEventListener('selectionchange', () => {
      const selection = window.getSelection();
      if (selection && selection.toString().length > 10) {
        selectionCount++;
        if (selectionCount > 5) {
          this.addEvent({
            type: 'suspicious_behavior',
            severity: 'medium',
            description: 'Frequent text selection detected',
            details: {
              selectionCount,
              selectedText: selection.toString().substring(0, 50),
            },
            timestamp: new Date(),
          });
          selectionCount = 0;
        }
      }
    });
  }

  /**
   * Monitor time anomalies (unusually fast responses)
   */
  private monitorTimeAnomalies() {
    // This will be called when questions are answered
    // Track time spent on each question
  }

  /**
   * Record time spent on a question
   */
  recordQuestionTime(questionId: string, timeSpent: number, expectedMinTime: number = 30) {
    if (timeSpent < expectedMinTime) {
      this.addEvent({
        type: 'time_anomaly',
        severity: timeSpent < expectedMinTime / 2 ? 'high' : 'medium',
        description: `Unusually fast response (${Math.round(timeSpent)}s, expected ${expectedMinTime}s+)`,
        details: {
          timeSpent,
          expectedMinTime,
          questionId,
        },
        timestamp: new Date(),
        questionId,
      });
    }
  }

  /**
   * Add cheating event
   */
  private addEvent(event: CheatingEvent) {
    this.events.push(event);
    this.suspiciousPatterns.push(event.type);

    // Send to backend
    this.reportEvent(event);
  }

  private accessToken: string | null = null;

  /**
   * Set access token for reporting
   */
  setAccessToken(token: string) {
    this.accessToken = token;
  }

  /**
   * Report cheating event to backend
   */
  private async reportEvent(event: CheatingEvent) {
    if (!this.accessToken) {
      console.warn('Access token not set, cannot report cheating event');
      return;
    }

    try {
      await fetch('/api/cheating/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...event,
          accessToken: this.accessToken,
        }),
      });
    } catch (error) {
      console.error('Failed to report cheating event:', error);
    }
  }

  /**
   * Get all cheating events
   */
  getEvents(): CheatingEvent[] {
    return [...this.events];
  }

  /**
   * Get cheating score (0-100)
   */
  getCheatingScore(): number {
    let score = 0;

    // Tab switches: 10 points each, max 40
    score += Math.min(this.tabSwitchCount * 10, 40);

    // Copy-paste: 15 points each, max 45
    score += Math.min(this.copyPasteCount * 15, 45);

    // Other events: 5 points each, max 15
    const otherEvents = this.events.filter(e => 
      e.type !== 'tab_switch' && e.type !== 'copy_paste'
    ).length;
    score += Math.min(otherEvents * 5, 15);

    return Math.min(score, 100);
  }

  /**
   * Get summary of cheating flags
   */
  getCheatingFlags(): string[] {
    const flags: string[] = [];
    
    if (this.tabSwitchCount > 0) flags.push('tab_switch');
    if (this.copyPasteCount > 0) flags.push('copy_paste');
    if (this.events.some(e => e.type === 'extension_detected')) flags.push('extension_detected');
    if (this.events.some(e => e.type === 'suspicious_behavior')) flags.push('suspicious_behavior');
    if (this.events.some(e => e.type === 'time_anomaly')) flags.push('time_anomaly');

    return flags;
  }

  /**
   * Reset detector (for new assessment)
   */
  reset() {
    this.events = [];
    this.tabSwitchCount = 0;
    this.copyPasteCount = 0;
    this.lastActivityTime = Date.now();
    this.isWindowFocused = true;
    this.suspiciousPatterns = [];
  }
}

// Singleton instance
export const cheatingDetector = new CheatingDetector();
