import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SESSION_TOKEN = 'admin-session';
const ADMIN_PATHS = ['/admin'];
const API_PATHS = ['/api'];

// In-memory rate limiting (key: IP, value: { count: number, resetTime: number })
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string, limit: number = 100, window: number = 60000): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || record.resetTime < now) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + window });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count++;
  return true;
}

function verifyCsrf(request: NextRequest): boolean {
  const method = request.method;

  // CSRF check для mutating requests
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
    const origin = request.headers.get('origin');
    const referer = request.headers.get('referer');
    const host = request.headers.get('host');

    // Для API запросов, проверяем Origin
    if (request.nextUrl.pathname.startsWith('/api/')) {
      if (origin && !origin.includes(host || '')) {
        return false;
      }
    }
  }

  return true;
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();

  // Rate limiting для API
  if (pathname.startsWith('/api/')) {
    if (!checkRateLimit(ip, 100, 60000)) {
      return new NextResponse('Too many requests', { status: 429 });
    }

    // CSRF protection
    if (!verifyCsrf(request)) {
      return new NextResponse('CSRF validation failed', { status: 403 });
    }
  }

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
  matcher: ['/admin/:path*', '/api/:path*'],
};
