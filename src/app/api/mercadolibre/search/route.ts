import { NextResponse } from 'next/server';

function extractMLId(input: string): { type: 'store' | 'item' | 'catalog' | 'seller' | 'search'; value: string } {
  const s = input.trim();

  // /tienda/NICKNAME
  const storeMatch = s.match(/\/tienda\/([^#?/]+)/i);
  if (storeMatch) return { type: 'store', value: storeMatch[1] };

  // /p/MLC123 (catalogo)
  const catalogMatch = s.match(/\/p\/(ML[A-Z]\d+)/i);
  if (catalogMatch) return { type: 'catalog', value: catalogMatch[1].toUpperCase() };

  // MLC en path directo
  const itemUrlMatch = s.match(/\/(ML[A-Z]\d{6,12})/i) || s.match(/item[_=](ML[A-Z]\d{6,12})/i);
  if (itemUrlMatch) return { type: 'item', value: itemUrlMatch[1].toUpperCase() };

  // URL con slug (mercadolibre.cl/nombre-producto_JM)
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

  // ID numerico de vendedor
  const numericId = s.match(/^(\d{6,15})$/);
  if (numericId) return { type: 'seller', value: numericId[1] };

  return { type: 'search', value: s };
}

function detectSiteId(input: string, fallback: string): string {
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

async function getAppToken(): Promise<string | null> {
  const clientId = process.env.ML_CLIENT_ID;
  const clientSecret = process.env.ML_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  const res = await fetch('https://api.mercadolibre.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    }),
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const d = await res.json();
  return d.access_token ?? null;
}

async function getProductsBySellerId(
  sellerId: string | number,
  siteId: string,
  auth: Record<string, string>
): Promise<{ products: any[]; sellerName: string }> {
  const res = await fetch(
    `https://api.mercadolibre.com/sites/${siteId}/search?seller_id=${sellerId}&limit=20`,
    { headers: auth, cache: 'no-store' }
  );
  if (!res.ok) {
    throw new Error(`No se pudieron obtener los productos de la tienda (${res.status})`);
  }
  const data = await res.json();
  const results: any[] = data.results || [];
  if (results.length === 0) {
    throw new Error('Esta tienda no tiene productos publicados visibles.');
  }
  const sellerName: string = results[0]?.seller?.nickname || String(sellerId);
  const products = results.map(normalizeSearchResult);
  return { products, sellerName };
}

export async function POST(request: Request) {
  try {
    const { input, site } = await request.json();
    if (!input?.trim()) {
      return NextResponse.json(
        { error: 'Ingresa una URL, ID de producto o termino de busqueda.' },
        { status: 400 }
      );
    }

    const token = await getAppToken();
    const auth: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
    console.log('[ML Search] token:', token ? 'OK' : 'SIN TOKEN - verificar .env.local');

    const parsed = extractMLId(input);
    console.log('[ML Search] parsed:', parsed);
    const siteId = detectSiteId(input, site || 'MLC');

    // Caso 1: URL de tienda /tienda/NICKNAME
    // ML no tiene ?nickname= en search — buscamos el nickname como texto
    // y filtramos el primer resultado cuyo seller.nickname coincida
    if (parsed.type === 'store') {
      const nick = parsed.value.replace(/-/g, ' ');
      const searchRes = await fetch(
        `https://api.mercadolibre.com/sites/${siteId}/search?q=${encodeURIComponent(nick)}&limit=5`,
        { headers: auth, cache: 'no-store' }
      );
      if (!searchRes.ok) throw new Error(`Error buscando tienda "${parsed.value}" (${searchRes.status})`);
      const searchData = await searchRes.json();
      const results: any[] = searchData.results || [];
      if (results.length === 0) throw new Error(`No se encontraron productos para la tienda "${parsed.value}"`);
      // Intentar encontrar el vendedor cuyo nickname coincida con el de la URL
      const nickLower = parsed.value.toLowerCase();
      const match = results.find((r: any) =>
        r.seller?.nickname?.toLowerCase().replace(/[^a-z0-9]/g, '') ===
        nickLower.replace(/[^a-z0-9]/g, '')
      ) || results[0];
      const sellerId = match.seller?.id || match.seller_id;
      const { products, sellerName } = await getProductsBySellerId(sellerId, siteId, auth);
      return NextResponse.json({ products, siteId, sellerName, sellerId, source: 'store_url' });
    }

    // Caso 2: ID o URL de item -> seller_id -> tienda
    if (parsed.type === 'item') {
      const itemRes = await fetch(
        `https://api.mercadolibre.com/items/${parsed.value}?attributes=id,title,seller_id,catalog_product_id`,
        { headers: { ...auth, Accept: 'application/json' }, cache: 'no-store' }
      );
      if (!itemRes.ok) throw new Error(`Item ${parsed.value} no encontrado (${itemRes.status})`);
      const item = await itemRes.json();
      const { products, sellerName } = await getProductsBySellerId(item.seller_id, siteId, auth);
      return NextResponse.json({ products, siteId, sellerName, sellerId: item.seller_id, source: 'store_from_item' });
    }

    // Caso 3: catalogo -> buscar por texto del catalogo -> primer item -> seller_id -> tienda
    // (catalog_product_id en search requiere token elevado; usamos busqueda por texto como fallback)
    if (parsed.type === 'catalog') {
      // Primero intentar con catalog_product_id
      const catRes = await fetch(
        `https://api.mercadolibre.com/sites/${siteId}/search?catalog_product_id=${parsed.value}&limit=1`,
        { headers: auth, cache: 'no-store' }
      );
      let sellerId: string | number | null = null;
      if (catRes.ok) {
        const catData = await catRes.json();
        const firstItem = catData.results?.[0];
        if (firstItem) sellerId = firstItem.seller?.id || firstItem.seller_id;
      }
      // Si fallo, buscar el ID como texto (devuelve productos relacionados)
      if (!sellerId) {
        const fallbackRes = await fetch(
          `https://api.mercadolibre.com/sites/${siteId}/search?q=${parsed.value}&limit=1`,
          { headers: auth, cache: 'no-store' }
        );
        if (fallbackRes.ok) {
          const fallbackData = await fallbackRes.json();
          const first = fallbackData.results?.[0];
          if (first) sellerId = first.seller?.id || first.seller_id;
        }
      }
      if (!sellerId) throw new Error(`No se encontro ninguna tienda para el catalogo ${parsed.value}`);
      const { products, sellerName } = await getProductsBySellerId(sellerId, siteId, auth);
      return NextResponse.json({ products, siteId, sellerName, sellerId, source: 'store_from_catalog' });
    }

    // Caso 4: ID numerico de vendedor
    if (parsed.type === 'seller') {
      const { products, sellerName } = await getProductsBySellerId(parsed.value, siteId, auth);
      return NextResponse.json({ products, siteId, sellerName, sellerId: parsed.value, source: 'seller_id' });
    }

    // Caso 5: texto libre (incluye slugs de URL) -> primer resultado -> seller_id -> tienda
    const searchRes = await fetch(
      `https://api.mercadolibre.com/sites/${siteId}/search?q=${encodeURIComponent(parsed.value)}&limit=1`,
      { headers: auth, cache: 'no-store' }
    );
    if (!searchRes.ok) throw new Error(`Error buscando en MercadoLibre: ${searchRes.status}`);
    const searchData = await searchRes.json();
    const firstResult = searchData.results?.[0];
    if (!firstResult) throw new Error(`No se encontraron resultados para "${parsed.value}".`);
    const sellerId = firstResult.seller?.id || firstResult.seller_id;
    const { products, sellerName } = await getProductsBySellerId(sellerId, siteId, auth);
    return NextResponse.json({ products, siteId, sellerName, sellerId, source: 'store_from_search', searchTerm: parsed.value });

  } catch (e: any) {
    console.error('[ML Search]', e.message);
    return NextResponse.json({ error: e.message || 'Error buscando en MercadoLibre' }, { status: 500 });
  }
}

function normalizeSearchResult(item: any) {
  return {
    id: item.id,
    mlId: item.id,
    title: item.title,
    description: item.title,
    category: item.category_id || 'Producto',
    price: item.price || 0,
    currencyId: item.currency_id || 'CLP',
    rating: item.seller_reputation?.transactions?.ratings?.positive || 0,
    reviewCount: item.seller_reputation?.transactions?.completed || 0,
    thumbnail: item.thumbnail || '',
    url: item.permalink || '',
    source: 'search',
    catalogProductId: item.catalog_product_id || null,
    sellerId: item.seller?.id || item.seller_id,
  };
}
