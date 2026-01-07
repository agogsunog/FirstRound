'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { 
  Zap, Clock, ArrowRight, ArrowLeft, Send, 
  CheckCircle, Code2, MessageSquare, AlertTriangle,
  Play, Loader2
} from 'lucide-react';

// Dynamic import for Monaco Editor (client-side only)
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { 
  ssr: false,
  loading: () => (
    <div className="h-[400px] bg-gray-900 rounded-xl flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-gray-500 animate-spin" />
    </div>
  )
});

interface Question {
  id: string;
  type: 'mcq' | 'short_answer' | 'coding';
  content: string;
  options?: Array<{ id: string; text: string }>;
  starter_code?: string;
  language?: string;
  points: number;
  order_index: number;
}

interface Assessment {
  id: string;
  title: string;
  track: string;
  seniority: string;
  time_limit_minutes: number;
  questions: Question[];
}

interface Response {
  questionId: string;
  answer: string;
  code?: string;
  language?: string;
}

export default function AssessmentPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const assessmentId = params.assessmentId as string;
  const existingToken = searchParams.get('token');

  const [step, setStep] = useState<'register' | 'assessment' | 'submitted'>('register');
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [candidateToken, setCandidateToken] = useState<string | null>(existingToken);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response>>({});
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [runningCode, setRunningCode] = useState(false);
  const [codeOutput, setCodeOutput] = useState<string | null>(null);

  // Registration form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [regError, setRegError] = useState('');

  useEffect(() => {
    fetchAssessment();
  }, [assessmentId]);

  useEffect(() => {
    if (existingToken) {
      checkExistingSession();
    }
  }, [existingToken]);

  // Timer countdown
  useEffect(() => {
    if (step !== 'assessment' || timeRemaining === null) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev === null || prev <= 0) {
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
    if (step !== 'assessment' || !candidateToken) return;

    const saveInterval = setInterval(() => {
      saveProgress();
    }, 30000);

    return () => clearInterval(saveInterval);
  }, [step, candidateToken, responses]);

  const fetchAssessment = async () => {
    try {
      const res = await fetch(`/api/assess/${assessmentId}`);
      const data = await res.json();
      if (data.assessment) {
        setAssessment(data.assessment);
      }
    } catch (error) {
      console.error('Failed to fetch assessment:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkExistingSession = async () => {
    try {
      const res = await fetch(`/api/assess/session/${existingToken}`);
      const data = await res.json();
      if (data.valid) {
        setCandidateToken(existingToken);
        setResponses(data.responses || {});
        setTimeRemaining(data.timeRemaining);
        if (data.status === 'in_progress') {
          setStep('assessment');
        } else if (data.status === 'submitted') {
          setStep('submitted');
        }
      }
    } catch (error) {
      console.error('Failed to check session:', error);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    try {
      const res = await fetch(`/api/assess/${assessmentId}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });

      const data = await res.json();

      if (data.token) {
        setCandidateToken(data.token);
        setTimeRemaining(data.timeRemaining);
        setStep('assessment');
        // Update URL with token
        router.replace(`/assess/${assessmentId}?token=${data.token}`);
      } else {
        setRegError(data.error || 'Registration failed');
      }
    } catch (error) {
      setRegError('Failed to register');
    }
  };

  const saveProgress = async () => {
    if (!candidateToken) return;

    try {
      await fetch(`/api/assess/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: candidateToken,
          responses,
          timeRemaining,
        }),
      });
    } catch (error) {
      console.error('Failed to save progress:', error);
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

  const runCode = async () => {
    const question = assessment?.questions[currentQuestionIndex];
    if (!question || question.type !== 'coding') return;

    const response = responses[question.id];
    if (!response?.code) return;

    setRunningCode(true);
    setCodeOutput(null);

    try {
      const res = await fetch(`/api/assess/run-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: candidateToken,
          questionId: question.id,
          code: response.code,
          language: response.language || question.language || 'javascript',
        }),
      });

      const data = await res.json();
      setCodeOutput(data.output || data.error || 'No output');
    } catch (error) {
      setCodeOutput('Failed to run code');
    } finally {
      setRunningCode(false);
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);

    try {
      await fetch(`/api/assess/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: candidateToken,
          responses,
        }),
      });

      setStep('submitted');
    } catch (error) {
      console.error('Failed to submit:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-sf-accent/30 border-t-sf-accent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sf-text-muted">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-sf-primary mb-2">Assessment Not Found</h2>
          <p className="text-sf-text-muted mb-4">This assessment may have been archived or the link is invalid.</p>
          <Link href="/assess" className="btn-primary">
            Enter Another Code
          </Link>
        </div>
      </div>
    );
  }

  // Registration Step
  if (step === 'register') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-sf-accent rounded-xl flex items-center justify-center">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <span className="text-3xl font-bold text-sf-primary tracking-tight">ScreenFlow</span>
            </div>
          </div>

          <div className="card p-8">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-semibold text-sf-primary mb-2">
                {assessment.title}
              </h1>
              <div className="flex items-center justify-center gap-4 text-sm text-sf-text-muted">
                <span className="capitalize">{assessment.track}</span>
                <span>•</span>
                <span className="capitalize">{assessment.seniority} Level</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {assessment.time_limit_minutes} minutes
                </span>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div className="text-sm text-amber-800">
                  <p className="font-medium mb-1">Before you begin:</p>
                  <ul className="list-disc list-inside space-y-1 text-amber-700">
                    <li>Ensure you have a stable internet connection</li>
                    <li>The timer starts immediately after registration</li>
                    <li>Your progress is auto-saved every 30 seconds</li>
                    <li>You cannot pause or restart the assessment</li>
                  </ul>
                </div>
              </div>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-sf-primary mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-sf-primary mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="input"
                  required
                />
              </div>

              {regError && (
                <p className="text-sm text-red-600">{regError}</p>
              )}

              <button
                type="submit"
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                Start Assessment <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Submitted Step
  if (step === 'submitted') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold text-sf-primary mb-4">
            Assessment Submitted!
          </h1>
          <p className="text-sf-text-muted mb-8">
            Thank you for completing the assessment. Your responses have been recorded 
            and will be evaluated shortly. You'll receive an email with the results.
          </p>
          <Link href="/" className="btn-secondary">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  // Assessment Step
  const currentQuestion = assessment.questions[currentQuestionIndex];
  const totalQuestions = assessment.questions.length;
  const answeredCount = Object.keys(responses).length;
  const progress = (answeredCount / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-sf-border sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Zap className="w-6 h-6 text-sf-accent" />
              <span className="font-semibold text-sf-primary">ScreenFlow</span>
            </div>
            <div className="h-6 w-px bg-sf-border" />
            <span className="text-sm text-sf-text-muted">{assessment.title}</span>
          </div>

          <div className="flex items-center gap-6">
            {/* Progress */}
            <div className="flex items-center gap-3">
              <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-sf-accent rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-sm text-sf-text-muted">
                {answeredCount}/{totalQuestions}
              </span>
            </div>

            {/* Timer */}
            {timeRemaining !== null && (
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono font-semibold ${
                timeRemaining < 300 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-sf-primary'
              }`}>
                <Clock className="w-4 h-4" />
                {formatTime(timeRemaining)}
              </div>
            )}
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
              onClick={() => setCurrentQuestionIndex(i)}
              className={`flex-shrink-0 w-10 h-10 rounded-lg font-medium transition-all ${
                i === currentQuestionIndex
                  ? 'bg-sf-accent text-white'
                  : responses[q.id]
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-gray-100 text-sf-text-muted hover:bg-gray-200'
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
                currentQuestion.type === 'mcq' ? 'bg-blue-100' : 
                currentQuestion.type === 'short_answer' ? 'bg-purple-100' : 'bg-emerald-100'
              }`}>
                {currentQuestion.type === 'mcq' && <CheckCircle className="w-6 h-6 text-blue-600" />}
                {currentQuestion.type === 'short_answer' && <MessageSquare className="w-6 h-6 text-purple-600" />}
                {currentQuestion.type === 'coding' && <Code2 className="w-6 h-6 text-emerald-600" />}
              </div>
              <div>
                <span className="text-sm text-sf-text-muted">
                  Question {currentQuestionIndex + 1} of {totalQuestions}
                </span>
                <div className="text-xs text-sf-text-muted mt-1">
                  {currentQuestion.points} points • {currentQuestion.type.replace('_', ' ')}
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <p className="text-lg text-sf-primary leading-relaxed whitespace-pre-wrap">
              {currentQuestion.content}
            </p>
          </div>

          {/* MCQ Options */}
          {currentQuestion.type === 'mcq' && currentQuestion.options && (
            <div className="space-y-3">
              {currentQuestion.options.map((option) => (
                <label
                  key={option.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    responses[currentQuestion.id]?.answer === option.id
                      ? 'border-sf-accent bg-blue-50'
                      : 'border-sf-border hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={option.id}
                    checked={responses[currentQuestion.id]?.answer === option.id}
                    onChange={() => updateResponse(currentQuestion.id, { answer: option.id })}
                    className="w-5 h-5 text-sf-accent"
                  />
                  <span className="text-sf-primary">{option.text}</span>
                </label>
              ))}
            </div>
          )}

          {/* Short Answer */}
          {currentQuestion.type === 'short_answer' && (
            <textarea
              value={responses[currentQuestion.id]?.answer || ''}
              onChange={(e) => updateResponse(currentQuestion.id, { answer: e.target.value })}
              placeholder="Type your answer here..."
              className="textarea h-48"
            />
          )}

          {/* Coding */}
          {currentQuestion.type === 'coding' && (
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden border border-sf-border">
                <MonacoEditor
                  height="400px"
                  language={currentQuestion.language || 'javascript'}
                  theme="vs-dark"
                  value={responses[currentQuestion.id]?.code || currentQuestion.starter_code || ''}
                  onChange={(value) => updateResponse(currentQuestion.id, { 
                    code: value || '', 
                    language: currentQuestion.language 
                  })}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    fontFamily: 'JetBrains Mono, Fira Code, monospace',
                    padding: { top: 16 },
                    scrollBeyondLastLine: false,
                  }}
                />
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={runCode}
                  disabled={runningCode}
                  className="btn-secondary flex items-center gap-2"
                >
                  {runningCode ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Running...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      Run Code
                    </>
                  )}
                </button>
                <span className="text-sm text-sf-text-muted">
                  Test your code before submitting
                </span>
              </div>

              {codeOutput && (
                <div className="bg-gray-900 rounded-xl p-4">
                  <div className="text-xs text-gray-400 mb-2">Output:</div>
                  <pre className="text-sm text-emerald-400 font-mono whitespace-pre-wrap">
                    {codeOutput}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <button
            onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
            disabled={currentQuestionIndex === 0}
            className="btn-secondary flex items-center gap-2 disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>

          {currentQuestionIndex < totalQuestions - 1 ? (
            <button
              onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
              className="btn-primary flex items-center gap-2"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => {
                if (confirm('Are you sure you want to submit? You cannot change your answers after submission.')) {
                  handleSubmit();
                }
              }}
              disabled={submitting}
              className="btn-success flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Assessment
                </>
              )}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

