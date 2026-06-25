/**
 * ml-token.ts
 * Cache in-memory del App Token de MercadoLibre.
 * Evita pedir un token nuevo en cada request — el token dura 6 horas (21600 s).
 * Se usa en los route handlers de /api/mercadolibre/*.
 */

let cachedToken: string | null = null;
let tokenExpiry = 0; // epoch ms

export async function getMLAppToken(): Promise<string | null> {
  const clientId = process.env.ML_CLIENT_ID;
  const clientSecret = process.env.ML_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  // Reutilizar si todavía es válido (con 5 min de margen)
  if (cachedToken && Date.now() < tokenExpiry - 5 * 60 * 1000) {
    return cachedToken;
  }

  const res = await fetch('https://api.mercadolibre.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    }),
    cache: 'no-store',
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as Record<string, unknown>;
    console.error('[ML Token] Error OAuth:', res.status, err);
    return null;
  }

  const data = await res.json() as { access_token: string; expires_in: number };
  cachedToken = data.access_token;
  tokenExpiry = Date.now() + data.expires_in * 1000;
  console.log('[ML Token] Nuevo token obtenido, expira en', data.expires_in, 's');
  return cachedToken;
}
