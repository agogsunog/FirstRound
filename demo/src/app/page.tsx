'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { 
  User, Mail, Phone, Briefcase, Clock, ArrowRight, ArrowLeft,
  CheckCircle, XCircle, Code2, MessageSquare, Award, Target,
  RotateCcw, Send, Loader2, Trophy, AlertTriangle, Zap, Database
} from 'lucide-react';

// Dynamic import for Monaco Editor
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { 
  ssr: false,
  loading: () => (
    <div className="h-[300px] bg-slate-900 rounded-xl flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-slate-500 animate-spin" />
    </div>
  )
});

// Types
interface CandidateInfo {
  name: string;
  email: string;
  phone: string;
  role: string;
}

interface Question {
  id: string;
  type: 'mcq' | 'short_answer' | 'coding';
  content: string;
  options?: Array<{ id: string; text: string }>;
  starterCode?: string;
  language?: string;
  points: number;
}

interface Assessment {
  id: string;
  title: string;
  role: string;
  track: string;
  seniority: string;
  experience: string;
  timeMinutes: number;
  description: string;
  skills: string[];
  questions: Question[];
}

interface Response {
  questionId: string;
  answer: string;
  code?: string;
}

interface QuestionScore {
  questionId: string;
  type: string;
  content: string;
  score: number;
  maxScore: number;
  feedback: string;
  answer: string;
  isCorrect?: boolean;
}

interface EvaluationResult {
  totalScore: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  mcqScore: { earned: number; total: number };
  shortAnswerScore: { earned: number; total: number };
  codingScore: { earned: number; total: number };
  questionScores: QuestionScore[];
  grade: string;
  evaluationMode?: string;
  cheating?: {
    isCheater: boolean;
    cheatingScore: number;
    cheatingFlags: string[];
    cheatingLogs: Array<{
      type: string;
      severity: string;
      description: string;
      detectedAt: string;
    }>;
  };
}

// Role options
const roleOptions = [
  { value: 'fe-sde2', label: 'SDE-2 Frontend (5-10 years)', track: 'Frontend' },
  { value: 'fe-sde3', label: 'SDE-3 Frontend (7+ years)', track: 'Frontend' },
  { value: 'be-sde2', label: 'SDE-2 Backend (3-6 years)', track: 'Backend' },
  { value: 'be-sde3', label: 'SDE-3 Backend (7+ years)', track: 'Backend' },
];

type Step = 'register' | 'assessment' | 'results';

// Validation helpers
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

const validatePhone = (phone: string): boolean => {
  // Remove spaces, dashes, and country code prefix
  const cleaned = phone.replace(/[\s\-\+]/g, '').replace(/^91/, '');
  return /^\d{10}$/.test(cleaned);
};

const formatPhone = (phone: string): string => {
  // Keep only digits
  return phone.replace(/[^\d]/g, '').slice(-10);
};

interface ValidationErrors {
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
}

