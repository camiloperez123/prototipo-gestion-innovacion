const fs = require('fs');
const path = './src/app/(dashboard)/analyze/page.tsx';
let content = fs.readFileSync(path, 'utf8');

// 1. Add imports
content = content.replace(
  "import { LineChart, Line",
  "import { fetchStoreProductsAndReviews, getStratifiedSample, EcommerceProduct, EcommerceReview } from '@/lib/ecommerce-api';\nimport { LineChart, Line"
);

// 2. Change activeMode type
content = content.replace(
  "useState<'text' | 'google' | 'json'>('text')",
  "useState<'text' | 'store' | 'json'>('store')"
);

// 3. Replace google states with store states
content = content.replace(
  "// Google Reviews states",
  `// Store Analysis states
  const [storeLoading, setStoreLoading] = useState(false);
  const [storeProducts, setStoreProducts] = useState<EcommerceProduct[]>([]);
  const [storeReviews, setStoreReviews] = useState<EcommerceReview[]>([]);
  const [selectedStoreProducts, setSelectedStoreProducts] = useState<Record<number, boolean>>({});
  
  // Analysis Options
  const [analysisScope, setAnalysisScope] = useState<'store' | 'product'>('store');
  const [limitMode, setLimitMode] = useState<'test' | 'unlimited'>('test');`
);

// Remove the old Google states: searchQuery, searchingMaps, mapResults, selectedPlaces
content = content.replace(/const \[searchQuery.*?setSelectedPlaces\(\{.*?\}\);/s, '');

// Replace the handleStartAnalysis logic for Google with Store
const oldGoogleLogicRegex = /\} else if \(activeMode === 'google'\) \{[\s\S]*?\} else if \(activeMode === 'json'\) \{/;
const newStoreLogic = `} else if (activeMode === 'store') {
        // --- MODO STORE ---
        if (storeReviews.length === 0) throw new Error('Carga los datos de tu tienda primero.');

        let targetReviews: EcommerceReview[] = [];
        let analysisName = '';

        if (analysisScope === 'store') {
          targetReviews = storeReviews;
          analysisName = 'Análisis de Tienda Completa';
        } else {
          const selectedIds = Object.keys(selectedStoreProducts).filter(id => selectedStoreProducts[Number(id)]);
          if (selectedIds.length === 0) throw new Error('Selecciona al menos un producto para analizar.');
          const pid = Number(selectedIds[0]);
          targetReviews = storeReviews.filter(r => r.productId === pid);
          const pName = storeProducts.find(p => p.id === pid)?.title || 'Producto';
          analysisName = 'Producto: ' + pName;
        }

        const maxLimit = limitMode === 'test' ? 100 : null;
        const sampledReviews = getStratifiedSample(targetReviews, maxLimit);
        
        if (sampledReviews.length === 0) throw new Error('No hay reseñas para analizar.');

        setAnalysisProgress({
          [analysisName]: { status: 'analyzing', message: 'Analizando ' + sampledReviews.length + ' reseñas estratificadas...', reviewCount: sampledReviews.length }
        });

        try {
          const reviewsText = sampledReviews.map(r => '[' + r.productName + '] ' + r.rating + ' estrellas: ' + r.comment).join('\\n\\n');
          const analyzeRes = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reviews: reviewsText })
          });
          
          if (!analyzeRes.ok) throw new Error('Fallo al analizar en la API.');
          const analysisData: AnalysisResult = await analyzeRes.json();
          
          const record = saveAnalysis(user.id, analysisName, analysisData, sampledReviews.length, undefined, analysisName);
          setResults({ [analysisName]: { ...analysisData, recordId: record.id } });
          setActiveResultTab(analysisName);
          
          setAnalysisProgress(prev => ({ ...prev, [analysisName]: { ...prev[analysisName], status: 'completed', message: 'Completado' }}));
        } catch(err: any) {
          setAnalysisProgress(prev => ({ ...prev, [analysisName]: { ...prev[analysisName], status: 'error', message: err.message || 'Error' }}));
        }
      } else if (activeMode === 'json') {`;

content = content.replace(oldGoogleLogicRegex, newStoreLogic);

// Add the fetchStore functionality
content = content.replace(
  "// Buscar negocios en Google Maps",
  `// Fetch Store Products
  const handleFetchStore = async () => {
    setStoreLoading(true);
    setError('');
    try {
      const data = await fetchStoreProductsAndReviews();
      setStoreProducts(data.products);
      setStoreReviews(data.reviews);
      const initialSelection: Record<number, boolean> = {};
      data.products.forEach((p: EcommerceProduct) => initialSelection[p.id] = false);
      setSelectedStoreProducts(initialSelection);
    } catch (err: any) {
      setError(err.message || 'Error al conectar con la tienda');
    } finally {
      setStoreLoading(false);
    }
  };

  // Toggle selection
  const toggleStoreProduct = (id: number) => {
    setSelectedStoreProducts(prev => {
      // Si el alcance es producto específico, deseleccionamos los demás
      if (analysisScope === 'product') {
        const next = { ...prev };
        Object.keys(next).forEach(k => next[Number(k)] = false);
        next[id] = true;
        return next;
      }
      return { ...prev, [id]: !prev[id] };
    });
  };`
);
content = content.replace(/const handleMapsSearch[\s\S]*?finally \{\s*setSearchingMaps\(false\);\s*\}\s*\};\s*(\/\/ Toggle selección de negocio[\s\S]*?\}\s*\}\;)?/g, '');


fs.writeFileSync(path, content);
console.log('Done refactoring logic');
