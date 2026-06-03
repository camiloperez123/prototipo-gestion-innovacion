"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/mock-auth';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const router = useRouter();

  const getPasswordStrength = () => {
    if (password.length === 0) return { width: '0%', color: 'bg-transparent' };
    if (password.length < 6) return { width: '33%', color: 'bg-red-500' };
    if (password.length < 10) return { width: '66%', color: 'bg-yellow-500' };
    return { width: '100%', color: 'bg-green-500' };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const success = await register(email, password, name);
      if (success) {
        router.push('/dashboard');
      } else {
        setError('El correo ya está registrado.');
        setLoading(false);
      }
    } catch (err) {
      setError('Ocurrió un error al crear la cuenta.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="orb orb-violet w-[400px] h-[400px] top-[-100px] right-[-100px]"></div>
      <div className="orb orb-pink w-[500px] h-[500px] bottom-[-150px] left-[-150px]"></div>

      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6 hover:opacity-80 transition">
            <span className="text-2xl font-bold gradient-text">ReviewLens</span>
            <span className="text-xl">✨</span>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">Crea tu Cuenta</h1>
          <p className="text-[#8888a0]">Empieza a analizar reseñas con IA hoy mismo</p>
        </div>

        <div className="glass bg-[#141420]/80 rounded-2xl p-8 border border-white/10 shadow-2xl">
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#8888a0] mb-2">Nombre Completo</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-[#555570]">👤</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-dark pl-10"
                  placeholder="Tu Nombre"
                />
              </div>
            </div>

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
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-dark pl-10"
                  placeholder="••••••••"
                />
              </div>
              <div className="mt-2 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${getPasswordStrength().color}`} 
                  style={{ width: getPasswordStrength().width }}
                ></div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#8888a0] mb-2">Confirmar Contraseña</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-[#555570]">🔐</span>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-dark pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn-gradient w-full py-3 mt-6 flex justify-center items-center"
            >
              {loading ? (
                <span className="animate-spin inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full"></span>
              ) : (
                "Crear Cuenta Gratis"
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <p className="text-[#8888a0]">
              ¿Ya tienes cuenta? <Link href="/login" className="gradient-text font-medium hover:underline">Inicia Sesión</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
