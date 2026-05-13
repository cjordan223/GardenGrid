/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare const __BUILD_TIME__: string

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  readonly VITE_GARDEN_HELPER_BASE_URL?: string
  readonly VITE_GARDEN_HELPER_MODEL?: string
  readonly VITE_GARDEN_HELPER_API_KEY?: string
  readonly VITE_GARDEN_HELPER_MAX_TOKENS?: string
  readonly VITE_GARDEN_HELPER_TIMEOUT_MS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
