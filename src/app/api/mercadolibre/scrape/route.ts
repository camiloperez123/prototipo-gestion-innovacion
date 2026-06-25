import { NextResponse } from 'next/server';

/**
 * POST /api/mercadolibre/scrape
 *
 * NOTA: Este endpoint de scraping HTML está DESHABILITADO en el flujo principal.
 * MercadoLibre renderiza sus reviews con JavaScript dinámico, por lo que el
 * scraping de HTML estático obtiene 0 reviews reales.
 *
 * El flujo principal usa la API oficial vía /api/mercadolibre/search y
 * /api/mercadolibre/reviews, que no tienen este problema.
 *
 * Este endpoint se mantiene para experimentación manual pero NO debe
 * llamarse desde ecommerce-api.ts.
 */
export async function POST(request: Request) {
  try {
    const { url } = await request.json() as { url?: string };

    if (!url || typeof url !== 'string' || !url.includes('mercadolibre')) {
      return NextResponse.json(
        { error: 'Se requiere una URL válida de Mercado Libre' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: 'El scraping HTML de MercadoLibre no está soportado.',
        reason:
          'MercadoLibre carga las reseñas con JavaScript dinámico; el HTML estático no las contiene. ' +
          'Usa la API oficial: /api/mercadolibre/search + /api/mercadolibre/reviews.',
        suggestion: 'Pega la URL en el buscador principal de OroEnReviews — la API oficial la procesa correctamente.',
      },
      { status: 501 }
    );
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
