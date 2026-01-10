'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, Download, CheckCircle, XCircle, 
  Loader2, User, Mail, Phone, Clock, Zap,
  Code2, MessageSquare, Award, Target, AlertTriangle,
  Save, CheckSquare, XSquare
} from 'lucide-react';

interface QuestionScore {
  questionId: string;
  type: string;
  content: string;
  score: number;
  maxScore: number;
  feedback: string;
  answer: string;
  isCorrect?: boolean;
  aiDetection?: {
    isLikelyAI: boolean;
    confidence: number;
    penalty: number;
  };
  responseId?: string;
  manualFeedback?: {
    isAIGenerated: boolean;
    isHumanGenerated: boolean;
    isFalsePositive: boolean;
    confidence?: number;
    notes?: string;
  };
}

interface Report {
  id: string;
  percentage: number;
  passed: boolean;
  grade: string;
  mcqScore: number;
  mcqTotal: number;
  shortAnswerScore: number;
  shortAnswerTotal: number;
  codingScore: number;
  codingTotal: number;
  overallScore: number;
  questionScores: QuestionScore[];
  aiFeedback: { evaluationMode?: string } | null;
  generatedAt: string;
  candidate: {
    id: string;
    name: string;
    email: string;
    phone: string;
    startedAt: string;
    submittedAt: string;
    isCheater: boolean;
    cheatingScore: number;
    cheatingFlags: string[];
    cheatingLogs: Array<{
      id: string;
      type: string;
      severity: string;
      description: string;
      detectedAt: string;
      questionId?: string;
    }>;
    assessment: {
      id: string;
      title: string;
      role: string;
      track: string;
      seniority: string;
    };
  };
}