export default function AssessmentApp() {
  const [step, setStep] = useState<Step>('register');
  const [candidate, setCandidate] = useState<CandidateInfo>({
    name: '',
    email: '',
    phone: '',
    role: '',
  });
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response>>({});
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<EvaluationResult | null>(null);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [aiDetectionMetadata, setAiDetectionMetadata] = useState<Record<string, any>>({});

  // Check database connection on mount
  useEffect(() => {
    checkDatabaseConnection();
  }, []);

  // Timer
  useEffect(() => {
    if (step !== 'assessment' || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [step, timeRemaining]);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (step !== 'assessment' || !accessToken) return;

    const saveInterval = setInterval(() => {
      saveProgress();
    }, 30000);

    return () => clearInterval(saveInterval);
  }, [step, accessToken, responses]);

  // Initialize AI detection monitoring
  useEffect(() => {
    if (step !== 'assessment') return;

    // Load AI detector script
    const script = document.createElement('script');
    script.src = '/ai-detector.js';
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      // @ts-ignore - ScreenFlowAIDetector is loaded from script
      if (window.ScreenFlowAIDetector) {
        // @ts-ignore
        const detector = new window.ScreenFlowAIDetector();
        detector.startMonitoring();
        
        // Store detector globally for access
        (window as any).__screenflowDetector = detector;

        // Track question changes
        if (assessment && assessment.questions[currentQuestion]) {
          const question = assessment.questions[currentQuestion];
          detector.onQuestionStart(question.id, question.difficulty || 'medium');
        }
      }
    };

    return () => {
      // @ts-ignore
      if ((window as any).__screenflowDetector) {
        // @ts-ignore
        (window as any).__screenflowDetector.stopMonitoring();
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [step, assessment, currentQuestion]);

  const checkDatabaseConnection = async () => {
    try {
      const res = await fetch('/api/assessments');
      setDbConnected(res.ok);
    } catch {
      setDbConnected(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartAssessment = async () => {
    const errors: ValidationErrors = {};
    
    // Validate name
    if (!candidate.name || candidate.name.trim().length < 2) {
      errors.name = 'Please enter your full name (at least 2 characters)';
    }
    
    // Validate email
    if (!candidate.email) {
      errors.email = 'Email is required';
    } else if (!validateEmail(candidate.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    // Validate phone
    if (!candidate.phone) {
      errors.phone = 'Phone number is required';
    } else if (!validatePhone(candidate.phone)) {
      errors.phone = 'Please enter a valid 10-digit mobile number';
    }
    
    // Validate role
    if (!candidate.role) {
      errors.role = 'Please select a role';
    }
    
    setValidationErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      // Register candidate
      const registerRes = await fetch('/api/candidates/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessmentId: candidate.role,
          name: candidate.name,
          email: candidate.email,
          phone: candidate.phone,
        }),
      });

      if (!registerRes.ok) {
        const error = await registerRes.json();
        alert(error.error || 'Registration failed');
        setLoading(false);
        return;
      }

      const { accessToken: token, timeRemaining: time } = await registerRes.json();
      setAccessToken(token);
      setTimeRemaining(time);

      // Initialize cheating detection
      if (typeof window !== 'undefined') {
        const { cheatingDetector } = await import('@/lib/cheating-detector');
        cheatingDetector.setAccessToken(token);
        cheatingDetector.reset();
        cheatingDetector.initialize();
      }

      // Fetch assessment
      const assessmentRes = await fetch(`/api/assessments/${candidate.role}`);
      if (!assessmentRes.ok) {
        alert('Failed to load assessment');
        setLoading(false);
        return;
      }

      const { assessment: assessmentData } = await assessmentRes.json();
      setAssessment(assessmentData);
      setStep('assessment');
    } catch (error) {
      console.error('Error starting assessment:', error);
      alert('Failed to start assessment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateResponse = (questionId: string, value: Partial<Response>) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        ...value,
      },
    }));
  };

  const saveProgress = async () => {
    if (!accessToken) return;

    try {
      await fetch('/api/responses/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessToken,
          responses,
          timeRemaining,
        }),
      });
    } catch (error) {
      console.error('Failed to save progress:', error);
    }
  };

  const handleSubmit = async () => {
    if (!accessToken || submitting) return;

    setSubmitting(true);

    // Collect AI detection metadata from browser
    const metadata: Record<string, any> = {};
    // @ts-ignore
    if ((window as any).__screenflowDetector && assessment) {
      // @ts-ignore
      const detector = (window as any).__screenflowDetector;
      
      for (const question of assessment.questions) {
        const report = detector.onAnswerSubmit(
          responses[question.id]?.answer || responses[question.id]?.code || ''
        );
        
        if (report && !report.error) {
          metadata[question.id] = {
            typingPattern: report.typingAnalysis,
            timing: report.timing,
            browserEvents: {
              tabSwitches: report.focusEvents?.filter((e: any) => e.awayDuration > 5000).length || 0,
              largePastes: report.clipboardEvents?.filter((e: any) => e.isLargePaste).length || 0,
              extensionsDetected: report.extensionDetections?.length || 0,
            },
            suspicionScore: report.suspicionScore,
            flags: report.flags,
          };
        }
      }
    }

    try {
      // Save final progress
      await saveProgress();

      // Submit for evaluation
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessToken,
          responses,
          aiDetectionMetadata: metadata, // Include browser-side detection data
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        alert(error.error || 'Submission failed');
        setSubmitting(false);
        return;
      }

      const { report } = await res.json();
      setResults(report);
      setStep('results');
    } catch (error) {
      console.error('Error submitting:', error);
      alert('Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setStep('register');
    setCandidate({ name: '', email: '', phone: '', role: '' });
    setAccessToken(null);
    setAssessment(null);
    setCurrentQuestion(0);
    setResponses({});
    setResults(null);
  };

  // Render based on step
  if (step === 'register') {
    return (
      <RegistrationStep 
        candidate={candidate} 
        setCandidate={setCandidate} 
        onStart={handleStartAssessment}
        loading={loading}
        dbConnected={dbConnected}
        validationErrors={validationErrors}
        setValidationErrors={setValidationErrors}
      />
    );
  }

  if (step === 'assessment' && assessment) {
    return (
      <AssessmentStep
        assessment={assessment}
        candidate={candidate}
        currentQuestion={currentQuestion}
        setCurrentQuestion={setCurrentQuestion}
        responses={responses}
        updateResponse={updateResponse}
        timeRemaining={timeRemaining}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    );
  }

  if (step === 'results' && results) {
    return (
      <ResultsStep 
        candidate={candidate} 
        assessment={assessment!} 
        results={results} 
        onRestart={handleRestart} 
      />
    );
  }

  return null;
}

