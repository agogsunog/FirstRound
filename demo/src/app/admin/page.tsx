'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BarChart3, Users, FileText, CheckCircle, XCircle, 
  Download, Clock, ArrowRight, Loader2, RefreshCw,
  Zap, Filter, ChevronDown, AlertTriangle
} from 'lucide-react';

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
    aiDetectedCount?: number;
    totalCopyPasteCount?: number;
    externalToolDetected?: boolean;
    assessment: {
      id: string;
      title: string;
      role: string;
    };
  };
}

interface Stats {
  totalCandidates: number;
  passedCount: number;
  avgScore: number;
  byRole: Record<string, number>;
}

export default function AdminDashboard() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'passed' | 'failed'>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/reports');
      if (res.ok) {
        const data = await res.json();
        setReports(data.reports);
        calculateStats(data.reports);
      }
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (reports: Report[]) => {
    const totalCandidates = reports.length;
    const passedCount = reports.filter(r => r.passed).length;
    const avgScore = totalCandidates > 0 
      ? reports.reduce((sum, r) => sum + r.percentage, 0) / totalCandidates 
      : 0;
    
    const byRole: Record<string, number> = {};
    reports.forEach(r => {
      const role = r.candidate.assessment.role;
      byRole[role] = (byRole[role] || 0) + 1;
    });

    setStats({ totalCandidates, passedCount, avgScore, byRole });
  };

  const exportReport = async (reportId: string) => {
    try {
      const res = await fetch(`/api/admin/reports/${reportId}`, { method: 'POST' });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `report-${reportId}.json`;
        a.click();
      }
    } catch (error) {
      console.error('Failed to export report:', error);
    }
  };

  const filteredReports = reports.filter(r => {
    if (filter === 'passed' && !r.passed) return false;
    if (filter === 'failed' && r.passed) return false;
    if (roleFilter !== 'all' && r.candidate.assessment.role !== roleFilter) return false;
    return true;
  });

  const uniqueRoles = [...new Set(reports.map(r => r.candidate.assessment.role))];

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+': case 'A': return 'bg-emerald-100 text-emerald-700';
      case 'B+': case 'B': return 'bg-blue-100 text-blue-700';
      case 'C+': case 'C': return 'bg-amber-100 text-amber-700';
      default: return 'bg-red-100 text-red-700';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-slate-900">ScreenFlow Admin</h1>
              <p className="text-sm text-slate-500">Assessment Reports Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/cheating-logs"
              className="btn-secondary flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4" /> Cheating Logs
            </Link>
            <button 
              onClick={fetchReports}
              className="btn-secondary flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">{stats.totalCandidates}</div>
                  <div className="text-sm text-slate-500">Total Candidates</div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">{stats.passedCount}</div>
                  <div className="text-sm text-slate-500">Passed</div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">
                    {stats.totalCandidates - stats.passedCount}
                  </div>
                  <div className="text-sm text-slate-500">Failed</div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">{stats.avgScore.toFixed(1)}%</div>
                  <div className="text-sm text-slate-500">Average Score</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-600">Filter:</span>
          </div>

          <div className="flex items-center gap-2">
            {(['all', 'passed', 'failed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === f 
                    ? 'bg-brand-600 text-white' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div className="relative">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="appearance-none bg-slate-100 text-slate-600 px-4 py-2 pr-8 rounded-lg text-sm font-medium cursor-pointer"
            >
              <option value="all">All Roles</option>
              {uniqueRoles.map(role => (
                <option key={role} value={role}>{role.toUpperCase()}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Reports Table */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="text-center py-20">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">No reports found</p>
              <p className="text-sm text-slate-400 mt-1">
                Candidates who complete assessments will appear here
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Candidate
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Assessment
                    </th>
                    <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Grade
                    </th>
                    <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      AI Detected
                    </th>
                    <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Copy-Paste
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Submitted
                    </th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredReports.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-slate-900">{report.candidate.name}</div>
                          <div className="text-sm text-slate-500">{report.candidate.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <div className="text-slate-900">{report.candidate.assessment.title}</div>
                          <div className="text-slate-500">{report.candidate.assessment.role.toUpperCase()}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className={`text-lg font-bold ${
                          report.percentage >= 80 ? 'text-emerald-600' :
                          report.percentage >= 60 ? 'text-blue-600' :
                          report.percentage >= 40 ? 'text-amber-600' : 'text-red-600'
                        }`}>
                          {report.percentage.toFixed(0)}%
                        </div>
                        <div className="text-xs text-slate-500">
                          MCQ: {report.mcqScore}/{report.mcqTotal} | 
                          SA: {report.shortAnswerScore.toFixed(0)}/{report.shortAnswerTotal} | 
                          Code: {report.codingScore.toFixed(0)}/{report.codingTotal}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${getGradeColor(report.grade)}`}>
                          {report.grade}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                          report.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {report.passed ? (
                            <><CheckCircle className="w-3 h-3" /> Passed</>
                          ) : (
                            <><XCircle className="w-3 h-3" /> Failed</>
                          )}
                        </span>
                        {report.candidate.isCheater && (
                          <div className="mt-1 text-xs text-red-600 font-semibold">
                            🚨 Cheater
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {report.candidate.aiDetectedCount !== undefined && report.candidate.aiDetectedCount > 0 ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded">
                              {report.candidate.aiDetectedCount} Q{report.candidate.aiDetectedCount > 1 ? 's' : ''}
                            </span>
                            {report.candidate.externalToolDetected && (
                              <span className="text-xs text-orange-600 font-semibold">
                                🔧 External Tool
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {report.candidate.totalCopyPasteCount !== undefined && report.candidate.totalCopyPasteCount > 0 ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded">
                              {report.candidate.totalCopyPasteCount} time{report.candidate.totalCopyPasteCount > 1 ? 's' : ''}
                            </span>
                            <span className="text-xs text-orange-600">
                              📋 Detected
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Clock className="w-4 h-4" />
                          {formatDate(report.generatedAt)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/reports/${report.id}`}
                            className="p-2 text-slate-400 hover:text-brand-600 transition-colors"
                            title="View Details"
                          >
                            <ArrowRight className="w-5 h-5" />
                          </Link>
                          <button
                            onClick={() => exportReport(report.id)}
                            className="p-2 text-slate-400 hover:text-brand-600 transition-colors"
                            title="Export JSON"
                          >
                            <Download className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

