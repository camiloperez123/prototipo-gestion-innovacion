"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/mock-auth';
import { getAnalysisById, saveAnalysis, getUserProfile } from '@/lib/mock-db';
import type { AnalysisResult } from '@/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function AnalyzePageContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const viewId = searchParams.get('view');
  
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');
  
  // Calculate reviews count from input
  const detectedReviews = inputText.split(/\n\s*\n/).filter(r => r.trim().length > 0).length;

  useEffect(() => {
    if (viewId) {
      const record = getAnalysisById(viewId);
      if (record) {
        setResult(record.result);
      }
    }
  }, [viewId]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const extractedReviews: string[] = [];

        const extractStrings = (obj: any) => {
          if (Array.isArray(obj)) {
            obj.forEach(extractStrings);
          } else if (typeof obj === 'object' && obj !== null) {
            const textKeys = ['text', 'content', 'comment', 'review', 'snippet', 'body', 'comentario', 'reseña', 'description'];
            let foundText = false;
            for (const key of textKeys) {
              if (obj[key] && typeof obj[key] === 'string' && obj[key].length > 5) {
                extractedReviews.push(obj[key].trim());
                foundText = true;
                break;
              }
            }
            if (!foundText) {
               Object.values(obj).forEach(extractStrings);
            }
          } else if (typeof obj === 'string' && obj.length > 10) {
             // Handle simple array of strings if it happens
          }
        };

        extractStrings(json);

        // Also check if json is just a flat array of strings
        if (Array.isArray(json) && typeof json[0] === 'string') {
           json.forEach(str => {
             if (typeof str === 'string' && str.length > 5) extractedReviews.push(str.trim());
           });
        }
        
        if (extractedReviews.length === 0) {
          setError('No se detectaron reseñas en el JSON. Asegúrate de que contiene campos como "text", "comment", "comentario", etc.');
        } else {
          setInputText(prev => prev + (prev ? '\n\n' : '') + extractedReviews.join('\n\n'));
          setError('');
        }
      } catch (err) {
        setError('El archivo no es un JSON válido');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAnalyze = async () => {
    if (detectedReviews === 0) return;
    
    if (detectedReviews > 1000) {
      setError('El límite máximo es de 1000 reseñas por análisis.');
      return;
    }
    
    // Limits removed as requested (up to 1000)

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviews: inputText })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Error al procesar el análisis');
      }

      const data: AnalysisResult = await res.json();
      setResult(data);
      
      // Save to mock DB
      if (user) {
        const titleMatch = inputText.substring(0, 30).trim();
        const title = `Análisis - ${titleMatch}...`;
        saveAnalysis(user.id, title, data, detectedReviews);
      }
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };

  const renderGauge = (label: string, score: number, colorClass: string) => {
    const percentage = (score / 10) * 100;
    const gradientColor = score >= 7 ? '#22c55e' : score >= 5 ? '#f59e0b' : '#ef4444';
    
    return (
      <div className="glass bg-[#141420]/80 rounded-2xl p-6 border border-white/5 flex flex-col items-center justify-center relative group">
        <h3 className="text-[#8888a0] text-sm font-medium mb-4 text-center h-10">{label}</h3>
        <div className="relative w-24 h-24 flex items-center justify-center mb-2">
          <div className="absolute inset-0 rounded-full" style={{
            background: `conic-gradient(${gradientColor} ${percentage}%, transparent ${percentage}%)`,
            maskImage: 'radial-gradient(transparent 55%, black 55%)',
            WebkitMaskImage: 'radial-gradient(transparent 55%, black 55%)'
          }}></div>
          <div className="absolute inset-0 rounded-full border-4 border-white/5"></div>
          <span className="text-2xl font-mono font-bold text-white">{score.toFixed(1)}</span>
        </div>
        <span className="text-xs text-[#555570]">/ 10</span>
      </div>
    );
  };

  if (result) {
    // === RESULTS MODE ===
    return (
      <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up pb-20">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => setResult(null)}
            className="flex items-center gap-2 text-[#8888a0] hover:text-white transition"
          >
            <span>←</span> Volver a Nuevo Análisis
          </button>
          <div className="flex gap-4">
            <button className="btn-outline flex items-center gap-2 py-2 text-sm">
              <span>📥</span> Exportar PDF
            </button>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="glass bg-[#141420]/90 rounded-2xl border-t-4 border-t-[#7c3aed] p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-20 text-8xl pointer-events-none">✨</div>
          <h2 className="text-2xl font-bold mb-6 text-white">Resumen Ejecutivo</h2>
          
          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
            <p className="text-lg text-[#f0f0f5] leading-relaxed max-w-3xl">
              {result.resumen_ejecutivo}
            </p>
            
            <div className="flex gap-6 items-center shrink-0">
              <div className="text-center">
                <div className="text-sm text-[#8888a0] mb-2 uppercase tracking-wider font-bold">Sentimiento</div>
                <div className={`px-4 py-2 rounded-xl border text-lg font-bold ${
                  result.sentiment_global === 'Positivo' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                  result.sentiment_global === 'Negativo' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                  result.sentiment_global === 'Mixto' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                  'bg-gray-500/20 text-gray-400 border-gray-500/30'
                }`}>
                  {result.sentiment_global}
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-sm text-[#8888a0] mb-2 uppercase tracking-wider font-bold">NPS Estimado</div>
                <div className={`text-4xl font-mono font-bold ${
                  result.nps_estimado >= 50 ? 'text-green-400' : 
                  result.nps_estimado > 0 ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {result.nps_estimado > 0 ? `+${result.nps_estimado}` : result.nps_estimado}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scores Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {renderGauge('Satisfacción General', result.scores?.satisfaccion || 0, 'text-green-400')}
          {renderGauge('Calidad del Producto', result.scores?.calidad_producto || 0, 'text-blue-400')}
          {renderGauge('Logística y Envío', result.scores?.logistica || 0, 'text-yellow-400')}
          {renderGauge('Atención al Cliente', result.scores?.atencion_cliente || 0, 'text-purple-400')}
        </div>

        {/* Distribution & NPS Meter */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass bg-[#141420]/80 rounded-2xl p-8 border border-white/5">
            <h3 className="text-xl font-bold mb-8 text-white">Distribución de Sentimiento</h3>
            <div className="flex items-center justify-around">
              <div className="relative w-40 h-40">
                <div className="absolute inset-0 rounded-full" style={{
                  background: `conic-gradient(
                    #22c55e 0% ${((result.distribucion_sentimiento?.positivas || 0) / (result.total_reseñas || 1)) * 100}%, 
                    #ef4444 ${((result.distribucion_sentimiento?.positivas || 0) / (result.total_reseñas || 1)) * 100}% ${((result.distribucion_sentimiento?.positivas || 0) + (result.distribucion_sentimiento?.negativas || 0)) / (result.total_reseñas || 1) * 100}%, 
                    #8888a0 ${((result.distribucion_sentimiento?.positivas || 0) + (result.distribucion_sentimiento?.negativas || 0)) / (result.total_reseñas || 1) * 100}% 100%
                  )`,
                  maskImage: 'radial-gradient(transparent 60%, black 60%)',
                  WebkitMaskImage: 'radial-gradient(transparent 60%, black 60%)'
                }}></div>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-mono font-bold text-white">{result.total_reseñas || 0}</span>
                  <span className="text-xs text-[#8888a0]">Reseñas</span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full bg-green-500"></div>
                  <span className="text-[#f0f0f5]">Positivas</span>
                  <span className="font-mono text-[#8888a0] ml-auto">{result.distribucion_sentimiento?.positivas || 0}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full bg-red-500"></div>
                  <span className="text-[#f0f0f5]">Negativas</span>
                  <span className="font-mono text-[#8888a0] ml-auto">{result.distribucion_sentimiento?.negativas || 0}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full bg-[#8888a0]"></div>
                  <span className="text-[#f0f0f5]">Neutras</span>
                  <span className="font-mono text-[#8888a0] ml-auto">{result.distribucion_sentimiento?.neutras || 0}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="glass bg-[#141420]/80 rounded-2xl p-8 border border-white/5 flex flex-col justify-center">
            <h3 className="text-xl font-bold mb-8 text-white">Medidor NPS</h3>
            <div className="relative pt-8 pb-4">
              <div className="h-4 w-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full relative">
                {/* Marker */}
                <div 
                  className="absolute top-1/2 -translate-y-1/2 w-6 h-10 bg-white border-2 border-[#141420] rounded shadow-lg transform -translate-x-1/2 transition-all duration-1000"
                  style={{ left: `${((result.nps_estimado || 0) + 100) / 2}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-[#8888a0] mt-4 font-mono">
                <span>-100</span>
                <span>0</span>
                <span>+100</span>
              </div>
            </div>
            <p className="text-center text-[#8888a0] mt-4 text-sm">
              Score calculado basado en el tono real de las reseñas.
            </p>
          </div>
        </div>

        {/* Strengths and Weaknesses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass bg-[#141420]/80 rounded-2xl p-8 border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>
            <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
              <span>✅</span> Puntos Fuertes
            </h3>
            <ul className="space-y-4">
              {(result.puntos_fuertes || []).map((punto, i) => (
                <li key={i} className="flex gap-3 text-[#f0f0f5] bg-white/5 p-4 rounded-xl border border-white/5">
                  <span className="text-green-400 shrink-0">✓</span>
                  <span>{punto}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="glass bg-[#141420]/80 rounded-2xl p-8 border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
            <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
              <span>❌</span> Puntos Críticos
            </h3>
            <ul className="space-y-4">
              {(result.puntos_criticos || []).map((punto, i) => (
                <li key={i} className="flex gap-3 text-[#f0f0f5] bg-white/5 p-4 rounded-xl border border-white/5">
                  <span className="text-red-400 shrink-0">✗</span>
                  <span>{punto}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Time Trend Chart */}
        {result.tendencia_tiempo && (
          <div className="glass bg-[#141420]/80 rounded-2xl p-8 border border-white/5">
            <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
              <span>📈</span> Tendencia en el Tiempo
            </h3>
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.tendencia_tiempo} margin={{ top: 5, right: 30, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="fecha" stroke="#8888a0" tick={{ fill: '#8888a0' }} />
                  <YAxis stroke="#8888a0" tick={{ fill: '#8888a0' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#141420', borderColor: '#ffffff20', color: '#fff', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Line type="monotone" dataKey="positivas" stroke="#22c55e" strokeWidth={3} name="Positivas" activeDot={{ r: 8 }} />
                  <Line type="monotone" dataKey="negativas" stroke="#ef4444" strokeWidth={3} name="Negativas" activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Actions List */}
        <div className="glass bg-[#141420]/80 rounded-2xl p-8 border border-white/5">
          <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
            <span>🎯</span> Acciones Recomendadas
          </h3>
          <div className="space-y-4">
            {(result.acciones_recomendadas || []).map((accion, i) => (
              <div key={i} className="bg-white/5 rounded-xl p-5 border border-white/5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between group hover:bg-white/10 transition">
                <div className="flex items-start gap-4">
                  <div className={`shrink-0 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                    accion.prioridad === 'Alta' ? 'bg-red-500/20 text-red-400' :
                    accion.prioridad === 'Media' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {accion.prioridad}
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-lg mb-1">{accion.accion}</h4>
                    <p className="text-[#8888a0] text-sm">{accion.impacto}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Keywords */}
        <div className="glass bg-[#141420]/80 rounded-2xl p-8 border border-white/5 mb-8">
          <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
            <span>🔍</span> Palabras Clave Frecuentes
          </h3>
          <div className="flex flex-wrap gap-3">
            {(result.palabras_clave || []).map((kw, i) => {
              // Calculate size based on frequency relative to max frequency
              const maxFreq = Math.max(...(result.palabras_clave || []).map(k => k.frecuencia), 1);
              const relativeSize = Math.max(0.7, ((kw.frecuencia || 1) / maxFreq) * 1.5);
              
              const colorClass = 
                kw.tipo === 'positiva' ? 'text-green-400 bg-green-400/10 border border-green-400/20' :
                kw.tipo === 'negativa' ? 'text-red-400 bg-red-400/10 border border-red-400/20' :
                'text-[#8888a0] bg-white/5 border border-white/10';

              return (
                <span 
                  key={i} 
                  className={`rounded-full px-4 py-2 transition-transform hover:scale-110 cursor-default ${colorClass}`}
                  style={{ fontSize: `${relativeSize}rem` }}
                  title={`Mencionada ${kw.frecuencia} veces`}
                >
                  {kw.palabra}
                </span>
              );
            })}
          </div>
        </div>

      </div>
    );
  }

  // === INPUT MODE ===
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="text-3xl font-bold text-white mb-3">Nuevo Análisis de Reseñas</h1>
        <p className="text-[#8888a0]">
          Pega las reseñas de tus clientes separadas por al menos una línea en blanco. Nuestra IA extraerá insights accionables al instante.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
          ⚠️ {error}
        </div>
      )}

      <div className="glass bg-[#141420]/80 rounded-3xl p-2 border border-white/10 glow">
        <div className="bg-[#0a0a14] rounded-2xl overflow-hidden relative">
          
          {loading && (
            <div className="absolute inset-0 bg-[#0a0a14]/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
              <div className="w-16 h-16 border-4 border-[#7c3aed]/30 border-t-[#06b6d4] rounded-full animate-spin mb-6"></div>
              <h3 className="text-xl font-bold text-white mb-2">Analizando Reseñas...</h3>
              <p className="text-[#8888a0] text-sm animate-pulse">Llama 3.1 procesando lenguaje natural</p>
            </div>
          )}

          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
            className="w-full min-h-[400px] bg-transparent text-[#f0f0f5] p-6 resize-y outline-none focus:ring-0 text-lg leading-relaxed placeholder:text-[#555570]"
            placeholder="Pega aquí las reseñas de tus clientes...&#10;&#10;Ejemplo:&#10;Excelente producto, llegó antes de lo esperado. La calidad es increíble.&#10;&#10;Mal servicio, tardó 3 semanas en llegar y venía dañado. No recomiendo.&#10;&#10;Buena relación calidad-precio. El empaque podría mejorar pero el producto cumple."
          ></textarea>
          
          <div className="bg-[#141420] border-t border-white/5 p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="text-[#8888a0] text-sm">
                <span className="font-mono text-[#06b6d4] font-bold text-lg mr-2">{detectedReviews}</span> 
                reseñas detectadas
              </div>
              <label className="cursor-pointer text-sm bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-lg text-white transition flex items-center gap-2">
                <span>📁</span> Cargar JSON
                <input type="file" accept=".json" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
            
            <button 
              onClick={handleAnalyze}
              disabled={detectedReviews === 0 || loading}
              className={`btn-gradient py-3 px-8 text-lg ${detectedReviews === 0 ? 'opacity-50 cursor-not-allowed filter grayscale' : ''}`}
            >
              <span>✨</span> Analizar con IA
            </button>
          </div>
        </div>
      </div>

      <div className="text-center">
        <p className="text-sm text-[#555570]">
          Has usado <span className="text-white font-bold">{user?.analyses_count}</span> de <span className="text-white font-bold">{(user?.analyses_limit || 0) > 900000 ? '∞' : user?.analyses_limit}</span> análisis este mes.
        </p>
      </div>
    </div>
  );
}

// Wrapper para Suspense
export default function AnalyzePage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-[#8888a0]">Cargando...</div>}>
      <AnalyzePageContent />
    </Suspense>
  );
}
