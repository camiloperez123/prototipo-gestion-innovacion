import { NextResponse } from 'next/server';
import { separateProductsInReviews } from '@/lib/ai';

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
        { error: 'Las reseñas superan el límite de 5,000,000 caracteres' },
        { status: 400 }
      );
    }

    const result = await separateProductsInReviews(reviews);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in separate-products route:', error);
    return NextResponse.json(
      { error: 'Error procesando la separación de reseñas' },
      { status: 500 }
    );
  }
}
