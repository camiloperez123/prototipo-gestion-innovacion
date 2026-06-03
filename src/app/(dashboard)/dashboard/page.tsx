"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/mock-auth';
import { getAnalyses } from '@/lib/mock-db';
import type { AnalysisRecord } from '@/types';

export default function DashboardPage() {
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const records = getAnalyses(user.id);
      // Sort by date desc
      records.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setAnalyses(records);
      setLoading(false);
    }
  }, [user]);

  const calcAverageNps = () => {
    if (analyses.length === 0) return 0;
    const sum = analyses.reduce((acc, curr) => acc + curr.nps, 0);
    return Math.round(sum / analyses.length);
  };

  const getPredominantSentiment = () => {
    if (analyses.length === 0) return 'N/A';
    const counts: Record<string, number> = { Positivo: 0, Negativo: 0, Mixto: 0, Neutral: 0 };
    analyses.forEach(a => { counts[a.sentiment] = (counts[a.sentiment] || 0) + 1; });
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
  };

  const avgNps = calcAverageNps();
  const sentiment = getPredominantSentiment();

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
      {/* Welcome & Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Hola, {user?.name.split(' ')[0]} 👋</h1>
          <p className="text-[#8888a0]">Aquí está el resumen de tus análisis de reseñas.</p>
        </div>
        <Link href="/analyze" className="btn-gradient">
          <span className="mr-2">🔬</span> Nuevo Análisis
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1 */}
        <div className="glass bg-[#141420]/80 rounded-2xl p-6 border border-white/5 hover:border-white/10 transition">
          <div className="flex items-center gap-3 mb-4 text-[#8888a0]">
            <span className="text-xl">📊</span>
            <span className="font-medium text-sm">Total Análisis</span>
          </div>
          <div className="text-4xl font-mono font-bold text-white">{user?.analyses_count}</div>
        </div>

        {/* Stat 2 */}
        <div className="glass bg-[#141420]/80 rounded-2xl p-6 border border-white/5 hover:border-white/10 transition">
          <div className="flex items-center gap-3 mb-4 text-[#8888a0]">
            <span className="text-xl">📈</span>
            <span className="font-medium text-sm">NPS Promedio</span>
          </div>
          <div className={`text-4xl font-mono font-bold ${
            avgNps >= 50 ? 'text-green-400' : avgNps > 0 ? 'text-yellow-400' : analyses.length === 0 ? 'text-white' : 'text-red-400'
          }`}>
            {analyses.length > 0 ? (avgNps > 0 ? `+${avgNps}` : avgNps) : '-'}
          </div>
        </div>

        {/* Stat 3 */}
        <div className="glass bg-[#141420]/80 rounded-2xl p-6 border border-white/5 hover:border-white/10 transition">
          <div className="flex items-center gap-3 mb-4 text-[#8888a0]">
            <span className="text-xl">
              {sentiment === 'Positivo' ? '😊' : sentiment === 'Negativo' ? '😟' : sentiment === 'Mixto' ? '🤔' : '😐'}
            </span>
            <span className="font-medium text-sm">Sentimiento Global</span>
          </div>
          <div className={`text-2xl font-bold mt-2 ${
            sentiment === 'Positivo' ? 'text-green-400' : sentiment === 'Negativo' ? 'text-red-400' : 'text-yellow-400'
          }`}>
            {sentiment}
          </div>
        </div>

        {/* Stat 4 */}
        <div className="glass bg-[#141420]/80 rounded-2xl p-6 border border-white/5 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-[#7c3aed]/10 to-[#06b6d4]/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4 text-[#8888a0]">
              <span className="text-xl">💎</span>
              <span className="font-medium text-sm">Plan Actual</span>
            </div>
            <div className="text-2xl font-bold text-white capitalize mb-2">{user?.plan}</div>
            {(user?.plan === 'free' || user?.plan === 'starter') && (
              <a href="#upgrade" className="text-sm gradient-text font-medium hover:underline">Mejorar Plan →</a>
            )}
          </div>
        </div>
      </div>

      {/* History Table */}
      <div id="historial" className="glass bg-[#141420]/60 rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Análisis Recientes</h2>
        </div>
        
        {loading ? (
          <div className="p-12 text-center text-[#8888a0]">Cargando historial...</div>
        ) : analyses.length === 0 ? (
          <div className="p-16 text-center">
            <div className="text-5xl mb-4">📭</div>
            <h3 className="text-xl font-semibold text-white mb-2">Aún no tienes análisis</h3>
            <p className="text-[#8888a0] mb-6">Analiza tu primer lote de reseñas para ver los resultados aquí.</p>
            <Link href="/analyze" className="btn-gradient inline-block">Comenzar un Análisis</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-[#8888a0] text-sm uppercase tracking-wider">
                  <th className="p-4 font-medium">Fecha</th>
                  <th className="p-4 font-medium">Título</th>
                  <th className="p-4 font-medium">Reseñas</th>
                  <th className="p-4 font-medium">Sentimiento</th>
                  <th className="p-4 font-medium">NPS</th>
                  <th className="p-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {analyses.map((record) => (
                  <tr key={record.id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4 text-sm text-[#8888a0]">
                      {new Date(record.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="p-4 font-medium text-white">{record.title}</td>
                    <td className="p-4 text-[#8888a0] font-mono">{record.review_count}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        record.sentiment === 'Positivo' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                        record.sentiment === 'Negativo' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                        record.sentiment === 'Mixto' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                        'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                      }`}>
                        {record.sentiment}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`font-mono font-bold ${
                        record.nps >= 50 ? 'text-green-400' : record.nps > 0 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {record.nps > 0 ? `+${record.nps}` : record.nps}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Link 
                        href={`/analyze?view=${record.id}`}
                        className="text-sm bg-white/10 hover:bg-[#7c3aed] hover:text-white text-[#f0f0f5] px-3 py-2 rounded-lg transition"
                      >
                        Ver Reporte
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
