import { mockScenarios, MockScenarioId } from './mock-scenarios';
import { getRandomReviews } from './realistic-mock-reviews';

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

// ─── Shopify: buscar productos vía products.json y scraping ──────────────────────────

export async function searchShopifyProducts(
  input: string
): Promise<{ products: EcommerceProduct[]; sellerName: string; sellerId: string }> {
  const res = await fetch('/api/shopify/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Error buscando en Shopify: ${res.status}`);
  }

  const data = await res.json();
  return {
    products: data.products || [],
    sellerName: data.sellerName || 'Shopify Store',
    sellerId: data.sellerId || '',
  };
}

export async function fetchShopifyReviews(
  url: string,
  productId: number,
  productName: string
): Promise<EcommerceReview[]> {
  if (!url) return [];
  const res = await fetch('/api/shopify/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, productId, productName }),
  });

  if (!res.ok) {
    console.warn('Error fetching Shopify reviews');
    return [];
  }

  const data = await res.json();
  return data.reviews || [];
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
      allReviews = allReviews.concat(getRandomReviews(count, p.id, p.title));
    });

    // Extraer un posible nombre de tienda si vino un dominio
    let fallbackSeller = 'Demo Store';
    if (domain && domain.includes('.')) {
      fallbackSeller = domain.split('.')[0];
      fallbackSeller = fallbackSeller.charAt(0).toUpperCase() + fallbackSeller.slice(1) + ' (Simulado)';
    }

    return { products, reviews: allReviews, sellerName: fallbackSeller };
  }

  const isMeli =
    platform === 'mercadolibre' ||
    (domain.toLowerCase().includes('mercadolibre') || /^ML[A-Z]\d+$/i.test(domain.trim()) || domain.includes('/p/ML') || domain.includes('/ML') || /^\d{6,12}$/.test(domain.trim()));

  const isShopify = platform === 'shopify' || (!isMeli && domain.includes('.'));

  if (isShopify && domain.trim() !== '') {
    try {
      const { products, sellerName } = await searchShopifyProducts(domain);

      if (products.length === 0) {
        throw new Error('No se encontraron productos en esta tienda Shopify.');
      }

      // Fetch reviews for up to 5 products
      const reviewBatches = await Promise.allSettled(
        products.slice(0, 5).map((p) =>
          p.url ? fetchShopifyReviews(p.url, p.id, p.title) : Promise.resolve([] as EcommerceReview[])
        )
      );

      let allReviews: EcommerceReview[] = [];
      reviewBatches.forEach((result) => {
        if (result.status === 'fulfilled') allReviews = allReviews.concat(result.value);
      });

      return { products, reviews: allReviews, sellerName };
    } catch (error: any) {
      console.warn("Fallo en Shopify scraper, usando fallback sintético:", error.message);
      // Fallback a DummyJSON + Realistic Reviews
      return fetchStoreProductsAndReviews(domain, platform, true, 'random');
    }
  }

  if (isMeli && domain.trim() !== '') {
    try {
      // Usamos siempre la API oficial de MercadoLibre.
      // El scraper HTML no se usa aquí: ML sirve sus páginas con JS dinámico
      // y bloquea requests sin headless browser, por lo que la API es más
      // confiable para cualquier tipo de input (URL, ID, texto, tienda).
      const { products, sellerName } = await searchMercadoLibreProducts(domain);

      if (products.length === 0) {
        throw new Error(
          'No se encontraron productos. Prueba con una URL de producto, un ID (MLC…) o texto de búsqueda.'
        );
      }

      // Reseñas reales de los primeros 5 productos en paralelo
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
      console.error('[ML] Error con API oficial, usando fallback sintético:', error.message);
      return fetchStoreProductsAndReviews(domain, platform, true, 'random');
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
