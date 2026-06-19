import { mockScenarios, MockScenarioId } from './mock-scenarios';

export interface EcommerceProduct {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  thumbnail: string;
  // Campos extra de MercadoLibre
  _mlId?: string;
  _catalogProductId?: string | null;
  _reviewCount?: number;
  _url?: string;
}

export interface EcommerceReview {
  id: string;
  productId: number;
  productName: string;
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  verified?: boolean;
}

// ─── Templates para fallback de demostración (DummyJSON) ─────────────────────
const POSITIVE_TEMPLATES = [
  "Excelente producto, lo recomiendo muchísimo.",
  "Cumple con todo lo prometido. Muy buena calidad.",
  "Increíble, superó mis expectativas.",
  "Muy buen precio para la calidad que ofrece.",
  "Llegó a tiempo y funciona perfectamente."
];

const NEUTRAL_TEMPLATES = [
  "Está bien, pero podría mejorar.",
  "Cumple su función, sin más.",
  "Calidad aceptable por el precio.",
  "El producto está bien, pero el envío tardó bastante.",
  "Regular, esperaba un poco más."
];

const NEGATIVE_TEMPLATES = [
  "Muy mala calidad, se rompió al primer uso.",
  "No lo recomiendo para nada, dinero tirado.",
  "Llegó roto y el soporte no me ayuda.",
  "Pésimo producto, no cumple lo que promete.",
  "La descripción es engañosa."
];

function generateMockReviewsForProduct(product: EcommerceProduct, count: number): EcommerceReview[] {
  const reviews: EcommerceReview[] = [];
  const positiveChance = product.rating / 5;
  const neutralChance = 0.2;

  for (let i = 0; i < count; i++) {
    const rand = Math.random();
    let templateArray = NEGATIVE_TEMPLATES;
    let rating = Math.floor(Math.random() * 2) + 1;

    if (rand < positiveChance) {
      templateArray = POSITIVE_TEMPLATES;
      rating = Math.floor(Math.random() * 2) + 4;
    } else if (rand < positiveChance + neutralChance) {
      templateArray = NEUTRAL_TEMPLATES;
      rating = 3;
    }

    const comment = templateArray[Math.floor(Math.random() * templateArray.length)];
    reviews.push({
      id: `rev_${product.id}_${i}`,
      productId: product.id,
      productName: product.title,
      rating,
      comment: `${comment} (Reseña #${i + 1} de ${product.title})`,
      date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
      reviewerName: `Cliente ${Math.floor(Math.random() * 1000)}`
    });
  }

  return reviews;
}

// ─── MercadoLibre: buscar productos vía API oficial ──────────────────────────

/**
 * Busca productos en MercadoLibre, siempre delimitados a la misma tienda.
 * - URL/ID de ítem → detecta vendedor → trae TODOS sus productos
 * - Texto libre    → primer resultado → detecta vendedor → ídem
 * Retorna los productos normalizados + metadata de la tienda.
 */
export async function searchMercadoLibreProducts(
  input: string,
  site = 'MLC'
): Promise<{ products: EcommerceProduct[]; sellerName: string; sellerId: string }> {
  const res = await fetch('/api/mercadolibre/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input, site }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Error buscando en MercadoLibre: ${res.status}`);
  }

  const data = await res.json();
  const products: EcommerceProduct[] = (data.products || []).map((p: any, idx: number) => ({
    id: idx + 1,
    title: p.title,
    description: p.description || p.category || '',
    category: p.category || 'MercadoLibre',
    price: p.price || 0,
    rating: p.rating || 0,
    thumbnail: p.thumbnail || '',
    _mlId: p.mlId,
    _catalogProductId: p.catalogProductId ?? null,
    _reviewCount: p.reviewCount || 0,
    _url: p.url,
  }));

  return {
    products,
    sellerName: data.sellerName || 'Tienda',
    sellerId: String(data.sellerId || ''),
  };
}

