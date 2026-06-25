"use client";

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { Type, Store, Folder, AlertTriangle, FlaskConical, ClipboardList, Search, Rocket, Target, CheckCircle2, AlertOctagon, Bot, Package, TrendingUp, ChevronLeft } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/mock-auth';
import { getAnalysisById, saveAnalysis, getApiConfig } from '@/lib/mock-db';
import type { AnalysisResult, GoogleMapsResult, GoogleReview, AspectoABSA } from '@/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie, ScatterChart, Scatter, ZAxis, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { fetchStoreProductsAndReviews, getStratifiedSample, EcommerceProduct, EcommerceReview } from '@/lib/ecommerce-api';

function AnalyzePageContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const viewId = searchParams.get('view');
  
  // Modes: 'text' (manual), 'store' (eCommerce API), 'json' (JSON upload)
  const [activeMode, setActiveMode] = useState<'text' | 'store' | 'json'>('store');
  
  // Basic states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Text Mode states
  const [manualText, setManualText] = useState('');
  const [manualProductName, setManualProductName] = useState('');
  const detectedReviews = manualText.split(/\n\s*\n/).filter(r => r.trim().length > 0).length;
  
  // JSON Mode states
  const [jsonFile, setJsonFile] = useState<File | null>(null);
  const [jsonFileName, setJsonFileName] = useState('');
  const [jsonRawData, setJsonRawData] = useState<any[]>([]);
  const [productKey, setProductKey] = useState('producto'); // Campo del JSON que define el producto
  const [textKey, setTextKey] = useState(''); // Campo opcional que define el texto de la reseña
  
  // Store Analysis states
  const [storeLoading, setStoreLoading] = useState(false);
  const [storeProducts, setStoreProducts] = useState<EcommerceProduct[]>([]);
  const [storeReviews, setStoreReviews] = useState<EcommerceReview[]>([]);
  const [selectedStoreProducts, setSelectedStoreProducts] = useState<Record<number, boolean>>({});
  const [storeDomain, setStoreDomain] = useState('');
  const [storePlatform, setStorePlatform] = useState('mercadolibre');
  const [storeConnected, setStoreConnected] = useState(false);
  const [sellerName, setSellerName] = useState('');
  
  // Analysis Options
  const [analysisScope, setAnalysisScope] = useState<'store' | 'product'>('store');
  const [limitMode, setLimitMode] = useState<'test' | 'unlimited'>('test');
  const [useMockData, setUseMockData] = useState(false);
  const [mockScenario, setMockScenario] = useState<string>('random');
  
  // Progress tracker for parallel analyses
  const [analysisProgress, setAnalysisProgress] = useState<{
    [key: string]: {
      status: 'pending' | 'fetching' | 'analyzing' | 'completed' | 'error';
      message: string;
      reviewCount?: number;
    }
  }>({});
  
  // Multi-Product Results
  // Key: product name, Value: AnalysisResult & { recordId?: string }
  const [results, setResults] = useState<Record<string, AnalysisResult & { recordId?: string }>>({});
  const [activeResultTab, setActiveResultTab] = useState<string>('');

  // Carga de reporte existente desde URL (?view=id)
  useEffect(() => {
    if (viewId) {
      const record = getAnalysisById(viewId);
      if (record) {
        setResults({
          [record.product_name]: {
            ...record.result,
            recordId: record.id
          }
        });
        setActiveResultTab(record.product_name);
      }
    }
  }, [viewId]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setJsonFileName(file.name);
    setJsonFile(file);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          setJsonRawData(json);
          setError('');
        } else if (typeof json === 'object' && json !== null) {
          // Si es un objeto que contiene una lista en alguna propiedad
          const possibleArray = Object.values(json).find(val => Array.isArray(val));
          if (possibleArray) {
            setJsonRawData(possibleArray as any[]);
            setError('');
          } else {
            setJsonRawData([json]);
            setError('');
          }
        } else {
          setError('El JSON debe contener un arreglo de reseñas.');
        }
      } catch (err) {
        setError('El archivo no es un JSON válido');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Fetch Store Products
  const handleFetchStore = async () => {
    if (!storeDomain.trim()) {
      setError('Por favor, ingresa una URL, ID de producto o término de búsqueda.');
      return;
    }
    setStoreLoading(true);
    setError('');
    try {
      const data = await fetchStoreProductsAndReviews(storeDomain, storePlatform, useMockData, mockScenario);
      setStoreProducts(data.products);
      setStoreReviews(data.reviews);
      setSellerName(data.sellerName || '');
      const initialSelection: Record<number, boolean> = {};
      data.products.forEach((p: EcommerceProduct) => initialSelection[p.id] = false);
      setSelectedStoreProducts(initialSelection);
      setStoreConnected(true);
    } catch (err: any) {
      setError(err.message || 'Error al conectar con la tienda');
    } finally {
      setStoreLoading(false);
    }
  };

  // Toggle selection
  const toggleStoreProduct = (id: number) => {
    setSelectedStoreProducts(prev => {
      if (analysisScope === 'product') {
        const next = { ...prev };
        Object.keys(next).forEach(k => next[Number(k)] = false);
        next[id] = true;
        return next;
      }
      return { ...prev, [id] : !prev[id] };
    });
  };

  // --- Procesar JSON localmente sin enviar a la IA ---
  const handleProcessJsonLocal = () => {
    if (jsonRawData.length === 0) {
      setError('Por favor carga un JSON válido.');
      return;
    }
    
    setError('');
    
    // Agrupar por producto
    const grouped: Record<string, any[]> = {};
    jsonRawData.forEach((item) => {
      const pName = String(item[productKey] || item['producto'] || item['product'] || 'General').trim();
      
      const textKeys = ['text', 'content', 'comment', 'review', 'snippet', 'body', 'comentario', 'reseña', 'description', 'reviewText', 'review_text', 'summary'];
      let reviewText = '';
      
      if (textKey && item[textKey] && typeof item[textKey] === 'string') {
        reviewText = item[textKey].trim();
      } else {
        for (const key of textKeys) {
          if (item[key] && typeof item[key] === 'string') {
            reviewText = item[key].trim();
            break;
          }
        }
      }
      
      if (!reviewText && typeof item === 'string') {
        reviewText = item;
      }

      if (reviewText) {
        if (!grouped[pName]) grouped[pName] = [];
        grouped[pName].push({ text: reviewText, rating: item.rating || 5 });
      }
    });

    const productNames = Object.keys(grouped);
    if (productNames.length === 0) {
      setError('No se detectaron textos de reseñas en el archivo. Asegúrate de incluir campos como "text" o indicarlo en la configuración.');
      return;
    }

    // Convertir a storeProducts y storeReviews
    const mockProducts: EcommerceProduct[] = [];
    const mockReviews: EcommerceReview[] = [];
    
    productNames.forEach((pName, index) => {
      const productId = index + 1;
      mockProducts.push({
        id: productId,
        title: pName,
        price: 0,
        permalink: '#',
        thumbnail: '',
        reviewsCount: grouped[pName].length
      });
      
      grouped[pName].forEach((r: any) => {
        mockReviews.push({
          id: Math.random().toString(36).substr(2, 9),
          productId: productId,
          productName: pName,
          rating: r.rating,
          comment: r.text,
          date: new Date().toISOString()
        });
      });
    });

    setStoreProducts(mockProducts);
    setStoreReviews(mockReviews);
    setSellerName('Archivo JSON Local');
    
    const initialSelection: Record<number, boolean> = {};
    mockProducts.forEach(p => initialSelection[p.id] = false);
    setSelectedStoreProducts(initialSelection);
    
    setStoreConnected(true);
  };


  // Ejecutar el flujo de análisis
  const handleStartAnalysis = async () => {
    if (!user) return;
    
    setError('');
    setResults({});
    setAnalysisProgress({});
    setLoading(true);

    try {
      if (activeMode === 'text') {
        // --- MODO TEXTO MANUAL ---
        if (!manualText.trim()) throw new Error('Ingresa las reseñas para continuar.');
        const storeName = manualProductName.trim() || 'Tienda Genérica';
        const reviewsCount = manualText.split(/\n\s*\n/).filter(r => r.trim().length > 0).length;
        
        setAnalysisProgress({
          [storeName]: { status: 'analyzing', message: 'Detectando productos en las reseñas...', reviewCount: reviewsCount }
        });

        const sepRes = await fetch('/api/separate-products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reviews: manualText })
        });

        if (!sepRes.ok) {
          throw new Error('Error al detectar y separar productos.');
        }

        const groupedProducts: Record<string, string[]> = await sepRes.json();
        
        const initialProgress: typeof analysisProgress = {};
        Object.keys(groupedProducts).forEach(pName => {
           initialProgress[pName] = { status: 'pending', message: 'Esperando análisis...', reviewCount: groupedProducts[pName].length };
        });
        setAnalysisProgress(initialProgress);

        const tempResults: typeof results = {};

        for (const pName of Object.keys(groupedProducts)) {
           setAnalysisProgress(prev => ({ ...prev, [pName]: { ...prev[pName], status: 'analyzing', message: 'Analizando con IA...' }}));
           
           try {
             const reviewsText = groupedProducts[pName].join('\n\n');
             const analyzeRes = await fetch('/api/analyze', {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ reviews: reviewsText })
             });
             
             if (!analyzeRes.ok) throw new Error('Fallo al analizar.');
             const analysisData: AnalysisResult = await analyzeRes.json();
             
             const finalProductName = pName === "Atención General de la Tienda" ? storeName : `${storeName} - ${pName}`;
             
             const record = saveAnalysis(user.id, `Análisis - ${finalProductName}`, analysisData, groupedProducts[pName].length, undefined, finalProductName);
             tempResults[pName] = { 
               ...analysisData, 
               recordId: record.id,
               rawReviews: groupedProducts[pName].map(text => ({ product: finalProductName, rating: 0, text }))
             };
             
             setAnalysisProgress(prev => ({ ...prev, [pName]: { ...prev[pName], status: 'completed', message: 'Completado' }}));
           } catch(err: any) {
             setAnalysisProgress(prev => ({ ...prev, [pName]: { ...prev[pName], status: 'error', message: err.message || 'Error' }}));
           }
        }
        
        setResults(tempResults);
        const firstCompleted = Object.keys(tempResults)[0];
        if (firstCompleted) {
           setActiveResultTab(firstCompleted);
        }

      } else if (activeMode === 'store' || activeMode === 'json') {
        // --- MODO E-COMMERCE STORE Y JSON UNIFICADO ---
        if (storeReviews.length === 0) throw new Error('No hay datos procesados. Por favor carga los datos primero.');

        let targetReviews: EcommerceReview[] = [];

        if (analysisScope === 'store') {
          targetReviews = storeReviews;
        } else {
          const selectedIds = Object.keys(selectedStoreProducts).filter(id => selectedStoreProducts[Number(id)]);
          if (selectedIds.length === 0) throw new Error('Selecciona al menos un producto para analizar.');
          // Asumir que se selecciona al menos uno, si hay varios, filtra por todos los seleccionados
          targetReviews = storeReviews.filter(r => selectedStoreProducts[r.productId]);
        }

        const maxLimit = limitMode === 'test' ? 100 : null;
        const sampledReviews = getStratifiedSample(targetReviews, maxLimit);
        
        if (sampledReviews.length === 0) throw new Error('No hay reseñas para analizar.');

        // Agrupar reseñas por producto
        const groupedByProduct: Record<string, EcommerceReview[]> = {};
        sampledReviews.forEach(r => {
          const pName = r.productName || 'Producto General';
          if (!groupedByProduct[pName]) groupedByProduct[pName] = [];
          groupedByProduct[pName].push(r);
        });

        const productNames = Object.keys(groupedByProduct);
        const analysisKeys = analysisScope === 'store' ? ['STORE_OVERALL', ...productNames] : productNames;

        // Inicializar progress de cada tarea
        const initialProgress: typeof analysisProgress = {};
        analysisKeys.forEach(name => {
          const reviewCount = name === 'STORE_OVERALL' ? sampledReviews.length : groupedByProduct[name].length;
          initialProgress[name] = { 
            status: 'pending', 
            message: 'Esperando turno...', 
            reviewCount 
          };
        });
        setAnalysisProgress(initialProgress);

        const tempResults: typeof results = {};

        // Analizar cada objetivo por separado secuencialmente
        for (const pName of analysisKeys) {
          const isStoreOverall = pName === 'STORE_OVERALL';
          const targetReviewsForStep = isStoreOverall ? sampledReviews : groupedByProduct[pName];
          const displayTitle = isStoreOverall ? 'Visión General' : pName;
          
          setAnalysisProgress(prev => ({
            ...prev,
            [pName]: { ...prev[pName], status: 'analyzing', message: `Analizando ${targetReviewsForStep.length} reseñas con IA...` }
          }));

          try {
            const reviewsText = targetReviewsForStep.map(r => `[Producto: ${r.productName || 'General'}] Calificación ${r.rating}★: ${r.comment}`).join('\n\n');
            
            const analyzeRes = await fetch('/api/analyze', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ reviews: reviewsText })
            });
            
            if (!analyzeRes.ok) throw new Error('Fallo al analizar.');
            const analysisData: AnalysisResult = await analyzeRes.json();
            
            const record = saveAnalysis(user.id, isStoreOverall ? 'Análisis General Multi-Producto' : `Producto: ${pName}`, analysisData, targetReviewsForStep.length, undefined, displayTitle);
            tempResults[pName] = { 
              ...analysisData, 
              recordId: record.id,
              rawReviews: targetReviewsForStep.map(r => ({ product: r.productName || 'General', rating: r.rating, text: r.comment }))
            };
            
            setAnalysisProgress(prev => ({ ...prev, [pName]: { ...prev[pName], status: 'completed', message: 'Completado' }}));
          } catch(err: any) {
            setAnalysisProgress(prev => ({ ...prev, [pName]: { ...prev[pName], status: 'error', message: err.message || 'Error' }}));
          }
        }

        setResults(tempResults);
        const firstCompleted = analysisKeys.find(k => tempResults[k]) || analysisKeys[0];
        if (firstCompleted) {
          setActiveResultTab(firstCompleted);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error inesperado durante el análisis.');
    } finally {
      setLoading(false);
    }
  };

  const renderGauge = (label: string, score: number) => {
    const percentage = (score / 10) * 100;
    const gradientColor = score >= 7 ? '#16A34A' : score >= 5 ? '#D97706' : '#DC2626';
    
    return (
      <div className="card p-6 bg-bg-card border border-border flex flex-col items-center justify-center shadow-sm hover:shadow-md transition">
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

  // Renderiza el dashboard del reporte seleccionado — Business Intelligence Edition
  const renderDashboardResult = (result: AnalysisResult) => {
    const totalStars = Object.values(result.distribucion_estrellas || {'1':0,'2':0,'3':0,'4':0,'5':0}).reduce((a,b)=>a+b, 0) || 1;
    const starData = ['5','4','3','2','1'].map(s => ({
      star: `${s}★`,
      count: (result.distribucion_estrellas as any)?.[s] || 0,
      pct: Math.round((((result.distribucion_estrellas as any)?.[s] || 0) / totalStars) * 100),
    }));

    const sentPieData = [
      { name: 'Positivas', value: result.distribucion_sentimiento.positivas, fill: '#16A34A' },
      { name: 'Negativas', value: result.distribucion_sentimiento.negativas, fill: '#DC2626' },
      { name: 'Neutras', value: result.distribucion_sentimiento.neutras, fill: '#9CA3AF' },
    ];

    const verifiedData = result.compras_verificadas ? [
      { name: 'Verificadas', value: result.compras_verificadas.verificadas, fill: '#16A34A' },
      { name: 'No Verificadas', value: result.compras_verificadas.no_verificadas, fill: '#D97706' },
    ] : [];

    const heatmapCategories = [...new Set((result.heatmap_data || []).map(h => h.categoria))];
    const heatmapAspects = [...new Set((result.heatmap_data || []).map(h => h.aspecto))];
    const getHeatVal = (cat: string, asp: string) => (result.heatmap_data || []).find(h => h.categoria === cat && h.aspecto === asp)?.sentimiento_medio ?? 0;
    const heatColor = (v: number) => v > 50 ? '#16A34A' : v > 20 ? '#4ADE80' : v > 0 ? '#BBF7D0' : v > -20 ? '#FEF3C7' : v > -50 ? '#FBBF24' : '#DC2626';

    const bubbleData = (result.frecuencia_severidad || []).map(fs => ({
      x: fs.frecuencia,
      y: Math.abs(fs.severidad),
      z: fs.impacto_coste,
      name: fs.problema,
    }));

    const scoresRadar = [
      { subject: 'Satisfacción', A: result.scores.satisfaccion },
      { subject: 'Calidad', A: result.scores.calidad_producto },
      { subject: 'Logística', A: result.scores.logistica },
      { subject: 'Atención', A: result.scores.atencion_cliente },
    ];

    return (
      <div className="space-y-8 animate-fade-in-up">

        {/* ═══════════════ RESUMEN EJECUTIVO EXPANDIDO ═══════════════ */}
        <div className="card p-8 bg-bg-card border border-border shadow-sm">
          <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2"><ClipboardList className="text-accent-primary" size={24} /> Resumen Ejecutivo</h2>
          <p className="text-text-secondary text-sm leading-relaxed mb-6">{result.resumen_ejecutivo}</p>
          
          {result.resumen_expandido && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                <h4 className="text-sm font-bold text-success mb-2 flex items-center gap-1.5"><Search size={16} /> Hallazgos Clave</h4>
                <ul className="space-y-1.5">
                  {result.resumen_expandido.hallazgos_clave.map((h, i) => (
                    <li key={i} className="text-xs text-text-secondary flex gap-2"><span className="text-success">•</span>{h}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <h4 className="text-sm font-bold text-accent-blue mb-2 flex items-center gap-1.5"><Rocket size={16} /> Oportunidades</h4>
                <ul className="space-y-1.5">
                  {result.resumen_expandido.oportunidades.map((o, i) => (
                    <li key={i} className="text-xs text-text-secondary flex gap-2"><span className="text-accent-blue">•</span>{o}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <h4 className="text-sm font-bold text-danger mb-2 flex items-center gap-1.5"><AlertOctagon size={16} /> Riesgos Identificados</h4>
                <ul className="space-y-1.5">
                  {result.resumen_expandido.riesgos.map((r, i) => (
                    <li key={i} className="text-xs text-text-secondary flex gap-2"><span className="text-danger">•</span>{r}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 bg-accent-soft border border-amber-200 rounded-xl">
                <h4 className="text-sm font-bold text-accent-primary mb-2 flex items-center gap-1.5"><Target size={16} /> Recomendación Estratégica</h4>
                <p className="text-xs text-text-secondary leading-relaxed">{result.resumen_expandido.recomendacion_estrategica}</p>
              </div>
            </div>
          )}
        </div>

        {/* ═══════════════ MÉTRICAS CORE + RADAR ═══════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: KPI Cards */}
          <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card p-5 bg-bg-card border border-border flex flex-col items-center justify-center shadow-sm">
              <h3 className="text-text-secondary text-xs font-semibold mb-2 text-center">NPS Estimado</h3>
              <div className={`text-3xl font-extrabold font-mono ${result.nps_estimado >= 50 ? 'text-success' : result.nps_estimado > 0 ? 'text-warning' : 'text-danger'}`}>
                {result.nps_estimado > 0 ? `+${result.nps_estimado}` : result.nps_estimado}
              </div>
              <span className="text-[10px] text-text-secondary mt-1">Escala -100 a +100</span>
            </div>
            <div className="card p-5 bg-bg-card border border-border flex flex-col items-center justify-center shadow-sm">
              <h3 className="text-text-secondary text-xs font-semibold mb-2 text-center">Calificación</h3>
              <div className="text-3xl font-extrabold font-mono text-accent-primary">{result.calificacion_promedio?.toFixed(1) || '—'}★</div>
              <span className="text-[10px] text-text-secondary mt-1">Promedio de estrellas</span>
            </div>
            <div className="card p-5 bg-bg-card border border-border flex flex-col items-center justify-center shadow-sm">
              <h3 className="text-text-secondary text-xs font-semibold mb-2 text-center">Sentimiento</h3>
              <div className={`text-2xl font-extrabold font-mono ${(result.puntuacion_sentimiento || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                {(result.puntuacion_sentimiento || 0) > 0 ? '+' : ''}{result.puntuacion_sentimiento || 0}
              </div>
              <span className="text-[10px] text-text-secondary mt-1">Índice -100 a +100</span>
            </div>
            <div className="card p-5 bg-bg-card border border-border flex flex-col items-center justify-center shadow-sm">
              <h3 className="text-text-secondary text-xs font-semibold mb-2 text-center">Total Reseñas</h3>
              <div className="text-3xl font-extrabold font-mono text-text-primary">{result.total_reseñas}</div>
              <span className="text-[10px] text-text-secondary mt-1">Analizadas</span>
            </div>
            {/* Gauges */}
            {renderGauge('Satisfacción', result.scores.satisfaccion)}
            {renderGauge('Calidad', result.scores.calidad_producto)}
            {renderGauge('Logística', result.scores.logistica)}
            {renderGauge('Atención', result.scores.atencion_cliente)}
          </div>

          {/* Right: Radar Chart */}
          <div className="card p-6 bg-bg-card border border-border shadow-sm flex flex-col items-center">
            <h3 className="text-sm font-bold text-text-primary mb-4">Perfil de Rendimiento</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={scoresRadar}>
                <PolarGrid stroke="var(--color-border)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} />
                <PolarRadiusAxis domain={[0, 10]} tick={{ fontSize: 10 }} />
                <Radar name="Score" dataKey="A" stroke="#D97706" fill="#D97706" fillOpacity={0.25} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ═══════════════ HISTOGRAMA ESTRELLAS + PIE SENTIMIENTO + VERIFICADAS ═══════════════ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Histograma de Estrellas */}
          <div className="card p-6 bg-bg-card border border-border shadow-sm">
            <h3 className="text-sm font-bold text-text-primary mb-4">Distribución de Calificaciones</h3>
            <div className="space-y-2.5">
              {starData.map(s => (
                <div key={s.star} className="flex items-center gap-3">
                  <span className="text-xs font-mono w-6 text-text-secondary">{s.star}</span>
                  <div className="flex-1 bg-bg-secondary h-5 rounded-full overflow-hidden relative">
                    <div className="h-full bg-amber-400 rounded-full transition-all duration-700" style={{ width: `${s.pct}%` }} />
                  </div>
                  <span className="text-xs font-mono w-10 text-right text-text-secondary">{s.pct}%</span>
                  <span className="text-[10px] font-mono w-8 text-right text-text-muted">({s.count})</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pie de Sentimiento */}
          <div className="card p-6 bg-bg-card border border-border shadow-sm flex flex-col items-center">
            <h3 className="text-sm font-bold text-text-primary mb-2">Distribución de Sentimiento</h3>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={sentPieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value" label={({ name, percent }: { name?: string; percent?: number }) => `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false}>
                  {sentPieData.map((entry, idx) => <Cell key={idx} fill={entry.fill} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2">
              <span className="flex items-center gap-1 text-[10px]"><span className="w-2 h-2 rounded-full bg-success" />Positivas</span>
              <span className="flex items-center gap-1 text-[10px]"><span className="w-2 h-2 rounded-full bg-danger" />Negativas</span>
              <span className="flex items-center gap-1 text-[10px]"><span className="w-2 h-2 rounded-full bg-gray-400" />Neutras</span>
            </div>
          </div>

          {/* Compras Verificadas */}
          {verifiedData.length > 0 && (
            <div className="card p-6 bg-bg-card border border-border shadow-sm flex flex-col items-center">
              <h3 className="text-sm font-bold text-text-primary mb-2">Compras Verificadas</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={verifiedData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value" label={({ percent }: { percent?: number }) => `${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false}>
                    {verifiedData.map((entry, idx) => <Cell key={idx} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex gap-4 mt-2">
                <span className="flex items-center gap-1 text-[10px]"><span className="w-2 h-2 rounded-full bg-success" />Verificadas</span>
                <span className="flex items-center gap-1 text-[10px]"><span className="w-2 h-2 rounded-full bg-warning" />No Verificadas</span>
              </div>
            </div>
          )}
        </div>

        {/* ═══════════════ ABSA: SENTIMIENTO POR ASPECTO (Barras Acumuladas) ═══════════════ */}
        {result.aspectos_absa && result.aspectos_absa.length > 0 && (
          <div className="card p-6 bg-bg-card border border-border shadow-sm">
            <h2 className="text-lg font-bold text-text-primary mb-1">Sentimiento por Aspecto (ABSA)</h2>
            <p className="text-xs text-text-secondary mb-5">Análisis granular de la polaridad de cada atributo del producto detectado por IA.</p>
            <div className="space-y-4">
              {result.aspectos_absa.map((asp, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-text-primary">{asp.aspecto}</span>
                      <span className="text-[10px] text-text-muted font-mono">{asp.menciones} menciones</span>
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {asp.modificadores?.slice(0, 4).map((mod, j) => (
                        <span key={j} className="text-[10px] px-1.5 py-0.5 bg-bg-secondary rounded text-text-secondary italic">"{mod}"</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex h-6 rounded-lg overflow-hidden border border-border">
                    <div className="bg-success/80 h-full flex items-center justify-center" style={{ width: `${asp.porcentaje_positivo}%` }}>
                      {asp.porcentaje_positivo > 12 && <span className="text-[10px] text-white font-bold">{asp.porcentaje_positivo}%</span>}
                    </div>
                    <div className="bg-gray-300/80 h-full flex items-center justify-center" style={{ width: `${asp.porcentaje_neutro}%` }}>
                      {asp.porcentaje_neutro > 12 && <span className="text-[10px] text-gray-700 font-bold">{asp.porcentaje_neutro}%</span>}
                    </div>
                    <div className="bg-danger/80 h-full flex items-center justify-center" style={{ width: `${asp.porcentaje_negativo}%` }}>
                      {asp.porcentaje_negativo > 12 && <span className="text-[10px] text-white font-bold">{asp.porcentaje_negativo}%</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-4 pt-3 border-t border-border">
              <span className="flex items-center gap-1.5 text-xs"><span className="w-3 h-3 rounded bg-success/80" />Positivo</span>
              <span className="flex items-center gap-1.5 text-xs"><span className="w-3 h-3 rounded bg-gray-300/80" />Neutro</span>
              <span className="flex items-center gap-1.5 text-xs"><span className="w-3 h-3 rounded bg-danger/80" />Negativo</span>
            </div>
          </div>
        )}

        {/* ═══════════════ NUBE DE PALABRAS + TEMAS ═══════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Word Cloud */}
          <div className="card p-6 bg-bg-card border border-border shadow-sm">
            <h2 className="text-lg font-bold text-text-primary mb-1">Nube de Palabras</h2>
            <p className="text-xs text-text-secondary mb-4">Tamaño = frecuencia · Color = sentimiento</p>
            <div className="flex flex-wrap gap-2 justify-center items-center min-h-[140px] p-4 bg-bg-primary rounded-xl border border-border">
              {result.palabras_clave.map((kw, i) => {
                const maxFreq = Math.max(...result.palabras_clave.map(k => k.frecuencia), 1);
                const sizeRatio = kw.frecuencia / maxFreq;
                const fontSize = Math.max(12, Math.min(36, 12 + sizeRatio * 24));
                const color = kw.tipo === 'positiva' ? '#16A34A' : kw.tipo === 'negativa' ? '#DC2626' : '#6B7280';
                const opacity = 0.6 + sizeRatio * 0.4;
                return (
                  <span
                    key={i}
                    className="font-bold transition-transform hover:scale-110 cursor-default"
                    style={{ fontSize: `${fontSize}px`, color, opacity }}
                    title={`${kw.palabra}: ${kw.frecuencia} menciones (${kw.tipo})`}
                  >
                    {kw.palabra}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Temas Principales */}
          <div className="card p-6 bg-bg-card border border-border shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-text-primary">Temas Principales</h2>
            <div className="space-y-3">
              {result.temas_principales.map((theme, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-semibold text-text-primary">{theme.tema}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${theme.sentimiento === 'Positivo' ? 'bg-green-50 text-success' : theme.sentimiento === 'Negativo' ? 'bg-red-50 text-danger' : 'bg-yellow-50 text-warning'}`}>{theme.sentimiento}</span>
                      <span className="text-xs text-text-secondary font-mono">{theme.menciones}</span>
                    </div>
                  </div>
                  <div className="w-full bg-bg-secondary h-2 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${theme.sentimiento === 'Positivo' ? 'bg-success' : theme.sentimiento === 'Negativo' ? 'bg-danger' : 'bg-warning'}`} style={{ width: `${Math.min(100, (theme.menciones / result.total_reseñas) * 100)}%` }} />
                  </div>
                  <p className="text-[11px] text-text-secondary">{theme.descripcion}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ═══════════════ MAPA DE CALOR DE SENTIMIENTO ═══════════════ */}
        {heatmapCategories.length > 0 && heatmapAspects.length > 0 && (
          <div className="card p-6 bg-bg-card border border-border shadow-sm">
            <h2 className="text-lg font-bold text-text-primary mb-1">Mapa de Calor de Sentimiento</h2>
            <p className="text-xs text-text-secondary mb-5">Cruce entre categorías y aspectos del cliente. Verde = positivo · Rojo = negativo.</p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="p-2 text-xs font-semibold text-text-secondary text-left bg-bg-secondary rounded-tl-lg" />
                    {heatmapAspects.map(asp => (
                      <th key={asp} className="p-2 text-xs font-semibold text-text-secondary text-center bg-bg-secondary">{asp}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {heatmapCategories.map((cat, ci) => (
                    <tr key={cat}>
                      <td className="p-2 text-xs font-semibold text-text-primary bg-bg-secondary whitespace-nowrap">{cat}</td>
                      {heatmapAspects.map(asp => {
                        const val = getHeatVal(cat, asp);
                        return (
                          <td key={asp} className="p-1.5 text-center">
                            <div
                              className="w-full h-10 rounded-lg flex items-center justify-center text-xs font-bold transition-all hover:scale-105 cursor-default"
                              style={{ backgroundColor: heatColor(val), color: Math.abs(val) > 40 ? 'white' : '#1A1A2E' }}
                              title={`${cat} × ${asp}: ${val > 0 ? '+' : ''}${val}`}
                            >
                              {val > 0 ? '+' : ''}{val}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center gap-2 mt-3 justify-center">
              <span className="text-[10px] text-text-secondary">Negativo</span>
              <div className="flex h-3 rounded overflow-hidden w-40">
                <div className="flex-1 bg-danger" /><div className="flex-1 bg-amber-400" /><div className="flex-1 bg-amber-200" /><div className="flex-1 bg-green-200" /><div className="flex-1 bg-green-400" /><div className="flex-1 bg-success" />
              </div>
              <span className="text-[10px] text-text-secondary">Positivo</span>
            </div>
          </div>
        )}

        {/* ═══════════════ GRÁFICO DE BURBUJAS: FRECUENCIA VS SEVERIDAD ═══════════════ */}
        {bubbleData.length > 0 && (
          <div className="card p-6 bg-bg-card border border-border shadow-sm">
            <h2 className="text-lg font-bold text-text-primary mb-1">Análisis de Causa Raíz (Frecuencia vs. Severidad)</h2>
            <p className="text-xs text-text-secondary mb-5">Eje X = frecuencia de mención · Eje Y = severidad del problema · Tamaño = impacto en costes</p>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart margin={{ top: 20, right: 30, bottom: 10, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis type="number" dataKey="x" name="Frecuencia" stroke="var(--color-text-secondary)" fontSize={11} label={{ value: 'Frecuencia', position: 'bottom', fontSize: 11 }} />
                <YAxis type="number" dataKey="y" name="Severidad" stroke="var(--color-text-secondary)" fontSize={11} label={{ value: 'Severidad', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                <ZAxis type="number" dataKey="z" range={[200, 1200]} name="Impacto Coste" />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ payload }) => {
                  if (!payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="bg-bg-card border border-border p-3 rounded-xl shadow-md text-xs">
                      <p className="font-bold text-text-primary mb-1">{d.name}</p>
                      <p className="text-text-secondary">Frecuencia: {d.x} menciones</p>
                      <p className="text-text-secondary">Severidad: {d.y}/100</p>
                      <p className="text-text-secondary">Impacto coste: {d.z}/100</p>
                    </div>
                  );
                }} />
                <Scatter data={bubbleData} fill="#DC2626" fillOpacity={0.6} stroke="#DC2626" strokeWidth={1} />
              </ScatterChart>
            </ResponsiveContainer>
            <div className="mt-3 flex flex-wrap gap-2">
              {(result.frecuencia_severidad || []).map((fs, i) => (
                <span key={i} className="text-[10px] px-2 py-1 bg-red-50 text-danger border border-red-200 rounded-lg font-medium">{fs.problema}</span>
              ))}
            </div>
          </div>
        )}

        {/* ═══════════════ CLUSTERS TEMÁTICOS ═══════════════ */}
        {result.clusters_tematicos && result.clusters_tematicos.length > 0 && (
          <div className="card p-6 bg-bg-card border border-border shadow-sm">
            <h2 className="text-lg font-bold text-text-primary mb-4">Clusters Temáticos Detectados por IA</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.clusters_tematicos.map((cl, i) => (
                <div key={i} className={`p-4 rounded-xl border ${cl.sentimiento_promedio >= 0 ? 'bg-green-50/50 border-green-200' : 'bg-red-50/50 border-red-200'}`}>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-sm font-bold text-text-primary">{cl.nombre}</h4>
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${cl.sentimiento_promedio >= 0 ? 'bg-green-100 text-success' : 'bg-red-100 text-danger'}`}>
                      {cl.sentimiento_promedio > 0 ? '+' : ''}{cl.sentimiento_promedio}
                    </span>
                  </div>
                  <p className="text-xs text-text-secondary mb-2">{cl.descripcion}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-text-muted">{cl.reseñas_asociadas} reseñas</span>
                    <div className="flex gap-1">
                      {cl.aspectos_relacionados.map((ar, j) => (
                        <span key={j} className="text-[9px] px-1.5 py-0.5 bg-bg-secondary rounded text-text-secondary">{ar}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══════════════ FORTALEZAS Y PUNTOS CRÍTICOS ═══════════════ */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-6 bg-bg-card border border-border shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-text-primary border-b border-border pb-2 flex items-center gap-2">
              <CheckCircle2 className="text-success" size={20} /> Puntos Fuertes
            </h2>
            <ul className="space-y-2.5">
              {result.puntos_fuertes.map((pt, i) => (
                <li key={i} className="flex gap-3 text-sm text-text-secondary"><span className="text-success font-bold">✦</span><span>{pt}</span></li>
              ))}
            </ul>
          </div>
          <div className="card p-6 bg-bg-card border border-border shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-text-primary border-b border-border pb-2 flex items-center gap-2">
              <AlertTriangle className="text-danger" size={20} /> Puntos Críticos
            </h2>
            <ul className="space-y-2.5">
              {result.puntos_criticos.map((pt, i) => (
                <li key={i} className="flex gap-3 text-sm text-text-secondary"><span className="text-danger font-bold">✦</span><span>{pt}</span></li>
              ))}
            </ul>
          </div>
        </div>

        {/* ═══════════════ PLAN DE ACCIÓN ═══════════════ */}
        <div className="card p-6 bg-bg-card border border-border shadow-sm">
          <h2 className="text-lg font-bold text-text-primary mb-4">Plan de Acción Priorizado</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-secondary text-text-secondary text-xs font-semibold uppercase tracking-wider">
                  <th className="p-3 rounded-l-lg">Prioridad</th>
                  <th className="p-3">Acción Recomendada</th>
                  <th className="p-3 rounded-r-lg">Impacto Estimado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {result.acciones_recomendadas.map((act, i) => (
                  <tr key={i} className="hover:bg-bg-hover transition">
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${act.prioridad === 'Alta' ? 'bg-red-50 text-danger' : act.prioridad === 'Media' ? 'bg-yellow-50 text-warning' : 'bg-blue-50 text-accent-blue'}`}>{act.prioridad}</span>
                    </td>
                    <td className="p-3 font-medium text-text-primary">{act.accion}</td>
                    <td className="p-3 text-text-secondary">{act.impacto}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ═══════════════ TENDENCIA TEMPORAL ═══════════════ */}
        {result.tendencia_tiempo && result.tendencia_tiempo.length > 0 && (
          <div className="card p-6 bg-bg-card border border-border shadow-sm">
            <h2 className="text-lg font-bold text-text-primary mb-4">Tendencia Temporal de Sentimiento</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={result.tendencia_tiempo} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="fecha" stroke="var(--color-text-secondary)" fontSize={11} />
                <YAxis stroke="var(--color-text-secondary)" fontSize={11} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="positivas" stroke="#16A34A" strokeWidth={2.5} dot={{ r: 4 }} name="Positivas" />
                <Line type="monotone" dataKey="negativas" stroke="#DC2626" strokeWidth={2.5} dot={{ r: 4 }} name="Negativas" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        {/* ═══════════════ RESEÑAS ANALIZADAS (CRUNCH RAW DATA) ═══════════════ */}
        {result.rawReviews && result.rawReviews.length > 0 && (
          <div className="card p-6 bg-bg-card border border-border shadow-sm mt-6">
            <h2 className="text-lg font-bold text-text-primary mb-2 border-b border-border pb-2">Muestra de Reseñas Analizadas</h2>
            <p className="text-xs text-text-secondary mb-4">Estas son las reseñas textuales de los clientes que se le pasaron a la Inteligencia Artificial para generar este reporte.</p>
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {result.rawReviews.map((r, i) => (
                <div key={i} className="p-4 bg-bg-secondary rounded-xl border border-border hover:border-accent-primary/50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-bold text-text-primary">{r.product}</span>
                    {r.rating > 0 && (
                      <span className="text-xs font-mono font-bold bg-amber-50 text-amber-600 border border-amber-200 px-2 py-0.5 rounded-full">
                        {r.rating} ★
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-text-secondary italic">"{r.text}"</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const hasResults = Object.keys(results).length > 0;

  // Individual product view state
  const [selectedProductView, setSelectedProductView] = useState<string | null>(null);

  if (hasResults) {
    // ================= INDIVIDUAL PRODUCT ANALYSIS VIEW =================
    if (selectedProductView && results[selectedProductView]) {
      const prodResult = results[selectedProductView];
      const prodInfo = storeProducts.find(p => p.title === selectedProductView);
      const reviewCount = storeReviews.filter(r => r.productName === selectedProductView).length;

      return (
        <div className="max-w-6xl mx-auto space-y-6 animate-fade-in-up">
          {/* Back Navigation */}
          <button
            onClick={() => setSelectedProductView(null)}
            className="flex items-center gap-2 text-sm text-text-secondary hover:text-accent-primary transition group"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <TrendingUp size={16} /> Ver en Catálogo
          </button>

          {/* Product Hero Card */}
          <div className="card bg-bg-card border border-border shadow-sm overflow-hidden">
            <div className="flex flex-col md:flex-row">
              {/* Product Image */}
              <div className="md:w-72 bg-white border-r border-border flex items-center justify-center p-8">
                {prodInfo?.thumbnail ? (
                  <img src={prodInfo.thumbnail} alt={selectedProductView} className="w-full max-h-64 object-contain mix-blend-multiply" />
                ) : (
                  <div className="w-40 h-40 bg-bg-secondary rounded-2xl flex items-center justify-center">
                    <svg className="w-16 h-16 text-text-muted" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="flex-1 p-6 md:p-8">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h1 className="text-2xl font-bold text-text-primary leading-tight mb-2">{selectedProductView}</h1>
                    <div className="flex flex-wrap gap-2 text-xs text-text-secondary">
                      {prodInfo?.category && <span className="px-2.5 py-1 bg-bg-secondary rounded-lg">{prodInfo.category}</span>}
                      <span className="px-2.5 py-1 bg-bg-secondary rounded-lg">{reviewCount || prodResult.total_reseñas} reseñas analizadas</span>
                    </div>
                  </div>
                  {prodInfo?.price && (
                    <div className="text-right shrink-0">
                      <span className="text-xs text-text-muted line-through block">${(prodInfo.price * 1.2).toLocaleString()}</span>
                      <span className="text-2xl font-bold text-text-primary">${prodInfo.price.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {/* Quick Health Badges */}
                <div className="flex flex-wrap gap-2 mt-4">
                  <div className={`px-4 py-2 rounded-xl text-sm font-bold ${prodResult.nps_estimado >= 50 ? 'bg-green-100 text-green-700' : prodResult.nps_estimado > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    NPS: {prodResult.nps_estimado > 0 ? '+' : ''}{prodResult.nps_estimado}
                  </div>
                  <div className="px-4 py-2 rounded-xl text-sm font-bold bg-amber-100 text-amber-700">
                    {prodResult.calificacion_promedio?.toFixed(1) || '—'}★ Promedio
                  </div>
                  <div className={`px-4 py-2 rounded-xl text-sm font-bold ${(prodResult.puntuacion_sentimiento || 0) >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    Sentimiento: {(prodResult.puntuacion_sentimiento || 0) > 0 ? '+' : ''}{prodResult.puntuacion_sentimiento || 0}
                  </div>
                  <div className={`px-4 py-2 rounded-xl text-sm font-bold ${prodResult.distribucion_sentimiento.positivas > prodResult.distribucion_sentimiento.negativas ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {prodResult.distribucion_sentimiento.positivas}% Positivo
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full Product Dashboard */}
          {renderDashboardResult(prodResult)}
        </div>
      );
    }

    // ================= CATALOG VIEW (main results) =================
    const storeOverall = results['STORE_OVERALL'];
    const productResults = Object.entries(results).filter(([name]) => name !== 'STORE_OVERALL');

    return (
      <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
        {/* Actions bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-text-primary">Resultados del Análisis</h1>
            <p className="text-sm text-text-secondary">
              {productResults.length} producto{productResults.length !== 1 ? 's' : ''} analizado{productResults.length !== 1 ? 's' : ''} con reseñas
            </p>
          </div>
          <button
            onClick={() => {
              setResults({});
              setAnalysisProgress({});
              setError('');
              setSelectedProductView(null);
            }}
            className="px-4 py-2.5 bg-accent-primary hover:bg-accent-hover text-white font-semibold rounded-xl transition text-sm shadow-sm flex items-center gap-2"
          >
            <FlaskConical size={16} /> Analizar de nuevo
          </button>
        </div>

        {/* ═══════════════ STORE OVERVIEW BANNER (Radar + Scores) ═══════════════ */}
        {storeOverall && (
          <div className="card bg-bg-card border border-border shadow-sm p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-accent-primary/10 flex items-center justify-center">
                <Store size={20} className="text-accent-primary" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-text-primary">Visión General de la Tienda</h2>
                <p className="text-xs text-text-secondary">Puntaje global y rendimiento en todas las categorías</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* KPI Row */}
              <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-4 bg-bg-secondary rounded-xl flex flex-col items-center justify-center">
                  <span className="text-text-secondary text-[10px] font-semibold mb-1">NPS Global</span>
                  <span className={`text-2xl font-extrabold font-mono ${storeOverall.nps_estimado >= 50 ? 'text-success' : storeOverall.nps_estimado > 0 ? 'text-warning' : 'text-danger'}`}>
                    {storeOverall.nps_estimado > 0 ? '+' : ''}{storeOverall.nps_estimado}
                  </span>
                </div>
                <div className="p-4 bg-bg-secondary rounded-xl flex flex-col items-center justify-center">
                  <span className="text-text-secondary text-[10px] font-semibold mb-1">Calificación</span>
                  <span className="text-2xl font-extrabold font-mono text-accent-primary">{storeOverall.calificacion_promedio?.toFixed(1) || '—'}★</span>
                </div>
                {renderGauge('Satisfacción', storeOverall.scores.satisfaccion)}
                {renderGauge('Calidad', storeOverall.scores.calidad_producto)}
                {renderGauge('Logística', storeOverall.scores.logistica)}
                {renderGauge('Atención', storeOverall.scores.atencion_cliente)}
                <div className="p-4 bg-bg-secondary rounded-xl flex flex-col items-center justify-center">
                  <span className="text-text-secondary text-[10px] font-semibold mb-1">Sentimiento</span>
                  <span className={`text-2xl font-extrabold font-mono ${(storeOverall.puntuacion_sentimiento || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                    {(storeOverall.puntuacion_sentimiento || 0) > 0 ? '+' : ''}{storeOverall.puntuacion_sentimiento || 0}
                  </span>
                </div>
                <div className="p-4 bg-bg-secondary rounded-xl flex flex-col items-center justify-center">
                  <span className="text-text-secondary text-[10px] font-semibold mb-1">Total Reseñas</span>
                  <span className="text-2xl font-extrabold font-mono text-text-primary">{storeOverall.total_reseñas}</span>
                </div>
              </div>

              {/* Radar Chart */}
              <div className="flex flex-col items-center justify-center p-4 bg-bg-secondary rounded-xl">
                <h3 className="text-xs font-bold text-text-primary mb-2">Perfil de Rendimiento</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={[
                    { subject: 'Satisfacción', A: storeOverall.scores.satisfaccion },
                    { subject: 'Calidad', A: storeOverall.scores.calidad_producto },
                    { subject: 'Logística', A: storeOverall.scores.logistica },
                    { subject: 'Atención', A: storeOverall.scores.atencion_cliente },
                  ]}>
                    <PolarGrid stroke="var(--color-border)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: 'var(--color-text-secondary)' }} />
                    <PolarRadiusAxis domain={[0, 10]} tick={{ fontSize: 9 }} />
                    <Radar name="Score" dataKey="A" stroke="#D97706" fill="#D97706" fillOpacity={0.25} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Expandable full store report */}
            <details className="mt-4">
              <summary className="cursor-pointer text-sm text-accent-primary hover:text-accent-hover font-semibold transition flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                Ver análisis completo de la tienda
              </summary>
              <div className="mt-6">
                {renderDashboardResult(storeOverall)}
              </div>
            </details>
          </div>
        )}

        {/* ═══════════════ PRODUCT CATALOG GRID ═══════════════ */}
        <div>
          <h2 className="text-xl font-bold text-text-primary mb-1">Catálogo de Productos Analizados</h2>
          <p className="text-sm text-text-secondary mb-6">Haz clic en un producto para ver su análisis individual detallado</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {productResults.map(([name, result]) => {
              const prodInfo = storeProducts.find(p => p.title === name);
              const prodReviewCount = storeReviews.filter(r => r.productName === name).length || result.total_reseñas;
              const sentimentPositive = result.distribucion_sentimiento.positivas > result.distribucion_sentimiento.negativas;

              return (
                <div
                  key={name}
                  onClick={() => setSelectedProductView(name)}
                  className="rounded-2xl border border-border bg-white cursor-pointer transition-all hover:shadow-lg hover:border-accent-primary/40 hover:scale-[1.02] flex flex-col overflow-hidden group"
                >
                  {/* Product Image */}
                  <div className="aspect-square bg-white border-b border-border flex items-center justify-center p-4 relative overflow-hidden">
                    {prodInfo?.thumbnail ? (
                      <img src={prodInfo.thumbnail} alt={name} className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-bg-secondary rounded-lg text-text-muted">
                        <Package size={48} strokeWidth={1} />
                      </div>
                    )}
                    {/* Sentiment badge overlay */}
                    <div className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${sentimentPositive ? 'bg-green-500' : 'bg-red-500'}`}>
                      {sentimentPositive ? '↑' : '↓'}
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-3 flex flex-col flex-1">
                    <h3 className="text-xs text-text-primary line-clamp-2 mb-2 font-medium leading-snug" title={name}>{name}</h3>

                    {prodInfo?.price ? (
                      <div className="mt-auto">
                        <span className="text-[10px] text-text-muted line-through">${(prodInfo.price * 1.2).toLocaleString()}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-lg font-medium text-text-primary">${prodInfo.price.toLocaleString()}</span>
                          <span className="text-[10px] font-bold text-green-600 bg-green-50 px-1 py-0.5 rounded">16% OFF</span>
                        </div>
                        <span className="text-[10px] font-semibold text-green-600">Envío gratis</span>
                      </div>
                    ) : (
                      <div className="mt-auto">
                        <span className="text-[10px] text-text-muted">{prodReviewCount} reseñas</span>
                      </div>
                    )}

                    {/* Analysis badge */}
                    <div className="mt-2 pt-2 border-t border-border border-dashed flex items-center justify-between">
                      <span className="text-[9px] text-text-muted font-medium flex items-center gap-1">
                        <Bot size={12} className="text-text-muted" />
                        Análisis AI
                      </span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        result.nps_estimado > 20 ? 'bg-green-100 text-green-700' :
                        result.nps_estimado < -10 ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        NPS {result.nps_estimado > 0 ? `+${result.nps_estimado}` : result.nps_estimado}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ================= UPLOAD/CONFIG MODE =================

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-bold text-text-primary mb-1">Analizar Reseñas</h1>
        <p className="text-text-secondary">Elige un método de entrada para procesar las reseñas de tus productos o negocios.</p>
      </div>

      {/* Mode Navigation */}
      <div className="border-b border-border flex gap-2">
        <button
          onClick={() => { setActiveMode('text'); setError(''); }}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold transition-all border-b-2 ${
            activeMode === 'text' ? 'border-accent-primary text-accent-primary' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <Type size={18} /> Texto Manual
        </button>
        <button
          onClick={() => { setActiveMode('store'); setError(''); }}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold transition-all border-b-2 ${
            activeMode === 'store' ? 'border-accent-primary text-accent-primary' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <Store size={18} /> Mi Tienda (E-commerce)
        </button>
        <button
          onClick={() => { setActiveMode('json'); setError(''); }}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold transition-all border-b-2 ${
            activeMode === 'json' ? 'border-accent-primary text-accent-primary' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <Folder size={18} /> Importar JSON
        </button>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 text-danger border border-red-200 rounded-xl text-sm flex items-center gap-2">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {/* Inputs block */}
      <div className="card p-8 bg-bg-card border border-border shadow-sm space-y-6">
        
        {/* 1. MODO TEXTO MANUAL */}
        {activeMode === 'text' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Nombre del Producto / Negocio</label>
                <input
                  type="text"
                  value={manualProductName}
                  onChange={(e) => setManualProductName(e.target.value)}
                  placeholder="Ej: Cafetera Premium X"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-bg-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary"
                />
              </div>
              <div className="flex items-end">
                <p className="text-xs text-text-secondary leading-normal">
                  * Las reseñas ingresadas se asociarán a este nombre de producto en tu catálogo histórico.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-text-primary mb-1.5 flex justify-between">
                <span>Reseñas de Clientes</span>
                <span className="text-xs font-mono text-text-secondary">{detectedReviews} detectadas</span>
              </label>
              <textarea
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder="Pega las reseñas aquí. Separa cada reseña presionando dos veces Enter (un espacio en blanco)."
                rows={10}
                className="w-full px-4 py-3 rounded-xl border border-border bg-bg-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary font-sans leading-relaxed"
              />
            </div>
          </div>
        )}

        {/* 2. MODO E-COMMERCE STORE */}
        {activeMode === 'store' && (
          <div className="space-y-6">
            {!storeConnected ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-text-primary mb-1">
                    {storePlatform === 'shopify' ? 'Analizar Tienda Shopify' : 'Analizar Productos de MercadoLibre'}
                  </h3>
                  <p className="text-xs text-text-secondary mb-1">
                    {storePlatform === 'shopify' 
                      ? <span>Ingresa la URL de una tienda Shopify o un producto para extraer su catálogo y reseñas mediante nuestro <span className="font-semibold text-accent-primary">Scraper Universal</span>.</span>
                      : <span>Ingresa cualquiera de estos formatos para traer reseñas reales vía la <span className="font-semibold text-accent-primary">API oficial de MercadoLibre</span> — sin scraping.</span>
                    }
                  </p>
                  
                  {storePlatform === 'mercadolibre' ? (
                    <ul className="text-xs text-text-muted list-disc list-inside space-y-0.5 mb-4">
                      <li><span className="font-mono bg-bg-secondary px-1 rounded">https://www.mercadolibre.cl/p/MLC123456</span> — URL de catálogo</li>
                      <li><span className="font-mono bg-bg-secondary px-1 rounded">MLC123456789</span> — ID directo</li>
                      <li><span className="font-mono bg-bg-secondary px-1 rounded">auriculares Sony</span> — búsqueda</li>
                    </ul>
                  ) : (
                    <ul className="text-xs text-text-muted list-disc list-inside space-y-0.5 mb-4">
                      <li><span className="font-mono bg-bg-secondary px-1 rounded">https://mitienda.com</span> — URL de la tienda entera</li>
                      <li><span className="font-mono bg-bg-secondary px-1 rounded">https://mitienda.com/products/zapato</span> — Producto específico</li>
                    </ul>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-semibold text-text-primary mb-1.5">Plataforma</label>
                    <select
                      value={storePlatform}
                      onChange={(e) => setStorePlatform(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-bg-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary"
                    >
                      <option value="mercadolibre">MercadoLibre (API Oficial ✓)</option>
                      <option value="shopify">Shopify (Scraper Universal ✓)</option>
                      <option value="googleshopping" disabled>Google Shopping (Próximamente)</option>
                      <option value="etsy" disabled>Etsy (Próximamente)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-text-primary mb-1.5">URL, ID de Producto o Búsqueda</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={storeDomain}
                        onChange={(e) => setStoreDomain(e.target.value)}
                        placeholder={storePlatform === 'shopify' ? "Ej: https://mitienda.com o .../products/zapatos" : "Ej: MLC123456789 o 'auriculares Sony'"}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-bg-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary"
                        onKeyDown={(e) => e.key === 'Enter' && handleFetchStore()}
                      />
                      <button
                        onClick={handleFetchStore}
                        disabled={storeLoading || !storeDomain.trim()}
                        className="px-5 py-2.5 bg-accent-primary hover:bg-accent-hover text-white font-semibold rounded-xl text-sm shadow-sm transition disabled:opacity-50 flex items-center gap-2"
                      >
                        <Search size={15} />
                        {storeLoading ? 'Buscando...' : 'Buscar'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 mb-2 mt-4 bg-bg-secondary/50 p-4 rounded-xl border border-border">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="useMockData"
                      checked={useMockData}
                      onChange={(e) => setUseMockData(e.target.checked)}
                      className="w-4 h-4 text-accent-primary bg-bg-primary border-border rounded focus:ring-accent-primary focus:ring-2"
                    />
                    <label htmlFor="useMockData" className="text-sm font-semibold text-text-primary cursor-pointer">
                      Activar datos mock (Demo ideal)
                    </label>
                  </div>
                  {useMockData && (
                    <div className="pl-6 mt-1 flex items-center gap-3 animate-fade-in">
                      <label className="text-xs text-text-secondary font-medium">Escenario de Demo:</label>
                      <select 
                        value={mockScenario} 
                        onChange={(e) => setMockScenario(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-border bg-bg-primary text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-primary"
                      >
                        <option value="random">🎲 Aleatorio</option>
                        <option value="tech_premium">💻 Tecnología Premium (Alto NPS)</option>
                        <option value="fashion_mixed">👕 Moda (NPS Mixto)</option>
                        <option value="crisis_furniture">🚨 Crisis (Bajo NPS)</option>
                      </select>
                    </div>
                  )}
                  <span className="text-xs text-text-muted pl-6">Usa datos de prueba predefinidos si no quieres consultar la API real.</span>
                </div>

                {/* Aviso de configuración si no hay credenciales ML */}
                <div className="flex items-start gap-3 p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-800">
                  <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-500" />
                  <span>
                    Para reseñas reales necesitas <span className="font-semibold">ML_CLIENT_ID</span> y <span className="font-semibold">ML_CLIENT_SECRET</span> en tu <code className="bg-amber-100 px-1 rounded">.env.local</code>.
                    {' '}Regístralos gratis en <a href="https://developers.mercadolibre.com" target="_blank" rel="noreferrer" className="underline font-semibold">developers.mercadolibre.com</a>.
                    {' '}Sin ellas, la búsqueda de texto funciona igual pero las reseñas requieren autenticación.
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between p-4 bg-green-50/50 border border-green-200 rounded-xl">
                <div>
                  <h3 className="text-sm font-bold text-success flex items-center gap-2">
                    <CheckCircle2 size={16} /> {sellerName ? `Tienda: ${sellerName}` : 'Productos encontrados vía API oficial'}
                  </h3>
                  <p className="text-xs text-text-secondary mt-1">
                    <span className="font-semibold capitalize">{storePlatform}</span> · {storeProducts.length} producto{storeProducts.length !== 1 ? 's' : ''} de la misma tienda · {storeReviews.length} reseña{storeReviews.length !== 1 ? 's' : ''} reales
                  </p>
                </div>
                <button
                  onClick={() => {
                    setStoreConnected(false);
                    setStoreProducts([]);
                    setStoreReviews([]);
                    setSellerName('');
                  }}
                  className="text-xs font-bold text-danger hover:underline px-3 py-1.5 bg-red-50 hover:bg-red-100 rounded-lg transition"
                >
                  Nueva Búsqueda
                </button>
              </div>
            )}

            {storeProducts.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-border animate-fade-in">
                <div className="flex gap-4">
                  <button
                    onClick={() => setAnalysisScope('store')}
                    className={`flex-1 p-4 rounded-xl border transition text-center ${analysisScope === 'store' ? 'border-accent-primary bg-accent-soft/10 text-accent-primary font-bold shadow-sm' : 'border-border text-text-secondary hover:border-border-hover hover:bg-bg-secondary'}`}
                  >
                    <Store size={18} className="mx-auto mb-1" /> Toda la Tienda
                  </button>
                  <button
                    onClick={() => setAnalysisScope('product')}
                    className={`flex-1 p-4 rounded-xl border transition text-center ${analysisScope === 'product' ? 'border-accent-primary bg-accent-soft/10 text-accent-primary font-bold shadow-sm' : 'border-border text-text-secondary hover:border-border-hover hover:bg-bg-secondary'}`}
                  >
                    <Target size={18} className="mx-auto mb-1" /> Productos Específicos
                  </button>
                </div>

                {analysisScope === 'product' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-2">
                    {storeProducts.map((p) => {
                      const isSelected = !!selectedStoreProducts[p.id];
                      return (
                        <div
                          key={p.id}
                          onClick={() => toggleStoreProduct(p.id)}
                          className={`p-3 rounded-xl border cursor-pointer transition flex items-center gap-3 bg-bg-primary ${
                            isSelected ? 'border-accent-primary/60 bg-accent-soft/20 shadow-sm' : 'border-border hover:border-border-hover'
                          }`}
                        >
                          <input type="checkbox" checked={isSelected} readOnly className="accent-accent-primary cursor-pointer" />
                          {p.thumbnail && (
                            <img src={p.thumbnail} alt={p.title} className="w-10 h-10 object-contain bg-white rounded-lg border border-border" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-text-primary truncate">{p.title}</p>
                            <p className="text-xs text-text-secondary">${p.price} • {(p as any).reviewCount || 0} reseñas</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
                  <label className="text-sm font-semibold text-text-primary">Modo de Análisis:</label>
                  <select
                    value={limitMode}
                    onChange={(e) => setLimitMode(e.target.value as 'test' | 'unlimited')}
                    className="px-3 py-1.5 rounded-lg border border-border bg-bg-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary"
                  >
                    <option value="test">Muestra Representativa (Rápido, ~100 max)</option>
                    <option value="unlimited">Análisis Completo (Todas las reseñas)</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. MODO JSON IMPORT */}
        {activeMode === 'json' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">Nombre de la Variable/Clave del Producto</label>
                <input
                  type="text"
                  value={productKey}
                  onChange={(e) => setProductKey(e.target.value)}
                  placeholder="Ej: producto o product_name"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-bg-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">Variable del Texto de la Reseña (Opcional)</label>
                <input
                  type="text"
                  value={textKey}
                  onChange={(e) => setTextKey(e.target.value)}
                  placeholder="Ej: description, reviewText, text"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-bg-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary font-mono"
                />
              </div>
              <div className="sm:col-span-2 flex items-end">
                <p className="text-xs text-text-secondary leading-normal">
                  * Indícale al sistema qué campo del JSON contiene el nombre del producto y cuál el texto de la reseña. Si dejas el texto vacío, la IA intentará detectarlo automáticamente.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-sm font-semibold text-text-primary mb-2">Subir archivo JSON</label>
              <div className="border-2 border-dashed border-border hover:border-accent-primary/50 transition rounded-2xl p-8 flex flex-col items-center justify-center bg-bg-primary relative cursor-pointer group">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <Folder className="mb-2 group-hover:scale-110 transition duration-300 text-text-muted" size={40} strokeWidth={1.5} />
                <span className="text-sm font-semibold text-text-primary">
                  {jsonFileName || 'Haz clic para seleccionar o arrastra tu archivo JSON'}
                </span>
                <span className="text-xs text-text-secondary mt-1">
                  Tamaño máximo 10MB. Debe contener una lista de objetos.
                </span>
              </div>
            </div>

            {jsonRawData.length > 0 && (
              <div className="p-4 bg-green-50/50 border border-green-200 rounded-xl text-sm flex justify-between items-center text-text-primary">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="text-success" size={16} /> Archivo cargado con éxito. Se detectaron <strong>{jsonRawData.length}</strong> registros de reseñas.</span>
                <button 
                  onClick={() => { setJsonRawData([]); setJsonFileName(''); setJsonFile(null); }} 
                  className="text-xs text-danger font-semibold hover:underline"
                >
                  Quitar archivo
                </button>
              </div>
            )}
          </div>
        )}

        {/* Action / Trigger Analysis button */}
        <div className="pt-6 border-t border-border flex justify-between items-center">
          <div className="text-sm text-text-secondary">
            {activeMode === 'text' && manualText.trim().length > 0 && (
              <span>Preparado para analizar {detectedReviews} reseñas.</span>
            )}
            {(activeMode === 'store' || activeMode === 'json') && storeProducts.length > 0 && (
              <span>
                {analysisScope === 'store' 
                  ? `Se analizarán ${storeReviews.length} reseñas consolidadas.` 
                  : `Se analizarán los productos seleccionados.`}
              </span>
            )}
            {activeMode === 'json' && jsonRawData.length > 0 && !storeConnected && (
              <span>Listo para procesar {jsonRawData.length} registros del JSON.</span>
            )}
          </div>

          {activeMode === 'json' && !storeConnected ? (
            <button
              onClick={handleProcessJsonLocal}
              disabled={loading || jsonRawData.length === 0}
              className="px-6 py-3 bg-accent-blue hover:bg-blue-600 text-white font-bold rounded-xl text-sm shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Procesar Archivo JSON
            </button>
          ) : (
            <button
              onClick={handleStartAnalysis}
              disabled={
                loading || 
                (activeMode === 'text' && !manualText.trim()) || 
                ((activeMode === 'store' || activeMode === 'json') && (storeProducts.length === 0 || (analysisScope === 'product' && !Object.values(selectedStoreProducts).some(Boolean))))
              }
              className="px-6 py-3 bg-accent-primary hover:bg-accent-hover text-white font-bold rounded-xl text-sm shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Procesando con AI...' : 'Comenzar Análisis'}
            </button>
          )}
        </div>
      </div>

      {/* Progress display overlay/card */}
      {Object.keys(analysisProgress).length > 0 && (
        <div className="card p-6 bg-bg-card border border-border shadow-sm space-y-4">
          <h3 className="font-bold text-text-primary text-base flex items-center gap-2">
            {loading && <span className="w-4 h-4 border-2 border-accent-primary/30 border-t-accent-primary rounded-full animate-spin"></span>}
            Progreso del Análisis Multi-Producto
          </h3>
          <div className="space-y-3">
            {Object.entries(analysisProgress).map(([name, prog]) => (
              <div key={name} className="flex justify-between items-center text-sm p-3 bg-bg-primary rounded-xl border border-border">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">📦</span>
                  <div>
                    <h4 className="font-bold text-text-primary">{name}</h4>
                    {prog.reviewCount && (
                      <p className="text-[10px] text-text-secondary font-mono">{prog.reviewCount} reseñas detectadas</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                    prog.status === 'completed' ? 'bg-green-100 text-success' :
                    prog.status === 'error' ? 'bg-red-100 text-danger' :
                    prog.status === 'analyzing' ? 'bg-amber-100 text-warning animate-pulse' :
                    prog.status === 'fetching' ? 'bg-blue-100 text-accent-blue animate-pulse' :
                    'bg-bg-secondary text-text-secondary'
                  }`}>
                    {prog.status === 'completed' ? 'Completado' :
                     prog.status === 'error' ? 'Error' :
                     prog.status === 'analyzing' ? 'Analizando...' :
                     prog.status === 'fetching' ? 'Descargando...' :
                     'En Espera'}
                  </span>
                  <p className="text-xs text-text-secondary italic max-w-xs truncate">{prog.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-text-secondary">Cargando módulo de análisis...</div>}>
      <AnalyzePageContent />
    </Suspense>
  );
}
