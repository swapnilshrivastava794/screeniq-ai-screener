import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      <div className="space-y-6 max-w-2xl animate-in fade-in slide-in-from-bottom duration-1000">
        <h1 className="text-6xl font-extrabold tracking-tight">
          Welcome to <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-500">ScreenIQ</span>
        </h1>
        <p className="text-xl text-gray-400 leading-relaxed">
          The next-generation AI powered screening tool for HR teams. 
          Analyze resumes, get AI scores, and find the best talent in seconds.
        </p>
        
        <div className="flex gap-4 justify-center pt-8">
          <Link href="/login" className="btn-primary">
            Get Started
          </Link>
          <Link href="/dashboard" className="px-6 py-3 glass-card hover:bg-white/10 transition-all font-semibold">
            View Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-6 pt-20">
          <div className="glass-card p-4 space-y-2">
            <div className="text-indigo-500 font-bold text-2xl">10x</div>
            <div className="text-xs text-gray-500 uppercase">Faster Screening</div>
          </div>
          <div className="glass-card p-4 space-y-2">
            <div className="text-purple-500 font-bold text-2xl">AI</div>
            <div className="text-xs text-gray-500 uppercase">Powered Scoring</div>
          </div>
          <div className="glass-card p-4 space-y-2">
            <div className="text-pink-500 font-bold text-2xl">99%</div>
            <div className="text-xs text-gray-500 uppercase">Bias Reduced</div>
          </div>
        </div>
      </div>
    </div>
  );
}
