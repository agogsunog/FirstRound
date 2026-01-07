'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { 
  ArrowLeft, Download, CheckCircle, XCircle, 
  Code2, FileText, MessageSquare, Zap, Clock,
  Trophy, Target, AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';

interface Report {
  id: string;
  candidate: {
    id: string;
    name: string;
    email: string;
    started_at: string;
    submitted_at: string;
  };
  assessment: {
    id: string;
    title: string;
    track: string;
    seniority: string;
    pass_threshold: number;
  };
  mcq_score: number;
  mcq_total: number;
  short_answer_score: number;
  short_answer_total: number;
  coding_score: number;
  coding_total: number;
  lint_score: number;
  overall_score: number;
  passed: boolean;
  question_scores: Array<{
    questionId: string;
    type: string;
    content: string;
    score: number;
    maxScore: number;
    feedback: string;
    answer: string;
    testResults?: Array<{
      description: string;
      passed: boolean;
      expected?: string;
      actual?: string;
    }>;
  }>;
  generated_at: string;
}

export default function ReportPage() {
  const params = useParams();
  const candidateId = params.candidateId as string;
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [candidateId]);

  const fetchReport = async () => {
    try {
      const res = await fetch(`/api/admin/reports/${candidateId}`);
      const data = await res.json();
      setReport(data.report);
    } catch (error) {
      console.error('Failed to fetch report:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async (format: 'json' | 'html') => {
    const res = await fetch(`/api/admin/reports/${candidateId}/export?format=${format}`);
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${candidateId}.${format}`;
    a.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-sf-accent/30 border-t-sf-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-sf-primary mb-2">Report Not Found</h2>
          <p className="text-sf-text-muted mb-4">This report may still be generating.</p>
          <Link href="/admin" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const duration = report.candidate.submitted_at && report.candidate.started_at
    ? Math.round((new Date(report.candidate.submitted_at).getTime() - new Date(report.candidate.started_at).getTime()) / 60000)
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-sf-border sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2 text-sf-text-muted hover:text-sf-primary transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </Link>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => downloadReport('json')}
              className="btn-secondary text-sm py-2 px-4 flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> JSON
            </button>
            <button 
              onClick={() => downloadReport('html')}
              className="btn-primary text-sm py-2 px-4 flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> HTML Report
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Candidate Info & Score */}
        <div className="card p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  report.passed ? 'bg-emerald-100' : 'bg-red-100'
                }`}>
                  {report.passed 
                    ? <Trophy className="w-6 h-6 text-emerald-600" />
                    : <XCircle className="w-6 h-6 text-red-600" />
                  }
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-sf-primary">{report.candidate.name}</h1>
                  <p className="text-sf-text-muted">{report.candidate.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-4 text-sm text-sf-text-muted">
                <span className="flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  {report.assessment.title}
                </span>
                {duration && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {duration} minutes
                  </span>
                )}
              </div>
            </div>

            <div className="text-center md:text-right">
              <div className={`text-5xl font-bold ${
                report.passed ? 'text-emerald-600' : 'text-red-600'
              }`}>
                {report.overall_score.toFixed(1)}%
              </div>
              <div className={`inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-full ${
                report.passed 
                  ? 'bg-emerald-100 text-emerald-700' 
                  : 'bg-red-100 text-red-700'
              }`}>
                {report.passed ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {report.passed ? 'PASSED' : 'FAILED'}
              </div>
              <p className="text-xs text-sf-text-muted mt-2">
                Threshold: {report.assessment.pass_threshold}%
              </p>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-sf-border">
            <div className="text-center">
              <div className="text-2xl font-bold text-sf-primary">
                {report.mcq_score}/{report.mcq_total}
              </div>
              <div className="text-sm text-sf-text-muted">MCQ Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-sf-primary">
                {report.short_answer_score.toFixed(1)}/{report.short_answer_total}
              </div>
              <div className="text-sm text-sf-text-muted">Short Answer</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-sf-primary">
                {report.coding_score.toFixed(1)}/{report.coding_total}
              </div>
              <div className="text-sm text-sf-text-muted">Coding</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-sf-primary">
                {report.lint_score?.toFixed(0) || 'N/A'}%
              </div>
              <div className="text-sm text-sf-text-muted">Code Quality</div>
            </div>
          </div>
        </div>

        {/* Question Details */}
        <h2 className="text-xl font-semibold text-sf-primary mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-sf-accent" />
          Detailed Breakdown
        </h2>

        <div className="space-y-4">
          {report.question_scores.map((q, i) => (
            <div 
              key={q.questionId} 
              className={`card p-6 ${
                q.type === 'mcq' ? 'question-mcq' : 
                q.type === 'short_answer' ? 'question-short' : 'question-coding'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    q.type === 'mcq' ? 'bg-blue-100' : 
                    q.type === 'short_answer' ? 'bg-purple-100' : 'bg-emerald-100'
                  }`}>
                    {q.type === 'mcq' && <CheckCircle className="w-5 h-5 text-blue-600" />}
                    {q.type === 'short_answer' && <MessageSquare className="w-5 h-5 text-purple-600" />}
                    {q.type === 'coding' && <Code2 className="w-5 h-5 text-emerald-600" />}
                  </div>
                  <div>
                    <span className="text-xs font-medium uppercase text-sf-text-muted">
                      Question {i + 1} • {q.type.replace('_', ' ')}
                    </span>
                    <p className="text-sf-primary font-medium mt-1">{q.content}</p>
                  </div>
                </div>
                <div className={`text-lg font-bold ${
                  q.score >= q.maxScore * 0.7 ? 'text-emerald-600' : 
                  q.score >= q.maxScore * 0.4 ? 'text-amber-600' : 'text-red-600'
                }`}>
                  {q.score}/{q.maxScore}
                </div>
              </div>

              {/* Answer */}
              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <div className="text-xs font-medium text-sf-text-muted mb-2">Candidate's Answer</div>
                {q.type === 'coding' ? (
                  <pre className="text-sm font-mono text-sf-primary whitespace-pre-wrap overflow-x-auto">
                    {q.answer || 'No code submitted'}
                  </pre>
                ) : (
                  <p className="text-sm text-sf-primary">{q.answer || 'No answer provided'}</p>
                )}
              </div>

              {/* Test Results for Coding */}
              {q.type === 'coding' && q.testResults && (
                <div className="mb-4">
                  <div className="text-xs font-medium text-sf-text-muted mb-2">Test Results</div>
                  <div className="space-y-2">
                    {q.testResults.map((test, ti) => (
                      <div 
                        key={ti}
                        className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg ${
                          test.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {test.passed 
                          ? <CheckCircle className="w-4 h-4" />
                          : <XCircle className="w-4 h-4" />
                        }
                        <span>{test.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Feedback */}
              {q.feedback && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <div className="flex items-center gap-2 text-xs font-medium text-blue-700 mb-2">
                    <Zap className="w-3 h-3" />
                    AI Feedback
                  </div>
                  <p className="text-sm text-blue-900">{q.feedback}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-sf-text-muted">
          Report generated on {format(new Date(report.generated_at), 'MMMM d, yyyy at h:mm a')}
        </div>
      </div>
    </div>
  );
}

