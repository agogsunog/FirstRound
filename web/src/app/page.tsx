'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Code2, FileText, Users, Zap, Shield, BarChart3 } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sf-primary via-sf-secondary to-slate-800" />
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-20 w-72 h-72 bg-sf-accent rounded-full blur-[100px]" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500 rounded-full blur-[120px]" />
        </div>
        
        <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sf-accent rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">ScreenFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-white/80 hover:text-white transition-colors px-4 py-2">
              Admin Portal
            </Link>
            <Link href="/assess" className="btn-primary flex items-center gap-2">
              Take Assessment <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </nav>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 text-center">
          <div className="animate-fade-in">
            <span className="inline-block px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white/90 mb-6 border border-white/20">
              🚀 Self-hosted Technical Screening Platform
            </span>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-tight">
              Automate Your<br />
              <span className="bg-gradient-to-r from-sf-accent to-purple-400 bg-clip-text text-transparent">
                First-Round Screening
              </span>
            </h1>
            <p className="text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed">
              Generate tailored assessments from job descriptions. Evaluate candidates with 
              sandboxed code execution and AI-powered grading. Get comprehensive reports instantly.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/admin" className="btn-primary text-lg px-8 py-4 flex items-center gap-2">
                Create Assessment <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/assess" className="btn-secondary bg-white/10 border-white/20 text-white hover:bg-white/20 hover:border-white/30 text-lg px-8 py-4">
                Enter Access Code
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-stagger">
            <h2 className="text-4xl font-bold text-sf-primary mb-4">How It Works</h2>
            <p className="text-lg text-sf-text-muted max-w-2xl mx-auto">
              From job description to evaluation report in minutes
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 animate-stagger">
            <div className="card p-8 text-center group hover:-translate-y-1">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <FileText className="w-8 h-8 text-sf-accent" />
              </div>
              <h3 className="text-xl font-semibold text-sf-primary mb-3">1. Paste JD</h3>
              <p className="text-sf-text-muted leading-relaxed">
                Paste your job description and select the track (Frontend/Backend) and seniority level.
              </p>
            </div>

            <div className="card p-8 text-center group hover:-translate-y-1">
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Code2 className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-sf-primary mb-3">2. Generate & Publish</h3>
              <p className="text-sf-text-muted leading-relaxed">
                AI generates MCQs, short answers, and coding tasks. Review and publish with a unique link.
              </p>
            </div>

            <div className="card p-8 text-center group hover:-translate-y-1">
              <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-semibold text-sf-primary mb-3">3. Evaluate & Report</h3>
              <p className="text-sf-text-muted leading-relaxed">
                Candidates complete assessments. Get instant reports with scores and AI feedback.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="py-24 px-6 bg-sf-primary">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-white mb-6">
                Enterprise-Grade Security,<br />Zero Complexity
              </h2>
              <p className="text-lg text-white/70 mb-8 leading-relaxed">
                Fully self-hosted with Docker Compose. Sandboxed code execution with resource limits 
                and network isolation. Your data never leaves your infrastructure.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Shield, text: 'Sandboxed Docker execution with no network access' },
                  { icon: Users, text: 'Support for Frontend & Backend tracks' },
                  { icon: Zap, text: 'AI-powered grading with local LLM (Ollama)' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 text-white/90">
                    <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="card-elevated p-6 bg-slate-900 border-slate-700">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <pre className="text-sm text-emerald-400 font-mono overflow-x-auto">
{`$ docker-compose up -d
Creating screenflow-db...     done
Creating screenflow-ollama... done
Creating screenflow-api...    done
Creating screenflow-web...    done
Creating screenflow-worker... done

✓ ScreenFlow is running at localhost:3000`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-sf-border">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-sf-accent rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-semibold text-sf-primary">ScreenFlow</span>
          </div>
          <p className="text-sf-text-muted text-sm">
            Self-hosted technical assessment platform. Built for engineering teams.
          </p>
        </div>
      </footer>
    </div>
  );
}

