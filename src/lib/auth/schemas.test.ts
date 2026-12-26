import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema, sanitizeNextPath } from "./schemas";

describe("auth schemas", () => {
  it("validates login credentials", () => {
    expect(
      loginSchema.safeParse({ email: "user@example.com", password: "password123" }).success
    ).toBe(true);
    expect(loginSchema.safeParse({ email: "bad-email", password: "short" }).success).toBe(false);
  });

  it("requires matching passwords on registration", () => {
    expect(
      registerSchema.safeParse({
        email: "user@example.com",
        password: "password123",
        confirmPassword: "password123",
      }).success
    ).toBe(true);

    const mismatch = registerSchema.safeParse({
      email: "user@example.com",
      password: "password123",
      confirmPassword: "different123",
    });
    expect(mismatch.success).toBe(false);
  });

  it("sanitizes next redirect paths against open redirects", () => {
    expect(sanitizeNextPath(undefined)).toBe("/workspaces");
    expect(sanitizeNextPath("")).toBe("/workspaces");
    expect(sanitizeNextPath("/workspaces/demo")).toBe("/workspaces/demo");
    expect(sanitizeNextPath("//evil.com")).toBe("/workspaces");
    expect(sanitizeNextPath("https://evil.com")).toBe("/workspaces");
    expect(sanitizeNextPath("/\\evil.com")).toBe("/workspaces");
  });
});
