import { AuthService } from "./types";
import { createSupabaseAuth } from "./supabaseAuth";
import { createDemoAuth } from "./demoAuth";

export type { AuthService, AuthUser } from "./types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Supabase Auth when configured; otherwise the local demo auth so the app still runs.
 */
export const authService: AuthService =
	supabaseUrl && supabaseAnonKey ? createSupabaseAuth(supabaseUrl, supabaseAnonKey) : createDemoAuth();
