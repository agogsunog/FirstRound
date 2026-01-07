'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, Copy, CheckCircle, Code2, MessageSquare, 
  FileText, Clock, Users, Zap, ExternalLink
} from 'lucide-react';
import { format } from 'date-fns';

interface Question {
  id: string;
  type: 'mcq' | 'short_answer' | 'coding';
  content: string;
  options?: Array<{ id: string; text: string; isCorrect?: boolean }>;
  correct_answer?: string;
  rubric?: string;
  starter_code?: string;
  language?: string;
  test_cases?: Array<{ description: string; isHidden: boolean }>;
  points: number;
  order_index: number;
}

interface Assessment {
  id: string;
  title: string;
  track: string;
  seniority: string;
  jd_text: string;
  competency_matrix: any;
  time_limit_minutes: number;
  status: string;
  pass_threshold: number;
  created_at: string;
  questions: Question[];
}

export default function AssessmentDetailPage() {
  const params = useParams();
  const assessmentId = params.id as string;
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchAssessment();
  }, [assessmentId]);

  const fetchAssessment = async () => {
    try {
      const res = await fetch(`/api/admin/assessments/${assessmentId}`);
      const data = await res.json();
      setAssessment(data.assessment);
    } catch (error) {
      console.error('Failed to fetch assessment:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    const link = `${window.location.origin}/assess/${assessmentId}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-sf-accent/30 border-t-sf-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-sf-primary mb-2">Assessment Not Found</h2>
          <Link href="/admin" className="btn-primary">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  const competencyMatrix = typeof assessment.competency_matrix === 'string' 
    ? JSON.parse(assessment.competency_matrix) 
    : assessment.competency_matrix;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-sf-border sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2 text-sf-text-muted hover:text-sf-primary transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </Link>
          <button
            onClick={copyLink}
            className="btn-primary flex items-center gap-2"
          >
            {copied ? (
              <><CheckCircle className="w-4 h-4" /> Copied!</>
            ) : (
              <><Copy className="w-4 h-4" /> Copy Assessment Link</>
            )}
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Assessment Info */}
        <div className="card p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-sf-primary mb-2">{assessment.title}</h1>
              <div className="flex items-center gap-4 text-sm text-sf-text-muted">
                <span className="capitalize flex items-center gap-1">
                  <FileText className="w-4 h-4" /> {assessment.track}
                </span>
                <span className="capitalize">{assessment.seniority} Level</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {assessment.time_limit_minutes} minutes
                </span>
                <span>Pass: {assessment.pass_threshold}%</span>
              </div>
            </div>
            <span className={`badge ${
              assessment.status === 'published' ? 'badge-success' : 
              assessment.status === 'draft' ? 'badge-warning' : 'bg-gray-100 text-gray-600'
            }`}>
              {assessment.status}
            </span>
          </div>

          {/* Competency Matrix */}
          {competencyMatrix && (
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-sf-primary mb-4">Competency Matrix</h3>
              <div className="grid md:grid-cols-3 gap-4">
                {competencyMatrix.core_skills && (
                  <div>
                    <div className="text-xs font-medium text-sf-text-muted mb-2">Core Skills</div>
                    <div className="flex flex-wrap gap-2">
                      {competencyMatrix.core_skills.map((skill: string, i: number) => (
                        <span key={i} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-lg">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {competencyMatrix.secondary_skills && (
                  <div>
                    <div className="text-xs font-medium text-sf-text-muted mb-2">Secondary Skills</div>
                    <div className="flex flex-wrap gap-2">
                      {competencyMatrix.secondary_skills.map((skill: string, i: number) => (
                        <span key={i} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-lg">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {competencyMatrix.concepts && (
                  <div>
                    <div className="text-xs font-medium text-sf-text-muted mb-2">Concepts</div>
                    <div className="flex flex-wrap gap-2">
                      {competencyMatrix.concepts.map((concept: string, i: number) => (
                        <span key={i} className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-lg">
                          {concept}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Questions */}
        <h2 className="text-xl font-semibold text-sf-primary mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-sf-accent" />
          Questions ({assessment.questions.length})
        </h2>

        <div className="space-y-4">
          {assessment.questions.map((question, index) => (
            <div 
              key={question.id}
              className={`card p-6 ${
                question.type === 'mcq' ? 'question-mcq' : 
                question.type === 'short_answer' ? 'question-short' : 'question-coding'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    question.type === 'mcq' ? 'bg-blue-100' : 
                    question.type === 'short_answer' ? 'bg-purple-100' : 'bg-emerald-100'
                  }`}>
                    {question.type === 'mcq' && <CheckCircle className="w-5 h-5 text-blue-600" />}
                    {question.type === 'short_answer' && <MessageSquare className="w-5 h-5 text-purple-600" />}
                    {question.type === 'coding' && <Code2 className="w-5 h-5 text-emerald-600" />}
                  </div>
                  <div>
                    <span className="text-xs font-medium uppercase text-sf-text-muted">
                      Q{index + 1} • {question.type.replace('_', ' ')}
                    </span>
                    <div className="text-xs text-sf-text-muted mt-1">
                      {question.points} points
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-sf-primary mb-4 whitespace-pre-wrap">{question.content}</p>

              {/* MCQ Options */}
              {question.type === 'mcq' && question.options && (
                <div className="space-y-2">
                  {(typeof question.options === 'string' ? JSON.parse(question.options) : question.options).map((opt: any) => (
                    <div 
                      key={opt.id}
                      className={`px-4 py-2 rounded-lg text-sm ${
                        opt.isCorrect || opt.id === question.correct_answer
                          ? 'bg-emerald-100 text-emerald-700 font-medium'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      <span className="font-medium mr-2">{opt.id.toUpperCase()}.</span>
                      {opt.text}
                      {(opt.isCorrect || opt.id === question.correct_answer) && (
                        <CheckCircle className="w-4 h-4 inline ml-2" />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Short Answer Rubric */}
              {question.type === 'short_answer' && question.rubric && (
                <div className="bg-purple-50 rounded-lg p-4 mt-4">
                  <div className="text-xs font-medium text-purple-700 mb-2">Grading Rubric</div>
                  <p className="text-sm text-purple-900 whitespace-pre-wrap">{question.rubric}</p>
                </div>
              )}

              {/* Coding Details */}
              {question.type === 'coding' && (
                <div className="space-y-4 mt-4">
                  {question.starter_code && (
                    <div>
                      <div className="text-xs font-medium text-sf-text-muted mb-2">Starter Code</div>
                      <pre className="bg-gray-900 text-emerald-400 p-4 rounded-lg text-sm overflow-x-auto">
                        {question.starter_code}
                      </pre>
                    </div>
                  )}
                  {question.test_cases && (
                    <div>
                      <div className="text-xs font-medium text-sf-text-muted mb-2">Test Cases</div>
                      <div className="space-y-2">
                        {(typeof question.test_cases === 'string' ? JSON.parse(question.test_cases) : question.test_cases).map((tc: any, i: number) => (
                          <div 
                            key={i}
                            className={`px-3 py-2 rounded-lg text-sm ${
                              tc.isHidden ? 'bg-gray-100 text-gray-500' : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {tc.description}
                            {tc.isHidden && <span className="ml-2 text-xs">(Hidden)</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* JD Section */}
        <div className="card p-6 mt-8">
          <h3 className="text-lg font-semibold text-sf-primary mb-4">Original Job Description</h3>
          <p className="text-sm text-sf-text-muted whitespace-pre-wrap">{assessment.jd_text}</p>
        </div>
      </div>
    </div>
  );
}

