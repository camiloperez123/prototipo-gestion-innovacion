"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/mock-auth';
import { getApiConfig, saveApiConfig } from '@/lib/mock-db';

export default function SettingsPage() {
  const { user } = useAuth();
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');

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
      // Intentamos una búsqueda de negocio simple para probar la API key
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
      console.error(error);
      setTestStatus('error');
      setTestMessage(error.message || 'Error al conectar con la API. Verifica tu key.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold text-text-primary mb-2">Configuración</h1>
        <p className="text-text-secondary">Administra tus llaves de API externas y conexiones.</p>
      </div>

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
            {apiKey && (
              <p className="text-xs text-text-secondary mt-2">
                * Tu API Key se guarda localmente de forma segura en tu navegador y no se comparte con terceros.
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              onClick={handleTestConnection}
              disabled={loading}
              className="px-5 py-2.5 bg-bg-secondary hover:bg-bg-hover text-text-primary border border-border font-medium rounded-xl transition text-sm flex items-center gap-2 justify-center"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-text-secondary/30 border-t-text-secondary rounded-full animate-spin"></span>
                  Probando...
                </>
              ) : (
                'Probar Conexión'
              )}
            </button>

            {testStatus !== 'idle' && (
              <div className={`px-4 py-3 rounded-xl text-sm flex-1 border ${
                testStatus === 'success' 
                  ? 'bg-green-50 text-success border-green-200' 
                  : 'bg-red-50 text-danger border-red-200'
              }`}>
                {testStatus === 'success' ? '🟢' : '🔴'} {testMessage}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Help Card */}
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
