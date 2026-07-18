/// <reference types="vite/client" />
/// <reference types="vitest/globals" />

interface ImportMetaEnv {
  readonly VITE_ROUTER_URL?: string;
  readonly VITE_TRENDING_WS_URL?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
