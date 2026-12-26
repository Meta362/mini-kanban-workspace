import { describe, expect, it } from "vitest";
import { resolveAuthRedirect, shouldVerifySupabaseSession } from "./routing";

describe("resolveAuthRedirect", () => {
  it("redirects unauthenticated users from protected routes to /login with next", () => {
    expect(resolveAuthRedirect("/workspaces", false)).toBe("/login?next=%2Fworkspaces");
    expect(resolveAuthRedirect("/workspaces/team-a", false)).toBe(
      "/login?next=%2Fworkspaces%2Fteam-a"
    );
  });

  it("redirects authenticated users away from /login and /register to /workspaces", () => {
    expect(resolveAuthRedirect("/login", true)).toBe("/workspaces");
    expect(resolveAuthRedirect("/register", true)).toBe("/workspaces");
  });

  it("allows public and appropriately authorized routes without redirect", () => {
    expect(resolveAuthRedirect("/", false)).toBeNull();
    expect(resolveAuthRedirect("/", true)).toBeNull();
    expect(resolveAuthRedirect("/demo", false)).toBeNull();
    expect(resolveAuthRedirect("/demo", true)).toBeNull();
    expect(resolveAuthRedirect("/login", false)).toBeNull();
    expect(resolveAuthRedirect("/register", false)).toBeNull();
    expect(resolveAuthRedirect("/workspaces", true)).toBeNull();
  });
});

describe("shouldVerifySupabaseSession", () => {
  it("always bypasses Supabase session verification on /demo routes", () => {
    expect(shouldVerifySupabaseSession("/demo", ["sb-proj-auth-token"])).toBe(false);
    expect(shouldVerifySupabaseSession("/demo/sub", ["sb-proj-auth-token"])).toBe(false);
  });

  it("skips verification for anonymous visitors without sb-* cookies", () => {
    expect(shouldVerifySupabaseSession("/", [])).toBe(false);
    expect(shouldVerifySupabaseSession("/login", ["theme"])).toBe(false);
    expect(shouldVerifySupabaseSession("/workspaces", [])).toBe(false);
  });

  it("verifies Supabase session when sb-* cookies are present on non-demo routes", () => {
    expect(shouldVerifySupabaseSession("/", ["sb-proj-auth-token"])).toBe(true);
    expect(shouldVerifySupabaseSession("/login", ["sb-proj-auth-token"])).toBe(true);
    expect(shouldVerifySupabaseSession("/workspaces", ["theme", "sb-proj-auth-token.0"])).toBe(
      true
    );
  });
});
