/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase project URL, e.g. https://xyzcompany.supabase.co. Leave unset to use demo auth. */
  readonly VITE_SUPABASE_URL?: string;
  /** Supabase anon / publishable key (safe for the browser). Never use the service-role key. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
  /** CMU Explore API base URL including /api, e.g. http://localhost:8080/api. Leave unset to keep data in the browser. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
