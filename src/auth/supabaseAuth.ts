import { createClient, User as SupabaseUser } from "@supabase/supabase-js";
import { AuthService, AuthUser } from "./types";

function toAuthUser(user: SupabaseUser | null | undefined): AuthUser | null {
	if (!user) return null;
	const meta = (user.user_metadata ?? {}) as Record<string, string | undefined>;
	return {
		id: user.id,
		email: user.email ?? "",
		fullName: meta.full_name ?? meta.name,
		firstName: meta.given_name,
		lastName: meta.family_name,
		avatarUrl: meta.avatar_url ?? meta.picture,
	};
}

export function createSupabaseAuth(url: string, anonKey: string): AuthService {
	const supabase = createClient(url, anonKey, {
		auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
	});
	const origin = window.location.origin;
	let recoveryPending = false;

	supabase.auth.onAuthStateChange((event) => {
		if (event === "PASSWORD_RECOVERY") recoveryPending = true;
		if (event === "SIGNED_OUT") recoveryPending = false;
	});

	return {
		mode: "supabase",
		async getUser() {
			const { data } = await supabase.auth.getSession();
			return toAuthUser(data.session?.user);
		},
		onChange(listener) {
			const { data } = supabase.auth.onAuthStateChange((_event, session) => {
				// Defer: Supabase warns against awaiting other auth calls inside this callback.
				setTimeout(() => listener(toAuthUser(session?.user)), 0);
			});
			return () => data.subscription.unsubscribe();
		},
		async signUpWithEmail(email, password) {
			const { data, error } = await supabase.auth.signUp({
				email,
				password,
				options: { emailRedirectTo: `${origin}/` },
			});
			if (error) throw error;
			return { needsEmailConfirmation: !data.session };
		},
		async signInWithEmail(email, password) {
			const { error } = await supabase.auth.signInWithPassword({ email, password });
			if (error) throw error;
		},
		async signInWithGoogle() {
			const { error } = await supabase.auth.signInWithOAuth({
				provider: "google",
				options: { redirectTo: `${origin}/` },
			});
			if (error) throw error;
		},
		async sendPasswordReset(email) {
			const { error } = await supabase.auth.resetPasswordForEmail(email, {
				redirectTo: `${origin}/reset-password`,
			});
			if (error) throw error;
			return {};
		},
		async updatePassword(newPassword) {
			const { error } = await supabase.auth.updateUser({ password: newPassword });
			if (error) throw error;
			recoveryPending = false;
		},
		async isRecoveryPending() {
			// The recovery link signs the user in; PASSWORD_RECOVERY fires during session detection.
			await supabase.auth.getSession();
			return recoveryPending;
		},
		async signOut() {
			const { error } = await supabase.auth.signOut();
			if (error) throw error;
		},
		async getAccessToken() {
			// getSession refreshes an expired access token first.
			const { data } = await supabase.auth.getSession();
			return data.session?.access_token ?? null;
		},
	};
}
