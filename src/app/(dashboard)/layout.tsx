"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/mock-auth';
import { LayoutDashboard, FlaskConical, Settings, LogOut, Menu } from 'lucide-react';
import Logo from '@/components/Logo';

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
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="animate-spin w-10 h-10 border-4 border-accent-primary/30 border-t-accent-primary rounded-full"></div>
      </div>
    );
  }

  const getPageTitle = () => {
    if (pathname === '/dashboard') return 'Dashboard';
    if (pathname === '/analyze') return 'Analizar Reseñas';
    if (pathname === '/settings') return 'Configuración';
    if (pathname.includes('/product/')) return 'Detalle del Producto';
    return 'Dashboard';
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Analizar', path: '/analyze', icon: <FlaskConical size={20} /> },
    { name: 'Configuración', path: '/settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-bg-primary flex">
      {/* Sidebar (Desktop) */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-bg-sidebar border-r border-border transform transition-transform duration-300 lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-20 flex items-center px-4 border-b border-border">
            <Link href="/" className="flex items-center">
              <Logo className="scale-90 origin-left" />
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-6 px-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  pathname === item.path
                    ? 'bg-bg-hover text-accent-primary border-l-2 border-accent-primary font-semibold'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="text-current">{item.icon}</span>
                <span className="font-medium text-text-primary">{item.name}</span>
              </Link>
            ))}
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-border">
            <div className="bg-bg-card rounded-xl p-4 border border-border shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-text-primary truncate mr-2">{user.name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-md font-bold uppercase ${
                  user.plan === 'pro' ? 'bg-accent-soft text-accent-primary' :
                  user.plan === 'starter' ? 'bg-bg-secondary text-text-secondary' :
                  'bg-bg-secondary text-text-muted'
                }`}>
                  {user.plan}
                </span>
              </div>
              <p className="text-xs text-text-secondary truncate mb-4">{user.email}</p>
              <button 
                onClick={() => logout()}
                className="w-full flex items-center justify-center gap-2 text-sm text-danger hover:bg-danger/10 py-2 rounded-lg transition"
              >
                <LogOut size={16} /> Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="h-16 sticky top-0 z-40 bg-bg-card/85 backdrop-blur-md border-b border-border px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden text-text-primary text-xl"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="text-text-primary" size={24} />
            </button>
            <h1 className="text-lg font-bold text-text-primary">{getPageTitle()}</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-xs text-text-secondary mb-1">
                Uso: {user.analyses_count} / {user.analyses_limit > 900000 ? '∞' : user.analyses_limit} análisis
              </span>
              <div className="w-32 h-1.5 bg-bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-accent-primary to-accent-hover" 
                  style={{ width: `${Math.min(100, (user.analyses_count / user.analyses_limit) * 100)}%` }}
                ></div>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-primary to-accent-hover flex items-center justify-center text-white font-bold text-sm shadow-sm">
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
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}
    </div>
  );
}
