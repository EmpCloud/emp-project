import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isPublicRoute } from './src/config/routePolicy';

export function middleware(request: NextRequest) {
    if (isPublicRoute(request.nextUrl.pathname)) return NextResponse.next();

    const token = request.cookies.get('token')?.value;
    if (token) return NextResponse.next();

    const isAdmin = request.cookies.get('isAdmin')?.value === 'true';
    const signInPath = isAdmin ? '/w-m/admin/sign-in' : '/w-m/member/login';
    const signInUrl = new URL(signInPath, request.url);
    signInUrl.searchParams.set('returnTo', request.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
