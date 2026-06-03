"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/mock-auth';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Removed redirect logic to allow full usage without login
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#030712] flex items-center justify-center">
        <div className="animate-spin w-10 h-10 border-4 border-[#7c3aed]/30 border-t-[#7c3aed] rounded-full"></div>
      </div>
    );
  }

  const getPageTitle = () => {
    if (pathname === '/dashboard') return 'Dashboard';
    if (pathname === '/analyze') return 'Analizar Reseñas';
    return 'Dashboard';
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: '📊' },
    { name: 'Analizar', path: '/analyze', icon: '🔬' },
    { name: 'Historial', path: '/dashboard#historial', icon: '📋' },
  ];

  return (
    <div className="min-h-screen bg-[#030712] flex">
      {/* Sidebar (Desktop) */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0a0a14] border-r border-white/5 transform transition-transform duration-300 lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center px-6 border-b border-white/5">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-bold gradient-text">ReviewLens</span>
              <span>✨</span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-6 px-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  pathname === item.path || (pathname === '/dashboard' && item.path.includes('#'))
                    ? 'bg-white/10 text-white border-l-2 border-[#7c3aed]'
                    : 'text-[#8888a0] hover:text-white hover:bg-white/5'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-medium">{item.name}</span>
              </Link>
            ))}
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-white/5">
            <div className="bg-[#141420] rounded-xl p-4 border border-white/5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-white truncate mr-2">{user.name}</span>
                <span className={`text-xs px-2 py-1 rounded-md font-bold uppercase ${
                  user.plan === 'pro' ? 'bg-[#06b6d4]/20 text-[#06b6d4]' :
                  user.plan === 'starter' ? 'bg-[#7c3aed]/20 text-[#7c3aed]' :
                  'bg-white/10 text-white'
                }`}>
                  {user.plan}
                </span>
              </div>
              <p className="text-xs text-[#8888a0] truncate mb-4">{user.email}</p>
              <button 
                onClick={() => logout()}
                className="w-full flex items-center justify-center gap-2 text-sm text-[#ef4444] hover:bg-[#ef4444]/10 py-2 rounded-lg transition"
              >
                <span>🚪</span> Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="h-16 sticky top-0 z-40 glass border-b border-white/5 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden text-white"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              ☰
            </button>
            <h1 className="text-lg font-bold text-white">{getPageTitle()}</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-xs text-[#8888a0] mb-1">
                Uso: {user.analyses_count} / {user.analyses_limit > 900000 ? '∞' : user.analyses_limit} análisis
              </span>
              <div className="w-32 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-[#7c3aed] to-[#06b6d4]" 
                  style={{ width: `${Math.min(100, (user.analyses_count / user.analyses_limit) * 100)}%` }}
                ></div>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#06b6d4] flex items-center justify-center text-white font-bold text-sm shadow-lg glow">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 relative">
          {children}
        </main>
      </div>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}
    </div>
  );
}
