import { NextResponse } from 'next/server';

export function middleware(req) {
  const token = req.cookies.get('auth_token')?.value;
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/admin')) {
    if (!token) return NextResponse.redirect(new URL('/', req.url));
    try {
      const payload = JSON.parse(
        atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
      );
      if (payload.role !== 'admin') return NextResponse.redirect(new URL('/', req.url));
      if (payload.exp && payload.exp * 1000 < Date.now())
        return NextResponse.redirect(new URL('/login', req.url));
    } catch {
      return NextResponse.redirect(new URL('/', req.url));
    }
  }

  return NextResponse.next();
}

export const config = { matcher: ['/admin/:path*'] };
