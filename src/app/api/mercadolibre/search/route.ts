import { NextResponse } from 'next/server';
import { getMLAppToken } from '@/lib/ml-token';

// ─── Helpers de parseo ────────────────────────────────────────────────────────

function extractMLId(input: string): {
  type: 'store' | 'item' | 'catalog' | 'seller' | 'search';
  value: string;
} {
  const s = input.trim();

  // /tienda/NICKNAME
  const storeMatch = s.match(/\/tienda\/([^#?/]+)/i);
  if (storeMatch) return { type: 'store', value: storeMatch[1] };

  // /p/MLC123 (catálogo)
  const catalogMatch = s.match(/\/p\/(ML[A-Z]\d+)/i);
  if (catalogMatch) return { type: 'catalog', value: catalogMatch[1].toUpperCase() };

  // MLC en path directo o en parámetro
  const itemUrlMatch =
    s.match(/\/(ML[A-Z]\d{6,12})/i) || s.match(/item[_=](ML[A-Z]\d{6,12})/i);
  if (itemUrlMatch) return { type: 'item', value: itemUrlMatch[1].toUpperCase() };

  // URL con slug (ej: mercadolibre.cl/nombre-producto_JM)
  const slugMatch = s.match(/mercadolibre\.[a-z.]+\/([^?#]+)/i);
  if (slugMatch) {
    const segment = slugMatch[1];
    const mlcInSlug = segment.match(/(ML[A-Z]\d{6,12})/i);
    if (mlcInSlug) return { type: 'item', value: mlcInSlug[1].toUpperCase() };
    const cleanSlug = segment.replace(/_JM$/i, '').replace(/-+/g, ' ').trim();
    return { type: 'search', value: cleanSlug };
  }

  // ID directo MLC123456789
  const directId = s.match(/^(ML[A-Z]\d{6,12})$/i);
  if (directId) return { type: 'item', value: directId[1].toUpperCase() };

  // ID numérico de vendedor
  const numericId = s.match(/^(\d{6,15})$/);
  if (numericId) return { type: 'seller', value: numericId[1] };

  return { type: 'search', value: s };
}

function detectSiteId(input: string, fallback = 'MLC'): string {
  const siteMap: Record<string, string> = {
    'mercadolibre.cl': 'MLC',
    'mercadolibre.com.ar': 'MLA',
    'mercadolibre.com.br': 'MLB',
    'mercadolibre.com.mx': 'MLM',
    'mercadolibre.com.co': 'MCO',
    'mercadolibre.com.pe': 'MPE',
    'mercadolibre.com.uy': 'MLU',
    'mercadolibre.com': 'MLA',
  };
  for (const [domain, site] of Object.entries(siteMap)) {
    if (input.includes(domain)) return site;
  }
  return fallback || 'MLC';
}

function normalizeSearchResult(item: Record<string, unknown>) {
  const seller = item.seller as Record<string, unknown> | undefined;
  const sellerReputation = item.seller_reputation as Record<string, unknown> | undefined;
  const transactions = sellerReputation?.transactions as Record<string, unknown> | undefined;
  const ratings = transactions?.ratings as Record<string, unknown> | undefined;

  return {
    id: item.id,
    mlId: item.id,
    title: item.title,
    description: item.title,
    category: item.category_id || 'Producto',
    price: item.price || 0,
    currencyId: item.currency_id || 'CLP',
    rating: (ratings?.positive as number) || 0,
    reviewCount: (transactions?.completed as number) || 0,
    thumbnail: item.thumbnail || '',
    url: item.permalink || '',
    source: 'search',
    catalogProductId: item.catalog_product_id || null,
    sellerId: seller?.id || item.seller_id,
  };
}

// ─── Obtener todos los productos de un vendedor ───────────────────────────────

async function getProductsBySellerId(
  sellerId: string | number,
  siteId: string,
  auth: Record<string, string>
): Promise<{ products: ReturnType<typeof normalizeSearchResult>[]; sellerName: string }> {
  const res = await fetch(
    `https://api.mercadolibre.com/sites/${siteId}/search?seller_id=${sellerId}&limit=20`,
    { headers: auth, cache: 'no-store' }
  );

  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as Record<string, unknown>;
    throw new Error(
      `No se pudieron obtener los productos de la tienda (${res.status}): ${body.message || ''}`
    );
  }

  const data = await res.json() as { results?: Record<string, unknown>[] };
  const results = data.results || [];

  if (results.length === 0) {
    throw new Error('Esta tienda no tiene productos publicados visibles.');
  }

  const firstSeller = results[0]?.seller as Record<string, unknown> | undefined;
  const sellerName = (firstSeller?.nickname as string) || String(sellerId);
  const products = results.map(normalizeSearchResult);

  return { products, sellerName };
}

// ─── Handler principal ────────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const { input, site } = await request.json() as { input?: string; site?: string };

    if (!input?.trim()) {
      return NextResponse.json(
        { error: 'Ingresa una URL, ID de producto o término de búsqueda.' },
        { status: 400 }
      );
    }

    const token = await getMLAppToken();
    const auth: Record<string, string> = token
      ? { Authorization: `Bearer ${token}`, Accept: 'application/json' }
      : { Accept: 'application/json' };

    console.log('[ML Search] token:', token ? 'OK' : 'SIN TOKEN');

    const parsed = extractMLId(input);
    const siteId = detectSiteId(input, site || 'MLC');
    console.log('[ML Search] parsed:', parsed, '| site:', siteId);

    // ── Caso 1: /tienda/NICKNAME ─────────────────────────────────────────────
    if (parsed.type === 'store') {
      // ML no permite buscar por nickname directamente; buscamos por texto
      // y confirmamos seller.nickname
      const nick = parsed.value.replace(/-/g, ' ');
      const searchRes = await fetch(
        `https://api.mercadolibre.com/sites/${siteId}/search?q=${encodeURIComponent(nick)}&limit=5`,
        { headers: auth, cache: 'no-store' }
      );
      if (!searchRes.ok)
        throw new Error(`Error buscando tienda "${parsed.value}" (${searchRes.status})`);

      const searchData = await searchRes.json() as { results?: Record<string, unknown>[] };
      const results = searchData.results || [];
      if (results.length === 0)
        throw new Error(`No se encontraron productos para la tienda "${parsed.value}"`);

      const nickLower = parsed.value.toLowerCase();
      const match =
        results.find((r) => {
          const seller = r.seller as Record<string, unknown> | undefined;
          return (
            (seller?.nickname as string | undefined)
              ?.toLowerCase()
              .replace(/[^a-z0-9]/g, '') === nickLower.replace(/[^a-z0-9]/g, '')
          );
        }) || results[0];

      const matchSeller = match.seller as Record<string, unknown> | undefined;
      const sellerId = matchSeller?.id || match.seller_id;
      const { products, sellerName } = await getProductsBySellerId(sellerId as string, siteId, auth);
      return NextResponse.json({ products, siteId, sellerName, sellerId, source: 'store_url' });
    }

    // ── Caso 2: ID o URL de ítem ─────────────────────────────────────────────
    if (parsed.type === 'item') {
      const itemRes = await fetch(
        `https://api.mercadolibre.com/items/${parsed.value}?attributes=id,title,seller_id,catalog_product_id`,
        { headers: auth, cache: 'no-store' }
      );
      if (!itemRes.ok)
        throw new Error(`Item ${parsed.value} no encontrado (${itemRes.status})`);

      const item = await itemRes.json() as { seller_id: string | number };
      const { products, sellerName } = await getProductsBySellerId(item.seller_id, siteId, auth);
      return NextResponse.json({
        products,
        siteId,
        sellerName,
        sellerId: item.seller_id,
        source: 'store_from_item',
      });
    }

    // ── Caso 3: catálogo /p/MLC… ─────────────────────────────────────────────
    if (parsed.type === 'catalog') {
      let sellerId: string | number | null = null;

      const catRes = await fetch(
        `https://api.mercadolibre.com/sites/${siteId}/search?catalog_product_id=${parsed.value}&limit=1`,
        { headers: auth, cache: 'no-store' }
      );
      if (catRes.ok) {
        const catData = await catRes.json() as { results?: Record<string, unknown>[] };
        const first = catData.results?.[0];
        if (first) {
          const s = first.seller as Record<string, unknown> | undefined;
          sellerId = (s?.id as string | number) || (first.seller_id as string | number);
        }
      }

      if (!sellerId) {
        const fallbackRes = await fetch(
          `https://api.mercadolibre.com/sites/${siteId}/search?q=${parsed.value}&limit=1`,
          { headers: auth, cache: 'no-store' }
        );
        if (fallbackRes.ok) {
          const fb = await fallbackRes.json() as { results?: Record<string, unknown>[] };
          const first = fb.results?.[0];
          if (first) {
            const s = first.seller as Record<string, unknown> | undefined;
            sellerId = (s?.id as string | number) || (first.seller_id as string | number);
          }
        }
      }

      if (!sellerId)
        throw new Error(`No se encontró ninguna tienda para el catálogo ${parsed.value}`);

      const { products, sellerName } = await getProductsBySellerId(String(sellerId), siteId, auth);
      return NextResponse.json({ products, siteId, sellerName, sellerId, source: 'store_from_catalog' });
    }

    // ── Caso 4: ID numérico de vendedor ──────────────────────────────────────
    if (parsed.type === 'seller') {
      const { products, sellerName } = await getProductsBySellerId(parsed.value, siteId, auth);
      return NextResponse.json({
        products,
        siteId,
        sellerName,
        sellerId: parsed.value,
        source: 'seller_id',
      });
    }

    // ── Caso 5: texto libre ───────────────────────────────────────────────────
    const searchRes = await fetch(
      `https://api.mercadolibre.com/sites/${siteId}/search?q=${encodeURIComponent(parsed.value)}&limit=1`,
      { headers: auth, cache: 'no-store' }
    );
    if (!searchRes.ok)
      throw new Error(`Error buscando en MercadoLibre: ${searchRes.status}`);

    const searchData = await searchRes.json() as { results?: Record<string, unknown>[] };
    const firstResult = searchData.results?.[0];
    if (!firstResult)
      throw new Error(`No se encontraron resultados para "${parsed.value}".`);

    const firstSeller = firstResult.seller as Record<string, unknown> | undefined;
    const sellerId = firstSeller?.id || firstResult.seller_id;
    const { products, sellerName } = await getProductsBySellerId(String(sellerId), siteId, auth);
    return NextResponse.json({
      products,
      siteId,
      sellerName,
      sellerId,
      source: 'store_from_search',
      searchTerm: parsed.value,
    });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Error buscando en MercadoLibre';
    console.error('[ML Search]', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
