import { NextResponse } from 'next/server';
import { fetchReviews } from '@/lib/serpapi';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { dataId, apiKey, maxPages } = body;

    if (!dataId || typeof dataId !== 'string' || dataId.trim().length === 0) {
      return NextResponse.json(
        { error: 'El dataId es requerido' },
        { status: 400 }
      );
    }

    const reviews = await fetchReviews(dataId, apiKey, maxPages || 1);
    return NextResponse.json({
      reviews,
      total: reviews.length
    });
  } catch (error: any) {
    console.error('Error in fetch reviews route:', error);
    return NextResponse.json(
      { error: error.message || 'Error al obtener reseñas' },
      { status: 500 }
    );
  }
}
