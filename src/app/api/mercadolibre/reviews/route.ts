import { NextResponse } from 'next/server';

/**
 * POST /api/mercadolibre/reviews
 * Obtiene reseñas reales de la API oficial de MercadoLibre.
 * 
 * Body: {
 *   itemId: string,              // ID del item (ej: MLC123456789)
 *   catalogProductId?: string,   // Si existe, trae reviews agregadas del catálogo (más reseñas)
 *   limit?: number,              // Máx reseñas a traer (default: 100, max: 200)
 * }
 * 
 * NOTA: Con App Token (Client Credentials) se puede leer reviews de CUALQUIER producto público.
 * Con User Token (OAuth del vendedor) se puede leer reviews de sus propios items con más detalle.
 */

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
  const data = await res.json();
  return data.access_token ?? null;
}

async function fetchReviewsPage(
  itemId: string,
  token: string,
  offset: number,
  pageLimit: number,
  catalogProductId?: string
): Promise<{ reviews: any[]; total: number }> {
  let url = `https://api.mercadolibre.com/reviews/item/${itemId}?limit=${pageLimit}&offset=${offset}`;
  if (catalogProductId) {
    url += `&catalog_product_id=${catalogProductId}`;
  }

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    cache: 'no-store',
  });

  if (!res.ok) {
    // 403: el item puede ser de otra región o requerir user token — intentamos sin catalog
    if (res.status === 403 && catalogProductId) {
      const fallbackUrl = `https://api.mercadolibre.com/reviews/item/${itemId}?limit=${pageLimit}&offset=${offset}`;
      const fallback = await fetch(fallbackUrl, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      if (!fallback.ok) throw new Error(`Error leyendo reviews: ${res.status}`);
      return fallback.json().then(d => ({ reviews: d.reviews || [], total: d.paging?.total || 0 }));
    }
    throw new Error(`Error leyendo reviews del item ${itemId}: ${res.status}`);
  }

  const data = await res.json();
  return {
    reviews: data.reviews || [],
    total: data.paging?.total || 0,
  };
}

export async function POST(request: Request) {
  try {
    const { itemId, catalogProductId, limit = 100 } = await request.json();

    if (!itemId) {
      return NextResponse.json({ error: 'Se requiere itemId' }, { status: 400 });
    }

    const token = await getAppToken();
    if (!token) {
      return NextResponse.json(
        {
          error: 'MercadoLibre no configurado.',
          hint: 'Agrega ML_CLIENT_ID y ML_CLIENT_SECRET a .env.local',
        },
        { status: 503 }
      );
    }

    const maxReviews = Math.min(limit, 200); // Seguridad: no más de 200 por request
    const pageSize = 10; // ML devuelve máx 10 por página por defecto

    let allReviews: any[] = [];
    let total = 0;

    // Primera página
    const firstPage = await fetchReviewsPage(itemId, token, 0, pageSize, catalogProductId);
    total = firstPage.total;
    allReviews = firstPage.reviews;

    // Páginas adicionales en paralelo (hasta maxReviews)
    if (total > pageSize && allReviews.length < maxReviews) {
      const remaining = Math.min(maxReviews - pageSize, total - pageSize);
      const pages = Math.ceil(remaining / pageSize);
      const offsets = Array.from({ length: pages }, (_, i) => (i + 1) * pageSize);

      const extraPages = await Promise.allSettled(
        offsets.map(offset => fetchReviewsPage(itemId, token, offset, pageSize, catalogProductId))
      );

      for (const result of extraPages) {
        if (result.status === 'fulfilled') {
          allReviews = allReviews.concat(result.value.reviews);
          if (allReviews.length >= maxReviews) break;
        }
      }
    }

    // Normalizar al formato EcommerceReview que usa la app
    const normalized = allReviews.slice(0, maxReviews).map((r: any, idx: number) => ({
      id: r.id ? String(r.id) : `ml_rev_${idx}`,
      productId: 1, // Se sobreescribirá en ecommerce-api
      productName: '', // Se sobreescribirá
      rating: r.rate ?? r.rating ?? 0,
      comment: [r.title, r.content].filter(Boolean).join(' — ').trim() || '(Sin comentario)',
      date: r.date_created || new Date().toISOString(),
      reviewerName: r.reviewer_id ? `Comprador ${r.reviewer_id}` : 'Comprador verificado',
      verified: r.valorization !== 'NON_RESPONDENT',
      // Datos extra originales de ML para referencia
      _raw: {
        title: r.title,
        content: r.content,
        rate: r.rate,
        valorization: r.valorization,
      },
    }));

    return NextResponse.json({
      reviews: normalized,
      total,
      fetched: normalized.length,
      itemId,
      catalogProductId: catalogProductId || null,
    });

  } catch (e: any) {
    console.error('[ML Reviews]', e.message);
    return NextResponse.json({ error: e.message || 'Error obteniendo reviews' }, { status: 500 });
  }
}
