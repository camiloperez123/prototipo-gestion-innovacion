import { NextResponse } from 'next/server';
import { analyzeReviews } from '@/lib/ai';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { reviews } = body;

    if (!reviews || typeof reviews !== 'string' || reviews.trim().length === 0) {
      return NextResponse.json(
        { error: 'Las reseñas son requeridas' },
        { status: 400 }
      );
    }

    if (reviews.length > 5000000) {
      return NextResponse.json(
        { error: 'Las reseñas superan el límite de 5,000,000 caracteres (aprox. 1000 reseñas grandes)' },
        { status: 400 }
      );
    }

    const result = await analyzeReviews(reviews);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in analyze route:', error);
    return NextResponse.json(
      { error: 'Error procesando el análisis' },
      { status: 500 }
    );
  }
}
