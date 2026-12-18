/** Provider-neutral auth contract. UI code uses it via useAuth() and never imports a provider SDK. */

export interface AuthUser {
	id: string;
	email: string;
	/** Display name from the identity provider (e.g. Google), if any */
	fullName?: string;
	firstName?: string;
	lastName?: string;
	avatarUrl?: string;
}

export interface SignUpResult {
	/** True when the provider requires the user to confirm their email before logging in. */
	needsEmailConfirmation: boolean;
}

export interface PasswordResetResult {
	/** Demo mode only: no email is sent, so the UI should navigate here directly. */
	demoRedirectTo?: string;
}

export interface AuthService {
	/** "supabase" or "demo" (local, in-browser fake auth used when Supabase isn't configured) */
	readonly mode: "supabase" | "demo";
	/** Resolves the current user once the provider has restored its session. */
	getUser(): Promise<AuthUser | null>;
	onChange(listener: (user: AuthUser | null) => void): () => void;
	signUpWithEmail(email: string, password: string): Promise<SignUpResult>;
	signInWithEmail(email: string, password: string): Promise<void>;
	/** May redirect the browser away from the app (Supabase) and come back authenticated. */
	signInWithGoogle(): Promise<void>;
	sendPasswordReset(email: string): Promise<PasswordResetResult>;
	/** Sets a new password for the signed-in user or the pending recovery. */
	updatePassword(newPassword: string): Promise<void>;
	/** True while the user arrived from a password-reset link and may set a new password. */
	isRecoveryPending(): Promise<boolean>;
	signOut(): Promise<void>;
	/** Bearer token for the CMU Explore API, or null when signed out (or when demo auth runs without the API). */
	getAccessToken(): Promise<string | null>;
}
