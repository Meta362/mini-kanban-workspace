import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolveAuthRedirect, shouldVerifySupabaseSession } from "@/lib/auth/routing";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/env";

/**
 * Refreshes the Supabase auth session (when configured and relevant) and enforces route guards.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  const pathname = request.nextUrl.pathname;
  const cookieNames = request.cookies.getAll().map((cookie) => cookie.name);

  if (!isSupabaseConfigured() || !shouldVerifySupabaseSession(pathname, cookieNames)) {
    const redirectTarget = resolveAuthRedirect(pathname, false);
    if (redirectTarget) {
      return NextResponse.redirect(new URL(redirectTarget, request.url));
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  let isAuthenticated = false;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);
  } catch {
    // Gracefully fall back to unauthenticated if Supabase free tier is sleeping or unreachable.
    isAuthenticated = false;
  }

  const redirectTarget = resolveAuthRedirect(pathname, isAuthenticated);
  if (redirectTarget) {
    const redirectResponse = NextResponse.redirect(new URL(redirectTarget, request.url));
    for (const cookie of response.cookies.getAll()) {
      redirectResponse.cookies.set(cookie);
    }
    return redirectResponse;
  }

  return response;
}
