import { NextResponse } from 'next/server';
import { searchBusinesses } from '@/lib/serpapi';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { query, apiKey } = body;

    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return NextResponse.json(
        { error: 'El término de búsqueda es requerido' },
        { status: 400 }
      );
    }

    const results = await searchBusinesses(query, apiKey);
    return NextResponse.json(results);
  } catch (error: any) {
    console.error('Error in search businesses route:', error);
    return NextResponse.json(
      { error: error.message || 'Error al buscar negocios' },
      { status: 500 }
    );
  }
}