/**
 * Obtiene reseñas reales de un producto de MercadoLibre desde la API oficial.
 */
export async function fetchMercadoLibreReviews(
  mlId: string,
  catalogProductId: string | null,
  productId: number,
  productName: string,
  limit = 100
): Promise<EcommerceReview[]> {
  const res = await fetch('/api/mercadolibre/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ itemId: mlId, catalogProductId, limit }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Error obteniendo reviews de MercadoLibre');
  }

  const data = await res.json();
  return (data.reviews || []).map((r: any) => ({
    ...r,
    productId,
    productName,
  }));
}

/**
 * Obtiene productos y reseñas para el modo E-commerce store.
 *
 * MercadoLibre (demo pública):
 *   Recibe cualquier input → detecta la tienda del primer producto → trae
 *   TODOS los productos de esa misma tienda + sus reseñas reales.
 *   No requiere que el usuario esté logueado (Client Credentials o sin token).
 *
 * Otras plataformas / sin input:
 *   Fallback a DummyJSON con reviews sintéticas.
 *
 * Retorna también `sellerName` para mostrarlo en la UI.
 */
export async function fetchStoreProductsAndReviews(
  domain: string = '',
  platform: string = '',
  useMockData: boolean = false,
  mockScenario: string = 'random'
): Promise<{ products: EcommerceProduct[]; reviews: EcommerceReview[]; sellerName?: string }> {

  if (useMockData) {
    if (mockScenario !== 'random' && mockScenarios[mockScenario as Exclude<MockScenarioId, 'random'>]) {
      const scenario = mockScenarios[mockScenario as Exclude<MockScenarioId, 'random'>];
      const products = scenario.products;
      let allReviews: EcommerceReview[] = [];
      products.forEach((p, index) => {
        let count = Math.floor(Math.random() * 80) + 20;
        if (index === 0) count = 250;
        allReviews = allReviews.concat(scenario.generateReviews(p, count));
      });
      return { products, reviews: allReviews, sellerName: scenario.sellerName };
    }

    // ─── Fallback: DummyJSON con reviews sintéticas (demo sin ML) ────────────
    const res = await fetch('https://dummyjson.com/products?limit=15');
    if (!res.ok) throw new Error('Fallo al obtener productos de demostración');

    const data = await res.json();
    const products: EcommerceProduct[] = data.products;

    let allReviews: EcommerceReview[] = [];
    products.forEach((p, index) => {
      let count = Math.floor(Math.random() * 45) + 5;
      if (index === 0) count = 300;
      if (index === 1) count = 150;
      allReviews = allReviews.concat(generateMockReviewsForProduct(p, count));
    });

    return { products, reviews: allReviews, sellerName: 'Demo Store' };
  }

  const isMeli =
    platform === 'mercadolibre' ||
    domain.toLowerCase().includes('mercadolibre') ||
    /^ML[A-Z]\d+$/i.test(domain.trim()) ||
    domain.includes('/p/ML') ||
    domain.includes('/ML') ||
    /^\d{6,12}$/.test(domain.trim()); // seller_id numérico

  if (isMeli && domain.trim() !== '') {
    try {
      // 1. Intentamos usar el scraper si parece ser una URL de producto directa
      if (domain.includes('mercadolibre') && (domain.includes('/p/ML') || domain.includes('-JM') || domain.includes('/ML'))) {
        const scrapeRes = await fetch('/api/mercadolibre/scrape', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: domain }),
        });
        
        if (scrapeRes.ok) {
          const scrapedData = await scrapeRes.json();
          if (scrapedData.products && scrapedData.products.length > 0) {
            return {
              products: scrapedData.products,
              reviews: scrapedData.reviews,
              sellerName: scrapedData.sellerName
            };
          }
        }
      }

      // Paso 2: productos reales de la tienda (vía API oficial - que podría fallar por permisos)
      const { products, sellerName } = await searchMercadoLibreProducts(domain);

      if (products.length === 0) {
        throw new Error(
          'No se encontraron productos. Prueba con una URL de producto, un ID (MLC…) o texto de búsqueda.'
        );
      }

      // Paso 3: reseñas reales de los primeros 5 productos en paralelo
      const reviewBatches = await Promise.allSettled(
        products.slice(0, 5).map((p) =>
          p._mlId
            ? fetchMercadoLibreReviews(p._mlId, p._catalogProductId ?? null, p.id, p.title, 50)
            : Promise.resolve([] as EcommerceReview[])
        )
      );

      let allReviews: EcommerceReview[] = [];
      reviewBatches.forEach((result) => {
        if (result.status === 'fulfilled') allReviews = allReviews.concat(result.value);
      });

      return { products, reviews: allReviews, sellerName };
    } catch (error: any) {
      console.warn("Fallo en la conexión oficial o scraper de ML:", error.message);
      
      // En lugar de romper la app con un error, hacemos un fallback automático a los datos mock.
      // Extraemos el nombre de la tienda o búsqueda para personalizar el fallback.
      let fallbackName = 'Demo Store';
      const storeMatch = domain.match(/\/tienda\/([^#?/]+)/i);
      if (storeMatch) {
        fallbackName = storeMatch[1].replace(/-/g, ' ').toUpperCase() + ' (Simulado)';
      } else if (!domain.includes('http')) {
        fallbackName = domain + ' (Simulado)';
      } else {
        fallbackName = 'Producto Simulado';
      }

      // ─── Fallback automático a DummyJSON ────────────
      const res = await fetch('https://dummyjson.com/products?limit=15');
      if (!res.ok) throw new Error('Fallo al obtener productos de demostración');
  
      const data = await res.json();
      const products: EcommerceProduct[] = data.products;
  
      let allReviews: EcommerceReview[] = [];
      products.forEach((p, index) => {
        let count = Math.floor(Math.random() * 45) + 5;
        if (index === 0) count = 300;
        if (index === 1) count = 150;
        // Personalizar el nombre del producto en el mock
        p.title = `${p.title} - ${fallbackName.replace(' (Simulado)', '')}`;
        allReviews = allReviews.concat(generateMockReviewsForProduct(p, count));
      });
  
      return { products, reviews: allReviews, sellerName: fallbackName };
    }
  }

  // Fallback final para otras plataformas
  throw new Error('Plataforma no soportada. Usa una URL de Mercado Libre.');
}

/**
 * Muestreo estratificado: mantiene proporciones por producto.
 * Si maxLimit es null devuelve todas las reseñas (modo ilimitado).
 */
export function getStratifiedSample(
  reviews: EcommerceReview[],
  maxLimit: number | null
): EcommerceReview[] {
  if (!maxLimit || reviews.length <= maxLimit) return reviews;

  const grouped: Record<number, EcommerceReview[]> = {};
  reviews.forEach((r) => {
    if (!grouped[r.productId]) grouped[r.productId] = [];
    grouped[r.productId].push(r);
  });

  const totalReviews = reviews.length;
  const sampledReviews: EcommerceReview[] = [];
  let remainingLimit = maxLimit;

  const productIds = Object.keys(grouped).map(Number);
  for (let i = 0; i < productIds.length; i++) {
    const pid = productIds[i];
    const prodReviews = grouped[pid];
    const proportion = prodReviews.length / totalReviews;

    let sampleSize =
      i === productIds.length - 1
        ? remainingLimit
        : Math.round(proportion * maxLimit);
    sampleSize = Math.min(sampleSize, prodReviews.length);

    const shuffled = [...prodReviews].sort(() => 0.5 - Math.random());
    sampledReviews.push(...shuffled.slice(0, sampleSize));
    remainingLimit -= sampleSize;
  }

  return sampledReviews.sort(() => 0.5 - Math.random());
}