export default function ReportDetailPage() {
  const params = useParams();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedbackStates, setFeedbackStates] = useState<Record<string, {
    isAIGenerated: boolean;
    isHumanGenerated: boolean;
    isFalsePositive: boolean;
    confidence: number;
    notes: string;
  }>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchReport();
  }, [params.id]);

  const fetchReport = async () => {
    try {
      const res = await fetch(`/api/admin/reports/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        
        // Initialize feedback states from existing manual feedback
        const feedbacks: Record<string, any> = {};
        if (data.report?.questionScores) {
          data.report.questionScores.forEach((q: QuestionScore) => {
            const key = q.responseId || q.questionId;
            if (q.manualFeedback) {
              feedbacks[key] = {
                isAIGenerated: q.manualFeedback.isAIGenerated || false,
                isHumanGenerated: q.manualFeedback.isHumanGenerated || false,
                isFalsePositive: q.manualFeedback.isFalsePositive || false,
                confidence: q.manualFeedback.confidence || 0,
                notes: q.manualFeedback.notes || '',
              };
            } else {
              feedbacks[key] = {
                isAIGenerated: false,
                isHumanGenerated: false,
                isFalsePositive: false,
                confidence: 0,
                notes: '',
              };
            }
          });
        }
        setFeedbackStates(feedbacks);
      }
    } catch (error) {
      console.error('Failed to fetch report:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveFeedback = async (responseIdOrQuestionId: string, questionId: string) => {
    if (!responseIdOrQuestionId) return;
    
    setSaving(prev => ({ ...prev, [questionId]: true }));
    
    try {
      const feedback = feedbackStates[questionId] || {
        isAIGenerated: false,
        isHumanGenerated: false,
        isFalsePositive: false,
        confidence: 0,
        notes: '',
      };

      const res = await fetch('/api/admin/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          responseId: responseIdOrQuestionId,
          questionId,
          ...feedback,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Update report with new feedback
        if (report) {
          const updatedQuestionScores = report.questionScores.map(q => {
            if (q.questionId === questionId) {
              return {
                ...q,
                manualFeedback: {
                  isAIGenerated: feedback.isAIGenerated,
                  isHumanGenerated: feedback.isHumanGenerated,
                  isFalsePositive: feedback.isFalsePositive,
                  confidence: feedback.confidence,
                  notes: feedback.notes,
                },
              };
            }
            return q;
          });
          setReport({ ...report, questionScores: updatedQuestionScores });
        }
        alert('Feedback saved successfully! This will be used for model improvement.');
      } else {
        alert('Failed to save feedback');
      }
    } catch (error) {
      console.error('Failed to save feedback:', error);
      alert('Failed to save feedback');
    } finally {
      setSaving(prev => ({ ...prev, [questionId]: false }));
    }
  };

  const updateFeedback = (questionId: string, field: string, value: any) => {
    setFeedbackStates(prev => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {
          isAIGenerated: false,
          isHumanGenerated: false,
          isFalsePositive: false,
          confidence: 0,
          notes: '',
        }),
        [field]: value,
      },
    }));
  };

  const exportReport = async () => {
    if (!report) return;
    try {
      const res = await fetch(`/api/admin/reports/${report.id}`, { method: 'POST' });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `report-${report.candidate.name.replace(/\s+/g, '-')}.json`;
        a.click();
      }
    } catch (error) {
      console.error('Failed to export report:', error);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDuration = (start: string, end: string) => {
    const diff = new Date(end).getTime() - new Date(start).getTime();
    const mins = Math.floor(diff / 60000);
    return `${mins} minutes`;
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+': case 'A': return 'bg-emerald-100 text-emerald-700';
      case 'B+': case 'B': return 'bg-blue-100 text-blue-700';
      case 'C+': case 'C': return 'bg-amber-100 text-amber-700';
      default: return 'bg-red-100 text-red-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500">Report not found</p>
          <Link href="/admin" className="text-brand-600 hover:underline mt-2 inline-block">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-slate-900">Assessment Report</h1>
                <p className="text-sm text-slate-500">{report.candidate.name}</p>
              </div>
            </div>
          </div>
          <button 
            onClick={exportReport}
            className="btn-secondary flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Export JSON
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Candidate Info & Score */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Candidate Card */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
              Candidate Information
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-slate-400" />
                <span className="text-slate-900">{report.candidate.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-slate-400" />
                <span className="text-slate-700">{report.candidate.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-slate-400" />
                <span className="text-slate-700">{report.candidate.phone}</span>
              </div>
            </div>
          </div>

          {/* Assessment Card */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
              Assessment Details
            </h3>
            <div className="space-y-3">
              <div>
                <div className="text-sm text-slate-500">Role</div>
                <div className="font-medium text-slate-900">{report.candidate.assessment.title}</div>
              </div>
              <div>
                <div className="text-sm text-slate-500">Track / Level</div>
                <div className="font-medium text-slate-900">
                  {report.candidate.assessment.track} / {report.candidate.assessment.seniority}
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <Clock className="w-4 h-4" />
                Duration: {getDuration(report.candidate.startedAt, report.candidate.submittedAt)}
              </div>
            </div>
          </div>

          {/* Score Card */}
          <div className="card p-6 text-center">
            <div className={`text-5xl font-bold mb-2 ${
              report.percentage >= 80 ? 'text-emerald-600' :
              report.percentage >= 60 ? 'text-blue-600' :
              report.percentage >= 40 ? 'text-amber-600' : 'text-red-600'
            }`}>
              {report.percentage.toFixed(0)}%
            </div>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 ${
              report.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
            }`}>
              {report.passed ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {report.passed ? 'PASSED' : 'NOT PASSED'}
            </div>
            <div className={`inline-block px-4 py-2 rounded-full text-lg font-bold ${getGradeColor(report.grade)}`}>
              Grade: {report.grade}
            </div>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="card p-6 mb-8">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Score Breakdown</h3>
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <div className="text-3xl font-bold text-blue-600">
                {report.mcqScore}/{report.mcqTotal}
              </div>
              <div className="text-sm text-blue-700 mt-1">Multiple Choice</div>
              <div className="text-xs text-blue-500 mt-1">
                {((report.mcqScore / report.mcqTotal) * 100).toFixed(0)}%
              </div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <div className="text-3xl font-bold text-purple-600">
                {report.shortAnswerScore.toFixed(0)}/{report.shortAnswerTotal}
              </div>
              <div className="text-sm text-purple-700 mt-1">Short Answer</div>
              <div className="text-xs text-purple-500 mt-1">
                {((report.shortAnswerScore / report.shortAnswerTotal) * 100).toFixed(0)}%
              </div>
            </div>
            <div className="text-center p-4 bg-emerald-50 rounded-xl">
              <div className="text-3xl font-bold text-emerald-600">
                {report.codingScore.toFixed(0)}/{report.codingTotal}
              </div>
              <div className="text-sm text-emerald-700 mt-1">Coding</div>
              <div className="text-xs text-emerald-500 mt-1">
                {((report.codingScore / report.codingTotal) * 100).toFixed(0)}%
              </div>
            </div>
          </div>
          {report.aiFeedback?.evaluationMode && (
            <p className="text-sm text-slate-500 text-center mt-4">
              Evaluated using: {report.aiFeedback.evaluationMode === 'ai' ? 'AI-powered grading (Ollama)' : 'Keyword-based grading'}
            </p>
          )}
        </div>

        {/* Cheating Detection Summary */}
        {report.candidate.isCheater && (
          <div className="card p-6 mb-8 bg-red-50 border-2 border-red-300">
            <div className="flex items-center gap-2 text-red-800 font-semibold mb-4">
              <AlertTriangle className="w-5 h-5" />
              <span>🚨 CHEATING DETECTED</span>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-sm text-red-700 font-medium">Cheating Score</div>
                <div className="text-2xl font-bold text-red-800">{report.candidate.cheatingScore.toFixed(1)}/100</div>
              </div>
              <div>
                <div className="text-sm text-red-700 font-medium">Flags Detected</div>
                <div className="flex flex-wrap gap-2 mt-1">
                  {report.candidate.cheatingFlags.map((flag, i) => (
                    <span key={i} className="px-2 py-1 bg-red-200 text-red-800 text-xs rounded capitalize">
                      {flag.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            {report.candidate.cheatingLogs.length > 0 && (
              <div>
                <div className="text-sm text-red-700 font-medium mb-2">Cheating Incidents ({report.candidate.cheatingLogs.length})</div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {report.candidate.cheatingLogs.map((log) => (
                    <div key={log.id} className="text-xs text-red-700 bg-red-100 p-2 rounded">
                      <span className="font-medium capitalize">{log.type.replace('_', ' ')}</span>
                      {' • '}
                      <span className="capitalize">{log.severity}</span>
                      {' • '}
                      <span>{log.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Question Details */}
        <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-brand-600" />
          Question-by-Question Analysis
        </h3>

        <div className="space-y-4">
          {report.questionScores.map((q, i) => (
            <div key={q.questionId} className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    q.type === 'mcq' ? 'bg-blue-100' : 
                    q.type === 'short_answer' ? 'bg-purple-100' : 'bg-emerald-100'
                  }`}>
                    {q.type === 'mcq' && <CheckCircle className="w-5 h-5 text-blue-600" />}
                    {q.type === 'short_answer' && <MessageSquare className="w-5 h-5 text-purple-600" />}
                    {q.type === 'coding' && <Code2 className="w-5 h-5 text-emerald-600" />}
                  </div>
                  <div>
                    <span className={`badge ${
                      q.type === 'mcq' ? 'badge-mcq' : 
                      q.type === 'short_answer' ? 'badge-short' : 'badge-coding'
                    }`}>
                      Q{i + 1} • {q.type.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <div className={`text-xl font-bold ${
                  q.score >= q.maxScore * 0.7 ? 'text-emerald-600' : 
                  q.score >= q.maxScore * 0.4 ? 'text-amber-600' : 'text-red-600'
                }`}>
                  {q.score}/{q.maxScore}
                </div>
              </div>

              <p className="text-slate-700 mb-4">{q.content}</p>

              {/* Answer */}
              <div className="bg-slate-50 rounded-xl p-4 mb-4">
                <div className="text-xs font-medium text-slate-500 mb-2">Candidate's Answer</div>
                {q.type === 'coding' ? (
                  <pre className="text-sm font-mono text-slate-700 whitespace-pre-wrap overflow-x-auto max-h-48 overflow-y-auto">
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
                    AI Confidence: {Math.round(q.aiDetection.confidence * 100)}% | 
                    Penalty Applied: {Math.round(q.aiDetection.penalty * 100)}%
                  </p>
                </div>
              )}

              {/* Feedback */}
              <div className={`rounded-xl p-4 mb-4 ${
                q.score >= q.maxScore * 0.7 ? 'bg-emerald-50 border border-emerald-200' : 
                q.score >= q.maxScore * 0.4 ? 'bg-amber-50 border border-amber-200' : 'bg-red-50 border border-red-200'
              }`}>
                <div className="text-xs font-medium mb-2 flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  Evaluation Feedback
                </div>
                <p className="text-sm">{q.feedback}</p>
              </div>

              {/* Manual Feedback Section for Reinforcement Learning - ALWAYS VISIBLE */}
              <div className="mt-4 p-4 bg-blue-50 border-2 border-blue-300 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <CheckSquare className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-semibold text-slate-900">Manual Evaluator Feedback</span>
                  <span className="text-xs text-slate-500">(For Model Improvement)</span>
                </div>
                
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className="flex items-center gap-2 cursor-pointer p-2 bg-white rounded border border-slate-200 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={feedbackStates[q.questionId]?.isAIGenerated || false}
                        onChange={(e) => updateFeedback(q.questionId, 'isAIGenerated', e.target.checked)}
                        className="w-4 h-4 text-red-600 rounded"
                      />
                      <span className="text-sm text-slate-700">
                        🚨 AI-Generated: Confirm this answer was written by AI
                      </span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer p-2 bg-white rounded border border-slate-200 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={feedbackStates[q.questionId]?.isHumanGenerated || false}
                        onChange={(e) => {
                          updateFeedback(q.questionId, 'isHumanGenerated', e.target.checked);
                          if (e.target.checked) {
                            updateFeedback(q.questionId, 'isAIGenerated', false);
                          }
                        }}
                        className="w-4 h-4 text-green-600 rounded"
                      />
                      <span className="text-sm text-slate-700">
                        ✓ Human-Generated: This answer was written by human
                      </span>
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer p-2 bg-white rounded border border-slate-200 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={feedbackStates[q.questionId]?.isFalsePositive || false}
                        onChange={(e) => updateFeedback(q.questionId, 'isFalsePositive', e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded"
                      />
                      <span className="text-sm text-slate-700">
                        ✗ False Positive: AI detection was incorrect
                      </span>
                    </label>
                  </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Evaluator Confidence (0-100)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={feedbackStates[q.questionId]?.confidence || 0}
                        onChange={(e) => updateFeedback(q.questionId, 'confidence', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        placeholder="Your confidence level"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Additional Notes
                      </label>
                      <textarea
                        value={feedbackStates[q.questionId]?.notes || ''}
                        onChange={(e) => updateFeedback(q.questionId, 'notes', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        rows={2}
                        placeholder="Any additional observations..."
                      />
                    </div>

                    <button
                      onClick={() => saveFeedback(q.responseId || q.questionId, q.questionId)}
                      disabled={saving[q.questionId]}
                      className="w-full btn-primary flex items-center justify-center gap-2 text-sm"
                    >
                      {saving[q.questionId] ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          Save Feedback for Model Training
                        </>
                      )}
                    </button>

                    {q.manualFeedback && (
                      <div className="text-xs text-slate-500 bg-slate-100 p-2 rounded">
                        ✓ Feedback saved: {q.manualFeedback.isAIGenerated ? 'AI-generated confirmed' : q.manualFeedback.isHumanGenerated ? 'Human-generated confirmed' : 'Not marked'} | 
                        {q.manualFeedback.isFalsePositive ? ' False positive marked' : ''}
                      </div>
                    )}
                  </div>
                </div>
            </div>
          ))}
        </div>

        {/* Timestamps */}
        <div className="mt-8 pt-8 border-t border-slate-200 text-sm text-slate-500">
          <div className="flex items-center justify-between">
            <div>
              Started: {formatDate(report.candidate.startedAt)}
            </div>
            <div>
              Submitted: {formatDate(report.candidate.submittedAt)}
            </div>
            <div>
              Report Generated: {formatDate(report.generatedAt)}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

