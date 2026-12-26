export const PROTECTED_PREFIXES = ["/workspaces"] as const;
export const AUTH_ROUTES = ["/login", "/register"] as const;
export const BYPASS_SESSION_PREFIXES = ["/demo"] as const;

/**
 * Returns true only when the route can depend on an active Supabase session
 * and the browser actually carries a Supabase auth cookie.
 */
export function shouldVerifySupabaseSession(
  pathname: string,
  cookieNames: readonly string[]
): boolean {
  const isBypassed = BYPASS_SESSION_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isBypassed) {
    return false;
  }

  return cookieNames.some((name) => name.startsWith("sb-"));
}

/**
 * Computes the redirect target for a request pathname given auth state.
 * Returns null when the request should proceed without redirecting.
 */
export function resolveAuthRedirect(pathname: string, isAuthenticated: boolean): string | null {
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (!isAuthenticated && isProtected) {
    return `/login?next=${encodeURIComponent(pathname)}`;
  }

  if (isAuthenticated && isAuthRoute) {
    return "/workspaces";
  }

  return null;
}
