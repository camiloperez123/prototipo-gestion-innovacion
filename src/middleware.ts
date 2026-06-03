// === ReviewLens — Middleware ===
// En modo mock, el middleware actúa como pass-through.
// Cuando se integre Supabase, aquí se verificará la sesión del usuario
// para proteger las rutas del dashboard y análisis.

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // ─────────────────────────────────────────────────────
  // MODO MOCK: pass-through completo
  // No podemos acceder a localStorage desde el middleware
  // (ejecuta en edge runtime), así que la protección de rutas
  // se maneja desde los componentes cliente con useAuth().
  // ─────────────────────────────────────────────────────

  // TODO: Cuando se integre Supabase, descomentar:
  //
  // import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
  //
  // const res = NextResponse.next()
  // const supabase = createMiddlewareClient({ req: request, res })
  // const { data: { session } } = await supabase.auth.getSession()
  //
  // if (!session && request.nextUrl.pathname.startsWith('/dashboard')) {
  //   const redirectUrl = request.nextUrl.clone()
  //   redirectUrl.pathname = '/login'
  //   redirectUrl.searchParams.set('redirect', request.nextUrl.pathname)
  //   return NextResponse.redirect(redirectUrl)
  // }
  //
  // if (!session && request.nextUrl.pathname.startsWith('/analizar')) {
  //   const redirectUrl = request.nextUrl.clone()
  //   redirectUrl.pathname = '/login'
  //   return NextResponse.redirect(redirectUrl)
  // }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/analizar/:path*',
    '/api/analyze/:path*',
    '/api/stripe/:path*',
  ],
}
