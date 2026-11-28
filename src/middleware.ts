import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const YEAR = 60 * 60 * 24 * 365;

export function middleware(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get('lang')?.toLowerCase();
  if (lang !== 'tr' && lang !== 'en') return NextResponse.next();

  // ?lang= only flips UI language (cookie). Serving the page under that URL
  // made Google index /x?lang=tr next to /x, so fold it into the clean URL.
  const clean = request.nextUrl.clone();
  clean.searchParams.delete('lang');
  const res = NextResponse.redirect(clean, 301);
  res.cookies.set('bullsye_lang', lang, {
    path: '/',
    maxAge: YEAR,
    sameSite: 'lax',
  });
  return res;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|html)$).*)',
  ],
};
