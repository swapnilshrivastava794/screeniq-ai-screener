'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  // Login aur Register page par Navbar nahi dikhana
  if (pathname === '/login' || pathname === '/register' || pathname === '/') {
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    router.push('/login');
  };

  return (
    <nav className="border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/screen" className="text-xl font-black tracking-tighter hover:opacity-80 transition-opacity">
            Screen<span className="text-indigo-500">IQ</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link 
              href="/screen" 
              className={pathname === '/screen' ? 'text-white' : 'text-gray-400 hover:text-white transition-colors'}
            >
              Screening
            </Link>
            <Link 
              href="/dashboard" 
              className={pathname === '/dashboard' ? 'text-white' : 'text-gray-400 hover:text-white transition-colors'}
            >
              Dashboard
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link 
            href="/screen" 
            className="hidden sm:block text-xs font-bold uppercase tracking-widest bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
          >
            + New Screening
          </Link>

          <button 
            onClick={handleLogout}
            className="text-xs font-bold uppercase tracking-widest text-red-400 hover:text-red-300 transition-colors bg-red-500/10 px-4 py-2.5 rounded-lg border border-red-500/20"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