// Registration Step Component
function RegistrationStep({ 
  candidate, 
  setCandidate, 
  onStart,
  loading,
  dbConnected,
  validationErrors,
  setValidationErrors,
}: { 
  candidate: CandidateInfo;
  setCandidate: (c: CandidateInfo) => void;
  onStart: () => void;
  loading: boolean;
  dbConnected: boolean | null;
  validationErrors: ValidationErrors;
  setValidationErrors: (e: ValidationErrors) => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <div className="w-full max-w-xl animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-brand-500 to-brand-700 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/25">
              <Zap className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">ScreenFlow Assessment</h1>
          <p className="text-slate-600">Reliance Retail - Swadesh Technical Screening</p>
          
          {/* Database Status */}
          <div className={`inline-flex items-center gap-2 mt-4 px-3 py-1 rounded-full text-sm ${
            dbConnected === null ? 'bg-slate-100 text-slate-600' :
            dbConnected ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}>
            <Database className="w-4 h-4" />
            {dbConnected === null ? 'Checking database...' :
             dbConnected ? 'Connected to database (AI evaluation enabled)' : 'Running in demo mode'}
          </div>
        </div>

        {/* Form Card */}
        <div className="card p-8">
          <h2 className="text-xl font-semibold text-slate-900 mb-6">Candidate Registration</h2>
          
          <div className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={candidate.name}
                  onChange={(e) => {
                    setCandidate({ ...candidate, name: e.target.value });
                    if (validationErrors.name) setValidationErrors({ ...validationErrors, name: undefined });
                  }}
                  placeholder="Enter your full name"
                  className={`input pl-12 ${validationErrors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                />
              </div>
              {validationErrors.name && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.name}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  value={candidate.email}
                  onChange={(e) => {
                    setCandidate({ ...candidate, email: e.target.value.toLowerCase() });
                    if (validationErrors.email) setValidationErrors({ ...validationErrors, email: undefined });
                  }}
                  placeholder="your.email@example.com"
                  className={`input pl-12 ${validationErrors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                />
              </div>
              {validationErrors.email && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.email}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="tel"
                  value={candidate.phone}
                  onChange={(e) => {
                    // Only allow digits and limit to 10
                    const value = e.target.value.replace(/[^\d]/g, '').slice(0, 10);
                    setCandidate({ ...candidate, phone: value });
                    if (validationErrors.phone) setValidationErrors({ ...validationErrors, phone: undefined });
                  }}
                  placeholder="9876543210"
                  maxLength={10}
                  className={`input pl-12 ${validationErrors.phone ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                />
              </div>
              {validationErrors.phone ? (
                <p className="mt-1 text-sm text-red-600">{validationErrors.phone}</p>
              ) : (
                <p className="mt-1 text-xs text-slate-500">Enter 10-digit mobile number without country code</p>
              )}
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Select Role <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select
                  value={candidate.role}
                  onChange={(e) => {
                    setCandidate({ ...candidate, role: e.target.value });
                    if (validationErrors.role) setValidationErrors({ ...validationErrors, role: undefined });
                  }}
                  className={`select pl-12 ${validationErrors.role ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                >
                  <option value="">Select a role...</option>
                  <optgroup label="Frontend">
                    {roleOptions.filter(r => r.track === 'Frontend').map(role => (
                      <option key={role.value} value={role.value}>{role.label}</option>
                    ))}
                  </optgroup>
                  <optgroup label="Backend">
                    {roleOptions.filter(r => r.track === 'Backend').map(role => (
                      <option key={role.value} value={role.value}>{role.label}</option>
                    ))}
                  </optgroup>
                </select>
              </div>
              {validationErrors.role && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.role}</p>
              )}
            </div>

            {/* Warning */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-amber-800">
                  <p className="font-medium mb-1">Before you begin:</p>
                  <ul className="list-disc list-inside space-y-1 text-amber-700">
                    <li>Ensure stable internet connection</li>
                    <li>Timer starts immediately after registration</li>
                    <li>Progress is auto-saved every 30 seconds</li>
                    <li>You cannot pause or restart the assessment</li>
                    <li><strong>AI-generated answers will be detected and penalized</strong></li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={onStart}
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Starting...
                </>
              ) : (
                <>
                  Start Assessment <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Assessment Step Component
function AssessmentStep({
  assessment,
  candidate,
  currentQuestion,
  setCurrentQuestion,
  responses,
  updateResponse,
  timeRemaining,
  onSubmit,
  submitting,
}: {
  assessment: Assessment;
  candidate: CandidateInfo;
  currentQuestion: number;
  setCurrentQuestion: (n: number) => void;
  responses: Record<string, Response>;
  updateResponse: (qId: string, value: Partial<Response>) => void;
  timeRemaining: number;
  onSubmit: () => void;
  submitting: boolean;
}) {
  const question = assessment.questions[currentQuestion];
  const totalQuestions = assessment.questions.length;
  const answeredCount = Object.keys(responses).length;
  const progress = (answeredCount / totalQuestions) * 100;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Zap className="w-6 h-6 text-brand-600" />
              <span className="font-semibold text-slate-900">ScreenFlow</span>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <span className="text-sm text-slate-500">{assessment.title}</span>
          </div>

          <div className="flex items-center gap-6">
            {/* Progress */}
            <div className="flex items-center gap-3">
              <div className="w-32 progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-sm text-slate-500">{answeredCount}/{totalQuestions}</span>
            </div>

            {/* Timer */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono font-semibold ${
              timeRemaining < 300 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
            }`}>
              <Clock className="w-4 h-4" />
              {formatTime(timeRemaining)}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-8">
        {/* Question Navigation */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          {assessment.questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrentQuestion(i)}
              className={`flex-shrink-0 w-10 h-10 rounded-lg font-medium transition-all ${
                i === currentQuestion
                  ? 'bg-brand-600 text-white'
                  : responses[q.id]
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {/* Question Card */}
        <div className="card p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                question.type === 'mcq' ? 'bg-blue-100' : 
                question.type === 'short_answer' ? 'bg-purple-100' : 'bg-emerald-100'
              }`}>
                {question.type === 'mcq' && <CheckCircle className="w-6 h-6 text-blue-600" />}
                {question.type === 'short_answer' && <MessageSquare className="w-6 h-6 text-purple-600" />}
                {question.type === 'coding' && <Code2 className="w-6 h-6 text-emerald-600" />}
              </div>
              <div>
                <span className={`badge ${
                  question.type === 'mcq' ? 'badge-mcq' : 
                  question.type === 'short_answer' ? 'badge-short' : 'badge-coding'
                }`}>
                  {question.type === 'mcq' ? 'Multiple Choice' : 
                   question.type === 'short_answer' ? 'Short Answer' : 'Coding'}
                </span>
                <div className="text-sm text-slate-500 mt-1">
                  Question {currentQuestion + 1} of {totalQuestions} • {question.points} points
                </div>
              </div>
            </div>
          </div>

          {/* Question Content */}
          <div className="mb-8">
            <p className="text-lg text-slate-900 leading-relaxed whitespace-pre-wrap">
              {question.content}
            </p>
          </div>

          {/* Answer Input */}
          {question.type === 'mcq' && question.options && (
            <div className="space-y-3">
              {question.options.map((option) => (
                <label
                  key={option.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    responses[question.id]?.answer === option.id
                      ? 'border-brand-500 bg-brand-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={option.id}
                    checked={responses[question.id]?.answer === option.id}
                    onChange={() => updateResponse(question.id, { answer: option.id })}
                    className="w-5 h-5 text-brand-600"
                  />
                  <span className="text-slate-700">{option.text}</span>
                </label>
              ))}
            </div>
          )}

          {question.type === 'short_answer' && (
            <textarea
              value={responses[question.id]?.answer || ''}
              onChange={(e) => updateResponse(question.id, { answer: e.target.value })}
              placeholder="Type your answer here... Be thorough and include examples where relevant."
              className="input min-h-[200px] resize-y"
            />
          )}

          {question.type === 'coding' && (
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden border border-slate-200">
                <MonacoEditor
                  height="350px"
                  language={question.language || 'javascript'}
                  theme="vs-dark"
                  value={responses[question.id]?.code || question.starterCode || ''}
                  onChange={(value) => updateResponse(question.id, { answer: value || '', code: value || '' })}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    fontFamily: 'JetBrains Mono, monospace',
                    padding: { top: 16 },
                    scrollBeyondLastLine: false,
                  }}
                />
              </div>
              <p className="text-sm text-slate-500">
                Write your implementation in the editor above. Include comments explaining your approach.
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <button
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            className="btn-secondary flex items-center gap-2 disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" /> Previous
          </button>

          {currentQuestion < totalQuestions - 1 ? (
            <button
              onClick={() => setCurrentQuestion(currentQuestion + 1)}
              className="btn-primary flex items-center gap-2"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => {
                if (confirm(`You have answered ${answeredCount} of ${totalQuestions} questions. Submit your assessment?`)) {
                  onSubmit();
                }
              }}
              disabled={submitting}
              className="btn-success flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Evaluating...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Submit Assessment
                </>
              )}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

// Results Step Component
function ResultsStep({
  candidate,
  assessment,
  results,
  onRestart,
}: {
  candidate: CandidateInfo;
  assessment: Assessment;
  results: EvaluationResult;
  onRestart: () => void;
}) {
  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+': case 'A': return 'text-emerald-600';
      case 'B+': case 'B': return 'text-blue-600';
      case 'C+': case 'C': return 'text-amber-600';
      default: return 'text-red-600';
    }
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'score-excellent';
    if (percentage >= 60) return 'score-good';
    if (percentage >= 40) return 'score-average';
    return 'score-poor';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 py-12 px-6">
      <div className="max-w-4xl mx-auto animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${
            results.passed ? 'bg-emerald-100' : 'bg-red-100'
          }`}>
            {results.passed 
              ? <Trophy className="w-10 h-10 text-emerald-600" />
              : <XCircle className="w-10 h-10 text-red-600" />
            }
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Assessment Complete!
          </h1>
          <p className="text-slate-600">
            Thank you, {candidate.name}. Here are your results.
          </p>
          
          {/* Cheating Warning */}
          {results.cheating && results.cheating.isCheater && (
            <div className="mt-4 p-4 bg-red-50 border-2 border-red-300 rounded-lg">
              <div className="flex items-center gap-2 text-red-800 font-semibold mb-2">
                <AlertTriangle className="w-5 h-5" />
                <span>CHEATING DETECTED</span>
              </div>
              <p className="text-sm text-red-700 mb-2">
                Multiple cheating indicators were detected during your assessment:
              </p>
              <ul className="text-sm text-red-700 list-disc list-inside space-y-1">
                {results.cheating.cheatingFlags.map((flag, i) => (
                  <li key={i} className="capitalize">{flag.replace('_', ' ')}</li>
                ))}
              </ul>
              <p className="text-xs text-red-600 mt-2">
                Cheating Score: {results.cheating.cheatingScore.toFixed(1)}/100
              </p>
            </div>
          )}

          {results.evaluationMode && (
            <p className="text-sm text-slate-500 mt-2">
              Evaluated using: {results.evaluationMode === 'ai' ? 'AI-powered grading' : 'Keyword-based grading'}
            </p>
          )}
        </div>

        {/* Score Card */}
        <div className="card p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 mb-1">{assessment.title}</h2>
              <p className="text-slate-500">{candidate.email}</p>
            </div>
            <div className="text-center">
              <div className={`text-6xl font-bold ${getScoreColor(results.percentage)}`}>
                {results.percentage.toFixed(0)}%
              </div>
              <div className={`inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-full ${
                results.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
              }`}>
                {results.passed ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {results.passed ? 'PASSED' : 'NOT PASSED'}
              </div>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-900">
                {results.mcqScore.earned}/{results.mcqScore.total}
              </div>
              <div className="text-sm text-slate-500">MCQ</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-900">
                {results.shortAnswerScore.earned.toFixed(0)}/{results.shortAnswerScore.total}
              </div>
              <div className="text-sm text-slate-500">Short Answer</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-900">
                {results.codingScore.earned.toFixed(0)}/{results.codingScore.total}
              </div>
              <div className="text-sm text-slate-500">Coding</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${getGradeColor(results.grade)}`}>
                {results.grade}
              </div>
              <div className="text-sm text-slate-500">Grade</div>
            </div>
          </div>
        </div>

        {/* Question Details */}
        <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-brand-600" />
          Detailed Breakdown
        </h3>

        <div className="space-y-4 mb-8">
          {results.questionScores.map((q, i) => (
            <div key={q.questionId} className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className={`badge ${
                    q.type === 'mcq' ? 'badge-mcq' : 
                    q.type === 'short_answer' ? 'badge-short' : 'badge-coding'
                  }`}>
                    Q{i + 1} • {q.type.replace('_', ' ')}
                  </span>
                </div>
                <div className={`text-lg font-bold ${
                  q.score >= q.maxScore * 0.7 ? 'text-emerald-600' : 
                  q.score >= q.maxScore * 0.4 ? 'text-amber-600' : 'text-red-600'
                }`}>
                  {q.score}/{q.maxScore}
                </div>
              </div>

              <p className="text-slate-700 mb-4 line-clamp-2">{q.content}</p>

              {/* Answer */}
              <div className="bg-slate-50 rounded-xl p-4 mb-4">
                <div className="text-xs font-medium text-slate-500 mb-2">Your Answer</div>
                {q.type === 'coding' ? (
                  <pre className="text-sm font-mono text-slate-700 whitespace-pre-wrap overflow-x-auto max-h-32">
                    {q.answer || 'No answer provided'}
                  </pre>
                ) : (
                  <p className="text-sm text-slate-700">{q.answer || 'No answer provided'}</p>
                )}
              </div>

              {/* AI Detection Warning */}
              {q.aiDetection && q.aiDetection.isLikelyAI && (
                <div className="mb-4 p-3 bg-red-100 border-2 border-red-400 rounded-lg">
                  <div className="flex items-center gap-2 text-red-800 font-semibold mb-1">
                    <AlertTriangle className="w-4 h-4" />
                    <span>🚨 AI-GENERATED CONTENT DETECTED</span>
                  </div>
                  <p className="text-xs text-red-700">
                    Confidence: {Math.round(q.aiDetection.confidence * 100)}% | 
                    Penalty Applied: {Math.round(q.aiDetection.penalty * 100)}%
                  </p>
                </div>
              )}

              {/* Feedback */}
              <div className={`rounded-xl p-4 ${
                q.score >= q.maxScore * 0.7 ? 'bg-emerald-50 border border-emerald-200' : 
                q.score >= q.maxScore * 0.4 ? 'bg-amber-50 border border-amber-200' : 'bg-red-50 border border-red-200'
              }`}>
                <div className="text-xs font-medium mb-2 flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  Feedback
                </div>
                <p className="text-sm">{q.feedback}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex justify-center">
          <button onClick={onRestart} className="btn-secondary flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> Take Another Assessment
          </button>
        </div>
      </div>
    </div>
  );
}
