import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SESSION_TOKEN = 'admin-session';
const ADMIN_PATHS = ['/admin'];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Проверка для /admin/* routes
  if (ADMIN_PATHS.some((path) => pathname.startsWith(path))) {
    // Пропустить если идёт на /admin/login
    if (pathname === '/admin/login') {
      return NextResponse.next();
    }

    // Проверить есть ли сессия
    const sessionToken = request.cookies.get(SESSION_TOKEN);

    if (!sessionToken) {
      // Перенаправить на login
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
