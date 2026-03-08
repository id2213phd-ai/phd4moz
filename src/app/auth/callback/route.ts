import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Auth Callback Handler
 * =====================
 * O Supabase envia o utilizador para /auth/callback após:
 * - Confirmação de email (registo)
 * - Magic link / OAuth
 *
 * Este handler troca o `code` por uma sessão e redireciona para o dashboard.
 */
export async function GET(request: NextRequest) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get('code');
    const next = requestUrl.searchParams.get('next') ?? '/dashboard';

    if (code) {
        const cookieStore = await cookies();

        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    getAll() {
                        return cookieStore.getAll();
                    },
                    setAll(cookiesToSet) {
                        try {
                            cookiesToSet.forEach(({ name, value, options }) =>
                                cookieStore.set(name, value, options)
                            );
                        } catch {
                            // Ignorar erros em Server Components
                        }
                    },
                },
            }
        );

        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            // Redirecionar para o dashboard após autenticação bem-sucedida
            return NextResponse.redirect(new URL(next, requestUrl.origin));
        }
    }

    // Em caso de erro, redirecionar para a landing com mensagem de erro
    return NextResponse.redirect(
        new URL('/?error=auth_callback_error', requestUrl.origin)
    );
}
