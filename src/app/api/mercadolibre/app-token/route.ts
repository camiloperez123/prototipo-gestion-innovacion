import { NextResponse } from 'next/server';
import { getMLAppToken } from '@/lib/ml-token';

/**
 * GET /api/mercadolibre/app-token
 * Obtiene un App Access Token via Client Credentials grant.
 * No requiere que el usuario inicie sesión — sirve para leer
 * datos PÚBLICOS (items, reviews de cualquier producto visible en ML).
 */
export async function GET() {
  const clientId = process.env.ML_CLIENT_ID;
  const clientSecret = process.env.ML_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      {
        error: 'Credenciales de MercadoLibre no configuradas.',
        hint: 'Agrega ML_CLIENT_ID y ML_CLIENT_SECRET a tu .env.local.',
      },
      { status: 503 }
    );
  }

  const token = await getMLAppToken();
  if (!token) {
    return NextResponse.json(
      { error: 'No se pudo obtener el token de MercadoLibre. Verifica tus credenciales.' },
      { status: 502 }
    );
  }

  return NextResponse.json({ access_token: token });
}
