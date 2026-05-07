'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  
  // Custom Modal State
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const router = useRouter();

  useEffect(() => {
    fetchApps();
  }, [page]);

  const fetchApps = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/applications/?page=${page}`);
      setApps(res.data.results);
      setCount(res.data.count);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await api.delete(`/applications/${deleteId}/`);
      setDeleteId(null);
      fetchApps();
    } catch (err) {
      alert('Failed to delete');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8 min-h-screen relative">
      
      {/* Premium Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="glass-card p-8 max-w-sm w-full space-y-6 border-red-500/20 shadow-[0_0_50px_rgba(239,68,68,0.1)]">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-white">Are you sure?</h3>
              <p className="text-gray-400 text-sm">This action cannot be undone. This screening will be permanently removed.</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteId(null)}
                className="flex-1 px-4 py-3 glass-card hover:bg-white/10 text-sm font-bold uppercase tracking-wider transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold uppercase tracking-wider transition-all shadow-lg shadow-red-600/20 disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-black tracking-tight text-white">Past <span className="text-indigo-500">Screenings</span></h1>
      </div>

      <div className="glass-card overflow-hidden border border-white/5 shadow-2xl">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/10 text-gray-500 text-xs uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4 font-bold">Candidate Info</th>
              <th className="px-6 py-4 text-center font-bold">AI Score</th>
              <th className="px-6 py-4 font-bold">Date</th>
              <th className="px-6 py-4 text-right font-bold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={4} className="px-6 py-10" />
                </tr>
              ))
            ) : apps.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                  No screenings yet. Go to + New Screening to start.
                </td>
              </tr>
            ) : (
              apps.map((app) => (
                <tr key={app.id} className="hover:bg-white/[0.02] transition-all group">
                  <td className="px-6 py-6">
                    <div className="font-bold text-gray-200 group-hover:text-indigo-400 transition-colors">{app.candidate_name || 'Anonymous'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <span className={`px-4 py-1.5 rounded-xl text-xs font-black shadow-lg ${
                        app.ai_score >= 7.5 ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                        app.ai_score >= 5 ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' :
                        'bg-red-500/10 text-red-500 border border-red-500/20'
                      }`}>
                        {app.ai_score}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                    {new Date(app.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right space-x-4">
                    <button 
                      onClick={() => router.push(`/dashboard/${app.id}`)}
                      className="text-indigo-400 hover:text-white text-xs font-black uppercase tracking-widest transition-colors"
                    >
                      View Report
                    </button>
                    <button 
                      onClick={() => setDeleteId(app.id)}
                      className="text-red-500/30 hover:text-red-500 text-xs font-black uppercase tracking-widest transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
