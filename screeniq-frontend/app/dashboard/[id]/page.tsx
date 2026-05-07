'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function DetailPage() {
  const { id } = useParams();
  const [app, setApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/applications/${id}/`);
        setApp(res.data);
      } catch (err) {
        alert('Could not find this screening.');
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
    </div>
  );

  if (!app) return null;

  return (
    <div className="max-w-5xl mx-auto p-8 space-y-10 animate-in fade-in duration-500">
      <div className="flex justify-between items-center border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-black text-indigo-500 uppercase tracking-widest">Candidate Report</p>
          <h1 className="text-4xl font-bold mt-1">{app.candidate_name}</h1>
          <p className="text-gray-500 text-sm mt-1">Screened on {new Date(app.created_at).toLocaleDateString()}</p>
        </div>
        <div className="text-right">
          <div className={`text-6xl font-black ${
            app.ai_score >= 7.5 ? 'text-green-500' :
            app.ai_score >= 5 ? 'text-yellow-500' :
            'text-red-500'
          }`}>
            {app.ai_score}
          </div>
          <div className="text-xs text-gray-500 font-bold uppercase mt-1">Match Score</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-300">Job Description</h3>
          <div className="glass-card p-6 text-sm text-gray-400 leading-relaxed max-h-96 overflow-y-auto whitespace-pre-wrap">
            {app.job_description}
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-300">Candidate Resume</h3>
          <div className="glass-card p-6 text-sm text-gray-400 leading-relaxed max-h-96 overflow-y-auto whitespace-pre-wrap border-dashed border-indigo-500/20">
            {app.resume}
          </div>
        </div>
      </div>

      <div className="glass-card p-8 space-y-6">
        <h3 className="text-xl font-bold border-b border-white/10 pb-4">AI Analysis & Reasons</h3>
        <ul className="space-y-4">
          {app.ai_reasons.map((reason: string, i: number) => (
            <li key={i} className="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-all">
              <span className="text-indigo-500 font-bold text-lg leading-none">#</span>
              <p className="text-gray-300">{reason}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex justify-center">
        <button 
          onClick={() => router.push('/dashboard')}
          className="text-gray-500 hover:text-white transition-all text-sm font-bold uppercase tracking-widest"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
