import { NextResponse } from 'next/server';
import { getMLAppToken } from '@/lib/ml-token';

/**
 * POST /api/mercadolibre/reviews
 * Obtiene reseñas reales de la API oficial de MercadoLibre.
 *
 * Body: {
 *   itemId: string,              // ID del item (ej: MLC123456789)
 *   catalogProductId?: string,   // Si existe, intenta traer reviews agregadas
 *   limit?: number,              // Máx reseñas a traer (default: 100, max: 200)
 * }
 *
 * Estrategia de endpoints (de más a menos reviews):
 *  1. /reviews/item/{id}  — reviews directas del ítem (siempre disponible con App Token)
 *  2. /reviews/item/{id}?catalog_product_id={pid}  — si hay catalogProductId
 *
 * NOTA: La API de reviews requiere que el ítem sea público y esté en la misma región.
 * Con Client Credentials (App Token) se pueden leer reviews de cualquier ítem público.
 */

interface MLReview {
  id?: number;
  rate?: number;
  rating?: number;
  title?: string;
  content?: string;
  date_created?: string;
  reviewer_id?: number;
  valorization?: string;
}

interface MLReviewsResponse {
  reviews?: MLReview[];
  paging?: { total?: number; limit?: number; offset?: number };
}

async function fetchReviewsPage(
  itemId: string,
  token: string,
  offset: number,
  pageLimit: number,
  catalogProductId?: string
): Promise<{ reviews: MLReview[]; total: number }> {
  // Intentar primero con catalog_product_id si está disponible (más reviews agregadas)
  const tryUrls = catalogProductId
    ? [
        `https://api.mercadolibre.com/reviews/item/${itemId}?limit=${pageLimit}&offset=${offset}&catalog_product_id=${catalogProductId}`,
        `https://api.mercadolibre.com/reviews/item/${itemId}?limit=${pageLimit}&offset=${offset}`,
      ]
    : [
        `https://api.mercadolibre.com/reviews/item/${itemId}?limit=${pageLimit}&offset=${offset}`,
      ];

  let lastError = '';
  for (const url of tryUrls) {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    if (res.ok) {
      const data = await res.json() as MLReviewsResponse;
      return {
        reviews: data.reviews || [],
        total: data.paging?.total || 0,
      };
    }

    // 404 = ítem sin reviews (normal), 403 = permisos insuficientes
    if (res.status === 404) {
      return { reviews: [], total: 0 };
    }

    lastError = `${res.status}`;
    console.warn(`[ML Reviews] ${url} → ${res.status}`);
  }

  throw new Error(`Error leyendo reviews del item ${itemId}: ${lastError}`);
}

export async function POST(request: Request) {
  try {
    const { itemId, catalogProductId, limit = 100 } =
      await request.json() as {
        itemId?: string;
        catalogProductId?: string;
        limit?: number;
      };

    if (!itemId) {
      return NextResponse.json({ error: 'Se requiere itemId' }, { status: 400 });
    }

    const token = await getMLAppToken();
    if (!token) {
      return NextResponse.json(
        {
          error: 'MercadoLibre no configurado.',
          hint: 'Agrega ML_CLIENT_ID y ML_CLIENT_SECRET a .env.local',
        },
        { status: 503 }
      );
    }

    const maxReviews = Math.min(limit, 200);
    const pageSize = 10; // ML devuelve máx 10 reviews por página

    // Primera página
    const firstPage = await fetchReviewsPage(
      itemId,
      token,
      0,
      pageSize,
      catalogProductId
    );
    let allReviews: MLReview[] = firstPage.reviews;
    const total = firstPage.total;

    console.log(`[ML Reviews] ${itemId} → total: ${total}, primera página: ${allReviews.length}`);

    // Páginas adicionales en paralelo
    if (total > pageSize && allReviews.length < maxReviews) {
      const remaining = Math.min(maxReviews - pageSize, total - pageSize);
      const pages = Math.ceil(remaining / pageSize);
      const offsets = Array.from({ length: pages }, (_, i) => (i + 1) * pageSize);

      const extraPages = await Promise.allSettled(
        offsets.map((offset) =>
          fetchReviewsPage(itemId, token, offset, pageSize, catalogProductId)
        )
      );

      for (const result of extraPages) {
        if (result.status === 'fulfilled') {
          allReviews = allReviews.concat(result.value.reviews);
          if (allReviews.length >= maxReviews) break;
        }
      }
    }

    // Normalizar al formato EcommerceReview
    const normalized = allReviews.slice(0, maxReviews).map((r, idx) => ({
      id: r.id ? String(r.id) : `ml_rev_${idx}`,
      productId: 1, // Se sobreescribe en ecommerce-api
      productName: '',
      rating: r.rate ?? r.rating ?? 3,
      comment: [r.title, r.content].filter(Boolean).join(' — ').trim() || '(Sin comentario)',
      date: r.date_created || new Date().toISOString(),
      reviewerName: r.reviewer_id ? `Comprador ${r.reviewer_id}` : 'Comprador verificado',
      verified: r.valorization !== 'NON_RESPONDENT',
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
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Error obteniendo reviews';
    console.error('[ML Reviews]', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
