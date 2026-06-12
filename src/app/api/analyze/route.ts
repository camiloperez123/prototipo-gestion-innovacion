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

    // Límite artificial removido. La API de Google Gemini (Opus/Gemini Pro) soportará el volumen gracias a su ventana de hasta 2M tokens.
    // Solo validamos que no esté vacío.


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
