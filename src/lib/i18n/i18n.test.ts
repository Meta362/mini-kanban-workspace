import { beforeEach, describe, expect, it } from "vitest";
import {
  MESSAGES,
  formatLocalizedDate,
  getMemberDisplayName,
  translateAuthError,
} from "@/lib/i18n/messages";
import {
  LOCALE_STORAGE_KEY,
  getLocaleClientSnapshot,
  getLocaleServerSnapshot,
  isLocale,
  loadLocale,
  resetLocaleStoreForTests,
  saveLocale,
  setLocale,
} from "@/lib/i18n/store";

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => Array.from(map.keys())[index] ?? null,
    removeItem: (key) => {
      map.delete(key);
    },
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

function collectLeafValues(obj: unknown, prefix = ""): Array<{ path: string; value: string }> {
  if (typeof obj === "string") {
    return [{ path: prefix, value: obj }];
  }
  if (Array.isArray(obj)) {
    return obj.flatMap((item, idx) => collectLeafValues(item, `${prefix}[${idx}]`));
  }
  if (obj && typeof obj === "object") {
    return Object.entries(obj as Record<string, unknown>).flatMap(([key, val]) =>
      collectLeafValues(val, prefix ? `${prefix}.${key}` : key)
    );
  }
  return [];
}

describe("i18n dictionary and helpers", () => {
  beforeEach(() => {
    resetLocaleStoreForTests();
  });

  it("has full key parity and non-empty strings between km and en", () => {
    const kmLeaves = collectLeafValues(MESSAGES.km);
    const enLeaves = collectLeafValues(MESSAGES.en);

    expect(kmLeaves.map((l) => l.path)).toEqual(enLeaves.map((l) => l.path));

    for (const leaf of [...kmLeaves, ...enLeaves]) {
      expect(leaf.value.trim().length, `Empty string at ${leaf.path}`).toBeGreaterThan(0);
    }
  });

  it("persists and validates locale values in storage", () => {
    const storage = createMemoryStorage();
    expect(isLocale("km")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);

    saveLocale("en", storage);
    expect(loadLocale(storage)).toBe("en");

    storage.setItem(LOCALE_STORAGE_KEY, "invalid");
    expect(loadLocale(storage)).toBeNull();

    expect(getLocaleServerSnapshot()).toBe("km");
    expect(getLocaleClientSnapshot()).toBe("km");
    setLocale("en");
    expect(getLocaleClientSnapshot()).toBe("en");
  });

  it("translates known auth validation messages to Khmer and formats dates/names", () => {
    expect(translateAuthError("Enter a valid email address.", "km")).not.toBe(
      "Enter a valid email address."
    );
    expect(translateAuthError("Enter a valid email address.", "en")).toBe(
      "Enter a valid email address."
    );
    expect(translateAuthError("Unknown server error", "km")).toBe("Unknown server error");

    expect(getMemberDisplayName("sokha@ppdigital.kh", "u-1", "km")).toBe("សុខា");
    expect(getMemberDisplayName("sokha@ppdigital.kh", "u-1", "en")).toBe("Sokha");
    expect(getMemberDisplayName("custom@example.com", "u-2", "km")).toBe("custom");
    expect(getMemberDisplayName(null, "1234567890", "en")).toBe("12345678");

    expect(formatLocalizedDate("2026-05-12T00:00:00.000Z", "en")).toContain("2026");
    expect(formatLocalizedDate("invalid-date", "km")).toBe("invalid-da");
  });
});
