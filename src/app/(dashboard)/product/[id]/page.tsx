"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/mock-auth';
import { getProducts, getAnalysesByProduct } from '@/lib/mock-db';
import type { Product, AnalysisRecord } from '@/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function ProductDetailPage() {
  const { user } = useAuth();
  const { id } = useParams() as { id: string };
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && id) {
      const prods = getProducts(user.id);
      const foundProduct = prods.find(p => p.id === id);
      
      if (foundProduct) {
        setProduct(foundProduct);
        const productAnalyses = getAnalysesByProduct(user.id, id);
        // Sort by date desc
        productAnalyses.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setAnalyses(productAnalyses);
      } else {
        router.push('/dashboard');
      }
      setLoading(false);
    }
  }, [user, id, router]);

  if (loading) {
    return <div className="p-12 text-center text-text-secondary">Cargando detalles del producto...</div>;
  }

  if (!product) {
    return null;
  }

  // Calculate averaged scores across all analyses of this product
  const getAverageScores = () => {
    if (analyses.length === 0) return { satisfaccion: 0, calidad: 0, logistica: 0, atencion: 0 };
    let sat = 0, cal = 0, log = 0, ate = 0;
    analyses.forEach(a => {
      sat += Number(a.result?.scores?.satisfaccion) || 0;
      cal += Number(a.result?.scores?.calidad_producto) || 0;
      log += Number(a.result?.scores?.logistica) || 0;
      ate += Number(a.result?.scores?.atencion_cliente) || 0;
    });
    return {
      satisfaccion: Number((sat / analyses.length).toFixed(1)),
      calidad: Number((cal / analyses.length).toFixed(1)),
      logistica: Number((log / analyses.length).toFixed(1)),
      atencion: Number((ate / analyses.length).toFixed(1)),
    };
  };

  const avgScores = getAverageScores();

  // Combine actions from all analyses, sorted by priority
  const getCombinedActions = () => {
    const actions: { prioridad: 'Alta' | 'Media' | 'Baja'; accion: string; impacto: string; source: string }[] = [];
    analyses.forEach(a => {
      a.result.acciones_recomendadas.forEach(act => {
        actions.push({
          ...act,
          source: a.title
        });
      });
    });
    // Sort: Alta -> Media -> Baja
    const priorityWeight = { Alta: 3, Media: 2, Baja: 1 };
    return actions.sort((a, b) => priorityWeight[b.prioridad] - priorityWeight[a.prioridad]).slice(0, 5);
  };

  const combinedActions = getCombinedActions();

  // Combine points fortes and criticos
  const getCombinedPoints = () => {
    const fortes = new Set<string>();
    const criticos = new Set<string>();
    analyses.forEach(a => {
      a.result.puntos_fuertes.forEach(p => fortes.add(p));
      a.result.puntos_criticos.forEach(p => criticos.add(p));
    });
    return {
      fortes: Array.from(fortes).slice(0, 4),
      criticos: Array.from(criticos).slice(0, 4),
    };
  };

  const points = getCombinedPoints();

  // Prepare trend data for Recharts
  const getTrendData = () => {
    // Collect all chronological analyses
    const sortedChronological = [...analyses].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    return sortedChronological.map(a => ({
      date: new Date(a.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }),
      NPS: Number(a.nps) || 0,
      Satisfaccion: Number(a.result?.scores?.satisfaccion) || 0,
      Calidad: Number(a.result?.scores?.calidad_producto) || 0,
    }));
  };

  const trendData = getTrendData();

  const renderScoreGauge = (label: string, score: number) => {
    const percentage = (score / 10) * 100;
    const gradientColor = score >= 7 ? '#16A34A' : score >= 5 ? '#D97706' : '#DC2626';
    
    return (
      <div className="card p-6 bg-bg-card border border-border flex flex-col items-center justify-center relative shadow-sm">
        <h3 className="text-text-secondary text-sm font-semibold mb-4 text-center h-5">{label}</h3>
        <div className="relative w-20 h-20 flex items-center justify-center mb-2">
          <div className="absolute inset-0 rounded-full" style={{
            background: `conic-gradient(${gradientColor} ${percentage}%, transparent ${percentage}%)`,
            maskImage: 'radial-gradient(transparent 58%, black 58%)',
            WebkitMaskImage: 'radial-gradient(transparent 58%, black 58%)'
          }}></div>
          <div className="absolute inset-0 rounded-full border-4 border-bg-secondary"></div>
          <span className="text-xl font-bold text-text-primary font-mono">{score.toFixed(1)}</span>
        </div>
        <span className="text-xs text-text-secondary">/ 10</span>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
      {/* Header & Back Action */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <Link href="/dashboard" className="text-sm font-semibold text-accent-primary hover:underline flex items-center gap-1 mb-2">
            ← Volver al Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-4xl bg-bg-secondary p-2 rounded-2xl">
              {product.thumbnail_emoji || '📦'}
            </span>
            <div>
              <h1 className="text-3xl font-bold text-text-primary">{product.name}</h1>
              <p className="text-sm text-text-secondary">
                Total de {product.total_reviews} reseñas analizadas en {product.total_analyses} reportes
              </p>
            </div>
          </div>
        </div>
        <Link href={`/analyze?product=${encodeURIComponent(product.name)}`} className="px-5 py-3 bg-accent-primary hover:bg-accent-hover text-white font-semibold rounded-xl transition shadow-sm text-sm">
          🔬 Analizar Nuevas Reseñas
        </Link>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* NPS Gauge */}
        <div className="card p-6 bg-bg-card border border-border flex flex-col items-center justify-center shadow-sm">
          <h3 className="text-text-secondary text-sm font-semibold mb-4 text-center h-5">NPS Promedio</h3>
          <div className={`text-4xl font-extrabold font-mono mb-2 ${
            (Number(product.avg_nps) || 0) >= 50 ? 'text-success' : (Number(product.avg_nps) || 0) > 0 ? 'text-warning' : 'text-danger'
          }`}>
            {(Number(product.avg_nps) || 0) > 0 ? `+${Number(product.avg_nps) || 0}` : (Number(product.avg_nps) || 0)}
          </div>
          <span className="text-xs text-text-secondary">Escala -100 a +100</span>
        </div>

        {/* Satisfaccion Gauge */}
        {renderScoreGauge('Satisfacción', avgScores.satisfaccion)}
        {/* Calidad Gauge */}
        {renderScoreGauge('Calidad Producto', avgScores.calidad)}
        {/* Logistica Gauge */}
        {renderScoreGauge('Logística', avgScores.logistica)}
        {/* Atencion Gauge */}
        {renderScoreGauge('Atención Cliente', avgScores.atencion)}
      </div>

      {/* Graphs & Trends */}
      {trendData.length > 1 && (
        <div className="card p-6 bg-bg-card border border-border shadow-sm">
          <h2 className="text-lg font-bold text-text-primary mb-4">Tendencia Histórica</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="date" stroke="var(--color-text-secondary)" fontSize={12} />
                <YAxis stroke="var(--color-text-secondary)" fontSize={12} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="NPS" stroke="var(--color-accent-primary)" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="Satisfaccion" stroke="var(--color-accent-blue)" strokeWidth={2} name="Satisfacción (x10)" />
                <Line type="monotone" dataKey="Calidad" stroke="var(--color-accent-teal)" strokeWidth={2} name="Calidad (x10)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Strengths & Critical Points */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Puntos Fuertes */}
        <div className="card p-6 bg-bg-card border border-border shadow-sm">
          <h2 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
            <span className="text-success text-xl">✓</span> Puntos Fuertes Consolidados
          </h2>
          {points.fortes.length > 0 ? (
            <ul className="space-y-3">
              {points.fortes.map((p, i) => (
                <li key={i} className="flex gap-3 text-sm text-text-secondary">
                  <span className="text-success font-bold">✦</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-text-secondary">Aún no hay suficientes datos para determinar puntos fuertes.</p>
          )}
        </div>

        {/* Puntos Críticos */}
        <div className="card p-6 bg-bg-card border border-border shadow-sm">
          <h2 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
            <span className="text-danger text-xl">⚠️</span> Puntos Críticos Consolidados
          </h2>
          {points.criticos.length > 0 ? (
            <ul className="space-y-3">
              {points.criticos.map((p, i) => (
                <li key={i} className="flex gap-3 text-sm text-text-secondary">
                  <span className="text-danger font-bold">✦</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-text-secondary">Aún no hay suficientes datos para determinar puntos críticos.</p>
          )}
        </div>
      </div>

      {/* Recommended Actions */}
      <div className="card p-6 bg-bg-card border border-border shadow-sm">
        <h2 className="text-lg font-bold text-text-primary mb-4">Acciones Recomendadas Priorizadas</h2>
        {combinedActions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-secondary text-text-secondary text-xs font-semibold uppercase tracking-wider">
                  <th className="p-3 rounded-l-lg">Prioridad</th>
                  <th className="p-3">Acción Recomendada</th>
                  <th className="p-3">Impacto Estimado</th>
                  <th className="p-3 rounded-r-lg">Fuente</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {combinedActions.map((act, i) => (
                  <tr key={i} className="hover:bg-bg-hover transition">
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                        act.prioridad === 'Alta' ? 'bg-red-50 text-danger' :
                        act.prioridad === 'Media' ? 'bg-yellow-50 text-warning' :
                        'bg-blue-50 text-accent-blue'
                      }`}>
                        {act.prioridad}
                      </span>
                    </td>
                    <td className="p-3 font-medium text-text-primary">{act.accion}</td>
                    <td className="p-3 text-text-secondary">{act.impacto}</td>
                    <td className="p-3 text-xs text-text-secondary italic line-clamp-1">{act.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-text-secondary">Aún no hay acciones recomendadas para este producto.</p>
        )}
      </div>

      {/* History of Analyses */}
      <div className="card p-6 bg-bg-card border border-border shadow-sm">
        <h2 className="text-lg font-bold text-text-primary mb-4">Historial de Reportes de Análisis</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-bg-secondary text-text-secondary text-xs font-semibold uppercase tracking-wider">
                <th className="p-3 rounded-l-lg">Fecha</th>
                <th className="p-3">Título del Reporte</th>
                <th className="p-3">Reseñas</th>
                <th className="p-3">Sentimiento</th>
                <th className="p-3">NPS</th>
                <th className="p-3 rounded-r-lg text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {analyses.map((rec) => (
                <tr key={rec.id} className="hover:bg-bg-hover transition-colors">
                  <td className="p-3 text-text-secondary">
                    {new Date(rec.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="p-3 font-semibold text-text-primary">{rec.title}</td>
                  <td className="p-3 font-mono text-text-secondary">{rec.review_count}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      rec.sentiment === 'Positivo' ? 'bg-green-50 text-success border border-green-200' :
                      rec.sentiment === 'Negativo' ? 'bg-red-50 text-danger border border-red-200' :
                      'bg-yellow-50 text-warning border border-yellow-200'
                    }`}>
                      {rec.sentiment}
                    </span>
                  </td>
                  <td className="p-3 font-mono font-bold">
                    <span className={rec.nps >= 50 ? 'text-success' : rec.nps > 0 ? 'text-warning' : 'text-danger'}>
                      {rec.nps > 0 ? `+${rec.nps}` : rec.nps}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <Link href={`/analyze?view=${rec.id}`} className="text-xs bg-bg-secondary hover:bg-accent-primary hover:text-white px-3 py-1.5 rounded-lg border border-border transition font-semibold">
                      Ver Reporte
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
