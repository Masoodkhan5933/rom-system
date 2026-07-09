import { NextResponse, type NextRequest } from 'next/server';
import { verifySessionToken, SESSION_COOKIE } from '@/lib/auth';
import type { UserRole } from '@/types';

const publicRoutes = [
  '/',
  '/menu',
  '/about',
  '/contact',
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
];

const authRoutes = ['/login', '/signup', '/forgot-password', '/reset-password', '/staff/login', '/kitchen/login', '/admin/login'];

const roleRouteMap: Record<string, UserRole[]> = {
  '/dashboard': ['customer'],
  '/staff': ['waiter', 'manager', 'admin'],
  '/kitchen': ['kitchen', 'manager', 'admin'],
  '/admin': ['manager', 'admin'],
};

function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

function isAuthRoute(pathname: string): boolean {
  return authRoutes.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

function getRequiredRoles(pathname: string): UserRole[] | null {
  for (const [prefix, roles] of Object.entries(roleRouteMap)) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return roles;
  }
  return null;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api') || pathname.startsWith('/_next') || pathname.includes('.')) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (isAuthRoute(pathname) && session) {
    const redirect = getRoleRedirect(session.role);
    return NextResponse.redirect(new URL(redirect, request.url));
  }

  const requiredRoles = getRequiredRoles(pathname);
  if (requiredRoles) {
    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (!requiredRoles.includes(session.role)) {
      return NextResponse.redirect(new URL(getRoleRedirect(session.role), request.url));
    }
  }

  if (!isPublicRoute(pathname) && !requiredRoles && pathname.startsWith('/orders/')) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

function getRoleRedirect(role: UserRole): string {
  const map: Record<UserRole, string> = {
    customer: '/dashboard',
    waiter: '/staff',
    kitchen: '/kitchen',
    manager: '/admin',
    admin: '/admin',
  };
  return map[role];
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
