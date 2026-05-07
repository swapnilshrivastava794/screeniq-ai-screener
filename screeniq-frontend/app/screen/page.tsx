'use client';

import { useState } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function ScreenPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [resume, setResume] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const router = useRouter();

  const handleScreen = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await api.post('/screen/', {
        job_description: jobDescription,
        resume: resume,
        candidate_name: candidateName,
      });
      setResult(res.data);
    } catch (err) {
      alert('Error screening candidate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-8 min-h-screen space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-white">AI Screening <span className="text-indigo-500">Lab</span></h1>
          <p className="text-gray-500 mt-1">Paste details below to begin the analysis.</p>
        </div>
        <button 
          onClick={() => router.push('/dashboard')}
          className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 border-b border-indigo-500/30 pb-1 transition-all"
        >
          ← Go to Dashboard
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Form Section */}
        <form onSubmit={handleScreen} className="lg:col-span-5 glass-card p-8 space-y-8">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest font-bold text-gray-500">Candidate Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Rahul Sharma"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest font-bold text-gray-500">Job Description</label>
            <textarea
              className="input-field h-40 resize-none"
              placeholder="What are the key requirements?"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest font-bold text-gray-500">Candidate Resume</label>
            <textarea
              className="input-field h-64 resize-none"
              placeholder="Paste the full resume text here..."
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full disabled:opacity-50 flex items-center justify-center gap-3"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              'Run AI Screening'
            )}
          </button>
        </form>

        {/* Result Section */}
        <div className="lg:col-span-7 h-full min-h-[600px]">
          {!result && !loading && (
            <div className="glass-card h-full flex flex-col items-center justify-center text-center p-12 space-y-4 border-dashed border-white/10 bg-transparent">
              <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center text-indigo-500 mb-4">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-300">Awaiting Data</h2>
              <p className="text-gray-500 max-w-sm">
                Once you submit the form, our AI will generate a score and a detailed report right here.
              </p>
            </div>
          )}

          {loading && (
            <div className="glass-card h-full flex flex-col items-center justify-center p-12 space-y-6">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-indigo-500 font-bold text-xs uppercase tracking-tighter">
                  AI
                </div>
              </div>
              <div className="text-center space-y-2">
                <p className="text-lg font-medium animate-pulse">Analyzing Experience...</p>
                <p className="text-xs text-gray-500 uppercase tracking-widest">Applying score normalisation</p>
              </div>
            </div>
          )}

          {result && (
            <div className="glass-card p-10 space-y-10 animate-in fade-in slide-in-from-right duration-500">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-black text-indigo-500 uppercase tracking-widest">Analysis Report</p>
                  <h2 className="text-4xl font-bold">{result.candidate_name}</h2>
                </div>
                <div className="text-right">
                  <div className={`text-6xl font-black score-glow ${
                    result.ai_score >= 7.5 ? 'text-green-500' :
                    result.ai_score >= 5 ? 'text-yellow-500' :
                    'text-red-500'
                  }`}>
                    {result.ai_score}
                  </div>
                  <div className="text-xs text-gray-500 font-bold uppercase mt-1">Match Score</div>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-lg font-bold border-b border-white/10 pb-4">Key Observations</h3>
                <ul className="space-y-6">
                  {result.ai_reasons.map((reason: string, i: number) => (
                    <li key={i} className="flex gap-5 group">
                      <div className="flex-none w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center text-indigo-400 font-bold text-sm group-hover:bg-indigo-500 group-hover:text-white transition-all">
                        {i + 1}
                      </div>
                      <p className="text-gray-300 leading-relaxed pt-1">{reason}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8 flex gap-4">
                <button className="flex-1 py-3 px-6 glass-card hover:bg-white/10 text-sm font-bold uppercase transition-all">
                  Download PDF
                </button>
                <button className="flex-1 py-3 px-6 glass-card hover:bg-white/10 text-sm font-bold uppercase transition-all">
                  Share Report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
