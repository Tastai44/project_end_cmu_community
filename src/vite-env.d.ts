/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase project URL, e.g. https://xyzcompany.supabase.co. Leave unset to use demo auth. */
  readonly VITE_SUPABASE_URL?: string;
  /** Supabase anon / publishable key (safe for the browser). Never use the service-role key. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
