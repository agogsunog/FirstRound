'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Zap, Key } from 'lucide-react';

export default function AssessEntryPage() {
  const router = useRouter();
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Access code could be either assessment ID or candidate token
      const res = await fetch(`/api/assess/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessCode }),
      });

      const data = await res.json();

      if (data.valid) {
        if (data.type === 'assessment') {
          router.push(`/assess/${data.assessmentId}`);
        } else if (data.type === 'candidate') {
          router.push(`/assess/${data.assessmentId}?token=${data.token}`);
        }
      } else {
        setError(data.error || 'Invalid access code');
      }
    } catch (err) {
      setError('Failed to validate access code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-sf-accent rounded-xl flex items-center justify-center">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-bold text-sf-primary tracking-tight">ScreenFlow</span>
          </Link>
          <h1 className="text-2xl font-semibold text-sf-primary mb-2">
            Enter Your Assessment
          </h1>
          <p className="text-sf-text-muted">
            Enter the access code provided by your recruiter
          </p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-sf-primary mb-2">
                Access Code
              </label>
              <div className="relative">
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  placeholder="Enter access code or assessment link"
                  className="input pl-12"
                  required
                />
              </div>
              {error && (
                <p className="mt-2 text-sm text-red-600">{error}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !accessCode}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Validating...
                </>
              ) : (
                <>
                  Continue <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-sf-text-muted mt-6">
          Don't have an access code?{' '}
          <span className="text-sf-primary">Contact your recruiter</span>
        </p>
      </div>
    </div>
  );
}

