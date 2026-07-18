import { beforeEach } from "vitest";
import "@testing-library/jest-dom/vitest";

// jsdom localStorage for storage helpers
const store = new Map<string, string>();

Object.defineProperty(globalThis, "localStorage", {
  value: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  },
  writable: true,
});

beforeEach(() => {
  store.clear();
});
