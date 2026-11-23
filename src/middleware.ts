import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { portalRoles, roleHome } from '@/lib/rbac/permissions';
import type { UserRole } from '@/types';

const publicExact = new Set([
  '/',
  '/menu',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/cart',
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/staff/login',
  '/kitchen/login',
  '/admin/login',
]);

const authRoutes = new Set([
  '/login',
  '/signup',
  '/forgot-password',
  '/staff/login',
  '/kitchen/login',
  '/admin/login',
]);

function isPublic(pathname: string) {
  if (publicExact.has(pathname)) return true;
  if (pathname.startsWith('/menu/')) return true;
  return false;
}

function requiredRoles(pathname: string): UserRole[] | null {
  // Portal login pages must stay public (e.g. /admin/login, /staff/login)
  if (
    pathname === '/admin/login' ||
    pathname === '/staff/login' ||
    pathname === '/kitchen/login'
  ) {
    return null;
  }

  for (const [prefix, roles] of Object.entries(portalRoles)) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return roles;
  }
  if (pathname.startsWith('/checkout') || pathname.startsWith('/orders/')) {
    return ['customer', 'waiter', 'kitchen', 'manager', 'admin', 'superadmin'];
  }
  return null;
}

function portalLoginPath(pathname: string): string {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return '/admin/login';
  if (pathname === '/staff' || pathname.startsWith('/staff/')) return '/staff/login';
  if (pathname === '/kitchen' || pathname.startsWith('/kitchen/')) return '/kitchen/login';
  return '/login';
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return NextResponse.next();
  }

  const { supabase, user, supabaseResponse } = await updateSession(request);

  let role: UserRole | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();
    role = (profile?.role as UserRole) ?? null;
  }

  if (authRoutes.has(pathname) && user && role) {
    return NextResponse.redirect(new URL(roleHome[role], request.url));
  }

  // Allow unauthenticated access to public/auth pages (including portal logins)
  if (isPublic(pathname) || authRoutes.has(pathname)) {
    return supabaseResponse;
  }

  const roles = requiredRoles(pathname);
  if (roles) {
    if (!user || !role) {
      const loginUrl = new URL(portalLoginPath(pathname), request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (!roles.includes(role)) {
      return NextResponse.redirect(new URL(roleHome[role], request.url));
    }
  } else if (pathname.startsWith('/orders/') && !user) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
