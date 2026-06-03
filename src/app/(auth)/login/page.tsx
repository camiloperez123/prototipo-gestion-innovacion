"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/mock-auth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const success = await login(email, password);
      if (success) {
        router.push('/dashboard');
      } else {
        setError('Credenciales inválidas. Intenta de nuevo.');
        setLoading(false);
      }
    } catch (err) {
      setError('Ocurrió un error al iniciar sesión.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="orb orb-violet w-[400px] h-[400px] top-[-100px] left-[-100px]"></div>
      <div className="orb orb-cyan w-[500px] h-[500px] bottom-[-150px] right-[-150px]"></div>

      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6 hover:opacity-80 transition">
            <span className="text-2xl font-bold gradient-text">ReviewLens</span>
            <span className="text-xl">✨</span>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">Bienvenido de Vuelta</h1>
          <p className="text-[#8888a0]">Inicia sesión en tu cuenta</p>
        </div>

        <div className="glass bg-[#141420]/80 rounded-2xl p-8 border border-white/10 shadow-2xl">
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#8888a0] mb-2">Correo Electrónico</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-[#555570]">✉️</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-dark pl-10"
                  placeholder="ejemplo@empresa.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#8888a0] mb-2">Contraseña</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-[#555570]">🔒</span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-dark pl-10 pr-10"
                  placeholder="••••••••"
                />
                <button 
                  type="button" 
                  className="absolute right-3 top-3 text-[#555570] hover:text-[#8888a0]"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "👁️‍🗨️" : "👁️"}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-[#8888a0] cursor-pointer">
                <input type="checkbox" className="rounded border-white/20 bg-white/5 text-[#7c3aed] focus:ring-[#7c3aed]" />
                Recordar sesión
              </label>
              <a href="#" className="text-[#06b6d4] hover:underline">¿Olvidaste tu contraseña?</a>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn-gradient w-full py-3 mt-4 flex justify-center items-center"
            >
              {loading ? (
                <span className="animate-spin inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full"></span>
              ) : (
                "Iniciar Sesión"
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <p className="text-[#8888a0] mb-4">
              ¿No tienes cuenta? <Link href="/register" className="gradient-text font-medium hover:underline">Regístrate aquí</Link>
            </p>
            <div className="bg-white/5 rounded-lg p-3 inline-block border border-white/10">
              <p className="text-xs text-[#555570]">
                Demo Starter: demo@reviewlens.com / demo1234
                <br/>
                Demo Pro: pro@reviewlens.com / pro1234
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
