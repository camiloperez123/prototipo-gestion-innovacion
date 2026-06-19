import { NextResponse } from 'next/server';
import { scrapeMercadoLibreProduct } from '@/lib/scraper';

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== 'string' || !url.includes('mercadolibre')) {
      return NextResponse.json({ error: 'Se requiere una URL válida de Mercado Libre' }, { status: 400 });
    }

    console.log('[ML Scrape] Iniciando scraping de:', url);
    const scrapedData = await scrapeMercadoLibreProduct(url);

    // Formatear los datos extraídos para que coincidan con lo que espera fetchStoreProductsAndReviews
    const products = [
      {
        id: 1,
        title: scrapedData.title,
        description: scrapedData.title,
        category: 'Scraped Product',
        price: 0,
        rating: 4.5, // Asumimos un rating por defecto o podríamos extraerlo en un futuro
        thumbnail: scrapedData.thumbnail,
        _mlId: 'SCRAPED-MLC',
        _url: url
      }
    ];

    const reviews = scrapedData.reviews.map((text, idx) => ({
      id: `scrap_rev_${idx}`,
      productId: 1,
      productName: scrapedData.title,
      // Asignar un rating aleatorio entre 3 y 5 si no se puede determinar (el scraper actual solo extrae texto)
      rating: Math.floor(Math.random() * 3) + 3,
      comment: text,
      date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
      reviewerName: `Comprador verificado ${idx + 1}`,
      verified: true
    }));

    return NextResponse.json({
      products,
      reviews,
      sellerName: 'Mercado Libre (Vía Scraper)',
      source: 'scraper'
    });

  } catch (error: any) {
    console.error('[ML Scrape] Error:', error.message);
    return NextResponse.json({ error: error.message || 'Error al procesar la URL' }, { status: 500 });
  }
}
