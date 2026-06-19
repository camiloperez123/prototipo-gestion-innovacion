import { NextResponse } from 'next/server';

/**
 * GET /api/mercadolibre/app-token
 * Obtiene un App Access Token via Client Credentials grant.
 * No requiere que el usuario inicie sesión — sirve para leer
 * datos PÚBLICOS (items, reviews de cualquier producto visible en ML).
 * 
 * Variables de entorno necesarias:
 *   ML_CLIENT_ID     → App ID de tu aplicación en developers.mercadolibre.com
 *   ML_CLIENT_SECRET → Secret Key de tu aplicación
 */
export async function GET() {
  const clientId = process.env.ML_CLIENT_ID;
  const clientSecret = process.env.ML_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      {
        error: 'Credenciales de MercadoLibre no configuradas.',
        hint: 'Agrega ML_CLIENT_ID y ML_CLIENT_SECRET a tu .env.local. Regístralas en https://developers.mercadolibre.com',
      },
      { status: 503 }
    );
  }

  try {
    const res = await fetch('https://api.mercadolibre.com/oauth/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json',
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
      }),
      // No cachear: los tokens duran 6h pero los pedimos frescos por simplicidad
      cache: 'no-store',
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return NextResponse.json(
        { error: err.message || `Error ML OAuth: ${res.status}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json({
      access_token: data.access_token,
      expires_in: data.expires_in, // segundos, normalmente 21600 (6h)
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
