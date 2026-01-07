'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Plus, FileText, Users, BarChart3, ArrowRight, 
  Clock, CheckCircle, XCircle, ExternalLink, Copy, Trash2, Zap
} from 'lucide-react';
import { format } from 'date-fns';

interface Assessment {
  id: string;
  title: string;
  track: 'frontend' | 'backend';
  seniority: 'junior' | 'mid' | 'senior';
  status: 'draft' | 'published' | 'archived';
  time_limit_minutes: number;
  created_at: string;
  candidate_count?: number;
  completed_count?: number;
}

interface Candidate {
  id: string;
  name: string;
  email: string;
  status: string;
  started_at: string | null;
  submitted_at: string | null;
  overall_score?: number;
  passed?: boolean;
}

export default function AdminDashboard() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = async () => {
    try {
      const res = await fetch('/api/admin/assessments');
      const data = await res.json();
      setAssessments(data.assessments || []);
    } catch (error) {
      console.error('Failed to fetch assessments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCandidates = async (assessmentId: string) => {
    try {
      const res = await fetch(`/api/admin/assessments/${assessmentId}/candidates`);
      const data = await res.json();
      setCandidates(data.candidates || []);
    } catch (error) {
      console.error('Failed to fetch candidates:', error);
    }
  };

  const selectAssessment = (assessment: Assessment) => {
    setSelectedAssessment(assessment);
    fetchCandidates(assessment.id);
  };

  const copyAssessmentLink = (assessmentId: string) => {
    const link = `${window.location.origin}/assess/${assessmentId}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(assessmentId);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <span className="badge badge-success">Published</span>;
      case 'draft':
        return <span className="badge badge-warning">Draft</span>;
      case 'archived':
        return <span className="badge bg-gray-100 text-gray-600">Archived</span>;
      default:
        return <span className="badge badge-info">{status}</span>;
    }
  };

  const getCandidateStatusBadge = (status: string, passed?: boolean) => {
    if (status === 'evaluated') {
      return passed 
        ? <span className="badge badge-success">Passed</span>
        : <span className="badge badge-error">Failed</span>;
    }
    switch (status) {
      case 'submitted':
        return <span className="badge badge-info">Evaluating...</span>;
      case 'in_progress':
        return <span className="badge badge-warning">In Progress</span>;
      default:
        return <span className="badge bg-gray-100 text-gray-600">Not Started</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-sf-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sf-accent rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-sf-primary tracking-tight">ScreenFlow</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-sf-text-muted">Admin Portal</span>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> New Assessment
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Assessments List */}
          <div className="lg:col-span-1">
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-sf-primary mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-sf-accent" />
                Assessments
              </h2>
              
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : assessments.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sf-text-muted">No assessments yet</p>
                  <button 
                    onClick={() => setShowCreateModal(true)}
                    className="btn-primary mt-4"
                  >
                    Create First Assessment
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {assessments.map(assessment => (
                    <div
                      key={assessment.id}
                      onClick={() => selectAssessment(assessment)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedAssessment?.id === assessment.id
                          ? 'border-sf-accent bg-blue-50'
                          : 'border-transparent bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-sf-primary text-sm line-clamp-1">
                          {assessment.title}
                        </h3>
                        {getStatusBadge(assessment.status)}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-sf-text-muted">
                        <span className="capitalize">{assessment.track}</span>
                        <span>•</span>
                        <span className="capitalize">{assessment.seniority}</span>
                        <span>•</span>
                        <span>{assessment.time_limit_minutes}min</span>
                      </div>
                      {assessment.status === 'published' && (
                        <div className="flex items-center gap-2 mt-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyAssessmentLink(assessment.id);
                            }}
                            className="text-xs text-sf-accent hover:text-blue-700 flex items-center gap-1"
                          >
                            {copiedLink === assessment.id ? (
                              <><CheckCircle className="w-3 h-3" /> Copied!</>
                            ) : (
                              <><Copy className="w-3 h-3" /> Copy Link</>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Candidates & Details */}
          <div className="lg:col-span-2">
            {selectedAssessment ? (
              <div className="space-y-6">
                {/* Assessment Details */}
                <div className="card p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-xl font-semibold text-sf-primary mb-1">
                        {selectedAssessment.title}
                      </h2>
                      <p className="text-sm text-sf-text-muted">
                        Created {format(new Date(selectedAssessment.created_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(selectedAssessment.status)}
                      <Link 
                        href={`/admin/assessments/${selectedAssessment.id}`}
                        className="btn-secondary text-sm py-2 px-4"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="text-2xl font-bold text-sf-primary">
                        {candidates.length}
                      </div>
                      <div className="text-sm text-sf-text-muted">Total Candidates</div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="text-2xl font-bold text-emerald-600">
                        {candidates.filter(c => c.status === 'evaluated' && c.passed).length}
                      </div>
                      <div className="text-sm text-sf-text-muted">Passed</div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="text-2xl font-bold text-sf-accent">
                        {candidates.filter(c => c.status === 'submitted' || c.status === 'evaluated').length}
                      </div>
                      <div className="text-sm text-sf-text-muted">Completed</div>
                    </div>
                  </div>
                </div>

                {/* Candidates Table */}
                <div className="card">
                  <div className="p-6 border-b border-sf-border">
                    <h3 className="text-lg font-semibold text-sf-primary flex items-center gap-2">
                      <Users className="w-5 h-5 text-sf-accent" />
                      Candidates
                    </h3>
                  </div>
                  
                  {candidates.length === 0 ? (
                    <div className="p-12 text-center">
                      <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-sf-text-muted">No candidates yet</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Share the assessment link to invite candidates
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="text-left px-6 py-3 text-xs font-medium text-sf-text-muted uppercase tracking-wider">
                              Candidate
                            </th>
                            <th className="text-left px-6 py-3 text-xs font-medium text-sf-text-muted uppercase tracking-wider">
                              Status
                            </th>
                            <th className="text-left px-6 py-3 text-xs font-medium text-sf-text-muted uppercase tracking-wider">
                              Score
                            </th>
                            <th className="text-left px-6 py-3 text-xs font-medium text-sf-text-muted uppercase tracking-wider">
                              Submitted
                            </th>
                            <th className="text-right px-6 py-3 text-xs font-medium text-sf-text-muted uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-sf-border">
                          {candidates.map(candidate => (
                            <tr key={candidate.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4">
                                <div className="font-medium text-sf-primary">{candidate.name}</div>
                                <div className="text-sm text-sf-text-muted">{candidate.email}</div>
                              </td>
                              <td className="px-6 py-4">
                                {getCandidateStatusBadge(candidate.status, candidate.passed)}
                              </td>
                              <td className="px-6 py-4">
                                {candidate.overall_score !== undefined ? (
                                  <span className={`font-semibold ${
                                    candidate.passed ? 'text-emerald-600' : 'text-red-600'
                                  }`}>
                                    {candidate.overall_score.toFixed(1)}%
                                  </span>
                                ) : (
                                  <span className="text-gray-400">—</span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-sm text-sf-text-muted">
                                {candidate.submitted_at 
                                  ? format(new Date(candidate.submitted_at), 'MMM d, h:mm a')
                                  : '—'}
                              </td>
                              <td className="px-6 py-4 text-right">
                                {candidate.status === 'evaluated' && (
                                  <Link
                                    href={`/admin/reports/${candidate.id}`}
                                    className="text-sf-accent hover:text-blue-700 text-sm font-medium flex items-center gap-1 justify-end"
                                  >
                                    View Report <ExternalLink className="w-3 h-3" />
                                  </Link>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="card p-12 text-center">
                <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-sf-primary mb-2">
                  Select an Assessment
                </h3>
                <p className="text-sf-text-muted">
                  Choose an assessment from the list to view candidates and reports
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Assessment Modal */}
      {showCreateModal && (
        <CreateAssessmentModal 
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            fetchAssessments();
          }}
        />
      )}
    </div>
  );
}

function CreateAssessmentModal({ 
  onClose, 
  onCreated 
}: { 
  onClose: () => void; 
  onCreated: () => void;
}) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [formData, setFormData] = useState({
    jd_text: '',
    track: 'frontend',
    seniority: 'mid',
    time_limit_minutes: 60,
  });
  const [generatedAssessment, setGeneratedAssessment] = useState<any>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/admin/assessments/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.assessment) {
        setGeneratedAssessment(data.assessment);
        setStep(2);
      }
    } catch (error) {
      console.error('Failed to generate assessment:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          ...generatedAssessment,
          status: 'published',
        }),
      });
      if (res.ok) {
        onCreated();
      }
    } catch (error) {
      console.error('Failed to create assessment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-slide-up">
        {/* Header */}
        <div className="p-6 border-b border-sf-border flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-sf-primary">
              {step === 1 ? 'Create New Assessment' : 'Review & Publish'}
            </h2>
            <p className="text-sm text-sf-text-muted mt-1">
              {step === 1 
                ? 'Paste your job description to generate an assessment' 
                : 'Review the generated questions before publishing'}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center"
          >
            <XCircle className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-sf-primary mb-2">
                  Job Description
                </label>
                <textarea
                  value={formData.jd_text}
                  onChange={(e) => setFormData({ ...formData, jd_text: e.target.value })}
                  placeholder="Paste the full job description here..."
                  className="textarea h-48"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-sf-primary mb-2">
                    Track
                  </label>
                  <select
                    value={formData.track}
                    onChange={(e) => setFormData({ ...formData, track: e.target.value })}
                    className="select"
                  >
                    <option value="frontend">Frontend</option>
                    <option value="backend">Backend</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-sf-primary mb-2">
                    Seniority Level
                  </label>
                  <select
                    value={formData.seniority}
                    onChange={(e) => setFormData({ ...formData, seniority: e.target.value })}
                    className="select"
                  >
                    <option value="junior">Junior (0-2 years)</option>
                    <option value="mid">Mid (2-5 years)</option>
                    <option value="senior">Senior (5+ years)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-sf-primary mb-2">
                  Time Limit (minutes)
                </label>
                <input
                  type="number"
                  value={formData.time_limit_minutes}
                  onChange={(e) => setFormData({ ...formData, time_limit_minutes: parseInt(e.target.value) })}
                  className="input w-32"
                  min={15}
                  max={180}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-blue-50 rounded-xl p-4 mb-6">
                <h3 className="font-semibold text-sf-primary mb-1">
                  {generatedAssessment.title}
                </h3>
                <p className="text-sm text-sf-text-muted">
                  {generatedAssessment.questions?.length || 0} questions generated
                </p>
              </div>

              {generatedAssessment.questions?.map((q: any, i: number) => (
                <div 
                  key={i} 
                  className={`card p-4 ${
                    q.type === 'mcq' ? 'question-mcq' : 
                    q.type === 'short_answer' ? 'question-short' : 'question-coding'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs font-medium uppercase text-sf-text-muted">
                      {q.type.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-sf-text-muted">{q.points} pts</span>
                  </div>
                  <p className="text-sm text-sf-primary">{q.content}</p>
                  {q.type === 'mcq' && q.options && (
                    <div className="mt-2 space-y-1">
                      {q.options.map((opt: any) => (
                        <div 
                          key={opt.id} 
                          className={`text-xs px-2 py-1 rounded ${
                            opt.isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {opt.id}. {opt.text}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-sf-border flex items-center justify-between">
          {step === 2 && (
            <button onClick={() => setStep(1)} className="btn-secondary">
              Back
            </button>
          )}
          <div className="flex items-center gap-3 ml-auto">
            <button onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            {step === 1 ? (
              <button 
                onClick={handleGenerate}
                disabled={!formData.jd_text || generating}
                className="btn-primary flex items-center gap-2 disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    Generate Assessment <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              <button 
                onClick={handlePublish}
                disabled={loading}
                className="btn-success flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" /> Publish Assessment
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

