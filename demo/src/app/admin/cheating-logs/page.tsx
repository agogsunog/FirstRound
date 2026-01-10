'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, AlertTriangle, Filter, RefreshCw, Loader2,
  CheckCircle, XCircle, Clock, User, Mail
} from 'lucide-react';

interface CheatingLog {
  id: string;
  type: string;
  severity: string;
  description: string;
  details: any;
  detectedAt: string;
  questionId?: string;
  candidate: {
    id: string;
    name: string;
    email: string;
    isCheater: boolean;
    cheatingScore: number;
  };
}

export default function CheatingLogsPage() {
  const [logs, setLogs] = useState<CheatingLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  useEffect(() => {
    fetchLogs();
  }, [filter, typeFilter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('severity', filter);
      if (typeFilter !== 'all') params.append('type', typeFilter);
      
      const res = await fetch(`/api/admin/cheating-logs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs);
      }
    } catch (error) {
      console.error('Failed to fetch cheating logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-slate-900">Cheating Detection Logs</h1>
                <p className="text-sm text-slate-500">All cheating incidents and AI detections</p>
              </div>
            </div>
          </div>
          <button 
            onClick={fetchLogs}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Filters */}
        <div className="card p-4 mb-6">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-500" />
              <span className="text-sm font-medium text-slate-700">Severity:</span>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="px-3 py-1 text-sm border border-slate-300 rounded-lg"
              >
                <option value="all">All</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-700">Type:</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-1 text-sm border border-slate-300 rounded-lg"
              >
                <option value="all">All</option>
                <option value="ai_detected">AI Detected</option>
                <option value="copy_paste">Copy-Paste</option>
                <option value="tab_switch">Tab Switch</option>
                <option value="extension_detected">Extension</option>
                <option value="suspicious_behavior">Suspicious</option>
                <option value="time_anomaly">Time Anomaly</option>
              </select>
            </div>
            <div className="text-sm text-slate-600">
              Total: {logs.length} incidents
            </div>
          </div>
        </div>

        {/* Logs List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <div className="card p-12 text-center">
            <AlertTriangle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-500">No cheating incidents found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${getSeverityColor(log.severity)}`}>
                      {log.severity.toUpperCase()}
                    </div>
                    <div className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-full capitalize">
                      {log.type.replace('_', ' ')}
                    </div>
                    {log.candidate.isCheater && (
                      <div className="px-3 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
                        🚨 CHEATER
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(log.detectedAt)}
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-slate-900 font-medium mb-2">{log.description}</p>
                  <div className="flex items-center gap-4 text-sm text-slate-600">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {log.candidate.name}
                    </div>
                    <div className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      {log.candidate.email}
                    </div>
                    <div>
                      Cheating Score: <span className="font-semibold">{log.candidate.cheatingScore.toFixed(1)}/100</span>
                    </div>
                  </div>
                </div>

                {log.details && Object.keys(log.details).length > 0 && (
                  <div className="bg-slate-50 rounded-lg p-3 text-xs">
                    <div className="font-medium text-slate-700 mb-1">Details:</div>
                    <pre className="text-slate-600 whitespace-pre-wrap">
                      {JSON.stringify(log.details, null, 2)}
                    </pre>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-slate-200">
                  <Link
                    href={`/admin/reports?candidateId=${log.candidate.id}`}
                    className="text-sm text-brand-600 hover:underline"
                  >
                    View Full Report →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
