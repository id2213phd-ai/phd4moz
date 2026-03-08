import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export default async function proxy(request: NextRequest) {
    console.log(`[Proxy] Request: ${request.nextUrl.pathname}`);
    let supabaseResponse = NextResponse.next({
        request,
    });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    );
                    supabaseResponse = NextResponse.next({
                        request,
                    });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    );
                },
            },
        }
    );

    // Check if auth cookies exist to prevent unnecessary API calls and error spam
    const hasAuthCookie = request.cookies.getAll().some(c => c.name.startsWith('sb-'));

    let user = null;
    let authError = null;

    if (hasAuthCookie) {
        console.log('[Proxy] Auth cookie found, checking session...');
        try {
            const { data, error } = await supabase.auth.getUser();
            user = data.user;
            authError = error;
            console.log(`[Proxy] Auth check complete. User: ${user?.email || 'none'}, Error: ${authError?.message || 'none'}`);
        } catch (e) {
            console.error('[Proxy] Auth Check Failed:', e);
            authError = e;
        }
    }

    // Protected routes: redirect to landing if not authenticated
    const isProtectedRoute =
        request.nextUrl.pathname.startsWith('/dashboard') ||
        request.nextUrl.pathname.startsWith('/admin');

    // Handle invalid/expired sessions (like 400 Refresh Token Not Found)
    const shouldClearSession = authError && hasAuthCookie;

    if ((!user && isProtectedRoute) || shouldClearSession) {
        const url = request.nextUrl.clone();
        url.pathname = '/';
        const redirectResponse = NextResponse.redirect(url);

        // Clear cookies if session is stale to break the loop
        if (shouldClearSession) {
            request.cookies.getAll().forEach(cookie => {
                if (cookie.name.startsWith('sb-')) {
                    redirectResponse.cookies.set(cookie.name, '', { maxAge: 0, path: '/' });
                }
            });
        }

        return redirectResponse;
    }

    // If authenticated and on landing page, redirect to dashboard
    if (user && request.nextUrl.pathname === '/') {
        const url = request.nextUrl.clone();
        url.pathname = '/dashboard';
        const redirectResponse = NextResponse.redirect(url);

        // Ensure browser gets the refreshed session cookies
        supabaseResponse.cookies.getAll().forEach(cookie => {
            redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
        });

        return redirectResponse;
    }

    return supabaseResponse;
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - api (API routes — they handle their own auth)
         * - auth (auth callback routes)
         * - images/favicon...
         */
        '/((?!_next/static|_next/image|favicon.ico|api|auth|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};
