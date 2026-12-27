import { beforeEach, describe, expect, it } from "vitest";
import {
  THEME_STORAGE_KEY,
  getThemeClientSnapshot,
  getThemeServerSnapshot,
  isThemeMode,
  loadThemeMode,
  resetThemeStoreForTests,
  saveThemeMode,
  setTheme,
  toggleTheme,
} from "@/lib/theme/store";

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

describe("theme store", () => {
  beforeEach(() => {
    resetThemeStoreForTests();
  });

  it("validates, persists, and toggles theme mode safely", () => {
    const storage = createMemoryStorage();
    expect(isThemeMode("light")).toBe(true);
    expect(isThemeMode("dark")).toBe(true);
    expect(isThemeMode("system")).toBe(false);

    saveThemeMode("dark", storage);
    expect(loadThemeMode(storage)).toBe("dark");

    storage.setItem(THEME_STORAGE_KEY, "invalid");
    expect(loadThemeMode(storage)).toBeNull();

    expect(getThemeServerSnapshot()).toBe("light");
    expect(getThemeClientSnapshot()).toBe("light");

    setTheme("dark");
    expect(getThemeClientSnapshot()).toBe("dark");

    expect(toggleTheme()).toBe("light");
    expect(getThemeClientSnapshot()).toBe("light");
  });
});
