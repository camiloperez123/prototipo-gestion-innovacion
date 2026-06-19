"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/mock-auth';
import { getApiConfig, saveApiConfig } from '@/lib/mock-db';

type MLStatus = 'idle' | 'loading' | 'ok' | 'error';

interface MLDiagStep {
  label: string;
  status: MLStatus;
  message: string;
  data?: any;
}

export default function SettingsPage() {
  const { user } = useAuth();
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');

  // ML Diagnostico
  const [mlQuery, setMlQuery] = useState('arena sanitaria gatos');
  const [mlRunning, setMlRunning] = useState(false);
  const [mlSteps, setMlSteps] = useState<MLDiagStep[]>([]);

  useEffect(() => {
    if (user) {
      const config = getApiConfig(user.id);
      setApiKey(config.serpapi_key || '');
    }
  }, [user]);

  const handleSave = () => {
    if (!user) return;
    saveApiConfig(user.id, { serpapi_key: apiKey });
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 3000);
  };

  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      setTestStatus('error');
      setTestMessage('Por favor ingresa una API Key primero.');
      return;
    }
    setLoading(true);
    setTestStatus('idle');
    setTestMessage('');
    try {
      const res = await fetch('/api/google-reviews/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'café', apiKey })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'La petición falló.');
      }
      setTestStatus('success');
      setTestMessage('¡Conexión establecida con SerpApi con éxito!');
    } catch (error: any) {
      setTestStatus('error');
      setTestMessage(error.message || 'Error al conectar con la API. Verifica tu key.');
    } finally {
      setLoading(false);
    }
  };

  const updateStep = (idx: number, patch: Partial<MLDiagStep>) => {
    setMlSteps(prev => prev.map((s, i) => i === idx ? { ...s, ...patch } : s));
  };

  const runMLDiagnostic = async () => {
    setMlRunning(true);
    const steps: MLDiagStep[] = [
      { label: '1. Obtener token (Client Credentials)', status: 'loading', message: 'Solicitando token a ML OAuth...' },
      { label: '2. Búsqueda de productos', status: 'idle', message: 'Esperando...' },
      { label: '3. Obtener seller_id del primer resultado', status: 'idle', message: 'Esperando...' },
      { label: '4. Listar productos de la tienda', status: 'idle', message: 'Esperando...' },
    ];
    setMlSteps([...steps]);

    try {
      // PASO 1: Token
      const tokenRes = await fetch('/api/mercadolibre/app-token');
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        setMlSteps(prev => prev.map((s, i) => i === 0
          ? { ...s, status: 'error', message: tokenData.error || 'No se pudo obtener el token. Verifica ML_CLIENT_ID y ML_CLIENT_SECRET en .env.local' }
          : { ...s, status: 'error', message: 'Bloqueado por error anterior' }
        ));
        setMlRunning(false);
        return;
      }
      const token = tokenData.access_token;
      setMlSteps(prev => prev.map((s, i) => i === 0
        ? { ...s, status: 'ok', message: `Token obtenido. Expira en ${Math.round(tokenData.expires_in / 3600)}h`, data: { expires_in: tokenData.expires_in } }
        : i === 1 ? { ...s, status: 'loading', message: `Buscando "${mlQuery}"...` } : s
      ));

      // PASO 2: Búsqueda
      const searchRes = await fetch(
        `/api/mercadolibre/app-token`, // usamos proxy interno para no exponer token al cliente
      );
      // Llamamos directamente a ML desde el cliente con el token (es de lectura, no es sensible)
      const mlSearch = await fetch(
        `https://api.mercadolibre.com/sites/MLC/search?q=${encodeURIComponent(mlQuery)}&limit=3`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const searchData = await mlSearch.json();
      if (!mlSearch.ok || !searchData.results?.length) {
        setMlSteps(prev => prev.map((s, i) => i === 1
          ? { ...s, status: 'error', message: `Sin resultados (${mlSearch.status}): ${JSON.stringify(searchData).slice(0, 100)}` }
          : i > 1 ? { ...s, status: 'error', message: 'Bloqueado' } : s
        ));
        setMlRunning(false);
        return;
      }
      const firstResult = searchData.results[0];
      setMlSteps(prev => prev.map((s, i) => i === 1
        ? { ...s, status: 'ok', message: `${searchData.results.length} resultados. Primer ítem: "${firstResult.title}"`, data: { title: firstResult.title, id: firstResult.id } }
        : i === 2 ? { ...s, status: 'loading', message: 'Extrayendo seller_id...' } : s
      ));

      // PASO 3: seller_id
      const sellerId = firstResult.seller?.id || firstResult.seller_id;
      const sellerNick = firstResult.seller?.nickname || String(sellerId);
      if (!sellerId) {
        setMlSteps(prev => prev.map((s, i) => i === 2
          ? { ...s, status: 'error', message: 'No se encontró seller_id en el resultado' }
          : i > 2 ? { ...s, status: 'error', message: 'Bloqueado' } : s
        ));
        setMlRunning(false);
        return;
      }
      setMlSteps(prev => prev.map((s, i) => i === 2
        ? { ...s, status: 'ok', message: `Vendedor: ${sellerNick} (ID: ${sellerId})`, data: { sellerId, sellerNick } }
        : i === 3 ? { ...s, status: 'loading', message: `Buscando productos de ${sellerNick}...` } : s
      ));

      // PASO 4: productos de la tienda
      const storeRes = await fetch(
        `https://api.mercadolibre.com/sites/MLC/search?seller_id=${sellerId}&limit=5`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const storeData = await storeRes.json();
      if (!storeRes.ok) {
        setMlSteps(prev => prev.map((s, i) => i === 3
          ? { ...s, status: 'error', message: `Error ${storeRes.status}: ${JSON.stringify(storeData).slice(0, 100)}` }
          : s
        ));
      } else {
        const count = storeData.results?.length || 0;
        const titles = (storeData.results || []).slice(0, 3).map((r: any) => r.title).join(' | ');
        setMlSteps(prev => prev.map((s, i) => i === 3
          ? { ...s, status: 'ok', message: `${count} productos encontrados: ${titles}`, data: { count, results: storeData.results?.slice(0, 3) } }
          : s
        ));
      }
    } catch (e: any) {
      setMlSteps(prev => prev.map(s => s.status === 'loading' ? { ...s, status: 'error', message: e.message } : s));
    }
    setMlRunning(false);
  };

  const stepColor = (status: MLStatus) => {
    if (status === 'ok') return 'bg-green-50 border-green-200 text-green-800';
    if (status === 'error') return 'bg-red-50 border-red-200 text-red-800';
    if (status === 'loading') return 'bg-blue-50 border-blue-200 text-blue-800';
    return 'bg-bg-secondary border-border text-text-muted';
  };

  const stepIcon = (status: MLStatus) => {
    if (status === 'ok') return '✅';
    if (status === 'error') return '❌';
    if (status === 'loading') return '⏳';
    return '⬜';
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold text-text-primary mb-2">Configuración</h1>
        <p className="text-text-secondary">Administra tus llaves de API externas y conexiones.</p>
      </div>

      {/* MercadoLibre Diagnostico */}
      <div className="card p-8 bg-bg-card border border-border shadow-sm space-y-6">
        <div>
          <h2 className="text-xl font-bold text-text-primary mb-1 flex items-center gap-2">
            🛒 MercadoLibre API — Diagnóstico
          </h2>
          <p className="text-text-secondary text-sm">
            Prueba paso a paso si tu <code className="bg-bg-secondary px-1 rounded text-xs">ML_CLIENT_ID</code> y{' '}
            <code className="bg-bg-secondary px-1 rounded text-xs">ML_CLIENT_SECRET</code> están funcionando correctamente.
          </p>
        </div>

        <div className="flex gap-3">
          <input
            type="text"
            value={mlQuery}
            onChange={e => setMlQuery(e.target.value)}
            placeholder="Término de búsqueda de prueba..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-bg-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary"
          />
          <button
            onClick={runMLDiagnostic}
            disabled={mlRunning || !mlQuery.trim()}
            className="px-5 py-2.5 bg-accent-primary hover:bg-accent-hover text-white font-semibold rounded-xl text-sm transition disabled:opacity-50 flex items-center gap-2"
          >
            {mlRunning ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Probando...</>
            ) : 'Ejecutar Diagnóstico'}
          </button>
        </div>

        {mlSteps.length > 0 && (
          <div className="space-y-2">
            {mlSteps.map((step, i) => (
              <div key={i} className={`p-3 rounded-xl border text-sm ${stepColor(step.status)}`}>
                <div className="font-semibold">{stepIcon(step.status)} {step.label}</div>
                <div className="mt-0.5 text-xs opacity-80">{step.message}</div>
                {step.data && step.status === 'ok' && (
                  <pre className="mt-1 text-xs bg-black/5 rounded p-2 overflow-x-auto">
                    {JSON.stringify(step.data, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SerpApi */}
      <div className="card p-8 bg-bg-card border border-border shadow-sm space-y-6">
        <div>
          <h2 className="text-xl font-bold text-text-primary mb-2">Google Reviews API (SerpApi)</h2>
          <p className="text-text-secondary text-sm mb-4">
            Para descargar reseñas directamente desde Google Maps de cualquier negocio, necesitas configurar una llave de SerpApi.
            Puedes registrarte gratis en <a href="https://serpapi.com" target="_blank" rel="noopener noreferrer" className="text-accent-primary font-semibold hover:underline">serpapi.com</a> para obtener 250 búsquedas mensuales sin coste.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">SerpApi API Key</label>
            <div className="flex gap-4">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  if (saveStatus === 'saved') setSaveStatus('idle');
                }}
                placeholder="Ingresa tu serpapi_key de 64 caracteres..."
                className="flex-1 px-4 py-3 rounded-xl border border-border bg-bg-primary text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:border-transparent transition text-sm font-mono"
              />
              <button
                onClick={handleSave}
                className="px-6 py-3 bg-accent-primary hover:bg-accent-hover text-white font-semibold rounded-xl transition shadow-sm text-sm"
              >
                {saveStatus === 'saved' ? '¡Guardada! ✓' : 'Guardar'}
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              onClick={handleTestConnection}
              disabled={loading}
              className="px-5 py-2.5 bg-bg-secondary hover:bg-bg-hover text-text-primary border border-border font-medium rounded-xl transition text-sm flex items-center gap-2 justify-center"
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-text-secondary/30 border-t-text-secondary rounded-full animate-spin" />Probando...</>
              ) : 'Probar Conexión SerpApi'}
            </button>

            {testStatus !== 'idle' && (
              <div className={`px-4 py-3 rounded-xl text-sm flex-1 border ${
                testStatus === 'success' ? 'bg-green-50 text-success border-green-200' : 'bg-red-50 text-danger border-red-200'
              }`}>
                {testStatus === 'success' ? '🟢' : '🔴'} {testMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card p-6 bg-bg-secondary border border-border shadow-sm">
        <h3 className="text-sm font-bold text-text-primary mb-2">¿Cómo funciona la API?</h3>
        <ul className="list-disc pl-5 text-sm text-text-secondary space-y-2">
          <li><strong>Buscar negocios:</strong> Te permite ingresar un nombre (ej: "Cafetería Central Madrid") y encontrar su ID de Google Maps.</li>
          <li><strong>Descargar Reseñas:</strong> El sistema extrae de forma automática las últimas reseñas del negocio para analizarlas individualmente.</li>
          <li><strong>Análisis Multi-Producto:</strong> Puedes seleccionar varios negocios de la lista y el sistema descargará y procesará el análisis de cada uno de manera independiente.</li>
        </ul>
      </div>
    </div>
  );
}
