/**
 * TEMPORARY fake auth used when Supabase isn't configured (no VITE_SUPABASE_* env vars).
 * Everything stays in this browser's localStorage. Passwords are SHA-256 hashed, but this is
 * NOT secure. It only exists so the app is usable before the Supabase project is set up.
 *
 * - Email/password sign-up and login work against local accounts (seed users included).
 * - "Continue with Google" signs in a fixed demo Google account (no real Google call).
 * - Password reset sends no email; the UI jumps straight to /reset-password.
 */
import { SEED_ACCOUNTS, SEED_PASSWORD } from "../data/local/seed";
import { newId } from "../data";
import { AuthService, AuthUser } from "./types";

const STORAGE_KEY = "cmu-explore-demo-auth";

interface DemoAccount {
	id: string;
	email: string;
	passwordHash: string;
	fullName?: string;
}

interface DemoState {
	accounts: DemoAccount[];
	sessionUserId: string | null;
	recoveryEmail: string | null;
}

export const DEMO_GOOGLE_ACCOUNT = {
	id: "demo-google-user",
	email: "google.demo@example.com",
	fullName: "Google Demo",
};

async function hash(password: string): Promise<string> {
	const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
	return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

function load(): DemoState {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (raw) return JSON.parse(raw) as DemoState;
	} catch {
		// fall through to a fresh state
	}
	return { accounts: [], sessionUserId: null, recoveryEmail: null };
}

function toAuthUser(account: DemoAccount | undefined): AuthUser | null {
	return account ? { id: account.id, email: account.email, fullName: account.fullName } : null;
}

const authError = (message: string) => new Error(message);

export function createDemoAuth(): AuthService {
	const listeners = new Set<(user: AuthUser | null) => void>();
	let ready: Promise<void> | null = null;

	const save = (state: DemoState) => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
		const user = toAuthUser(state.accounts.find((a) => a.id === state.sessionUserId));
		listeners.forEach((listener) => listener(user));
	};

	/** Seed accounts for the sample users the first time demo auth runs. */
	const ensureSeeded = () => {
		ready ??= (async () => {
			const state = load();
			const passwordHash = await hash(SEED_PASSWORD);
			let changed = false;
			for (const seed of SEED_ACCOUNTS) {
				if (!state.accounts.some((a) => a.id === seed.uid)) {
					state.accounts.push({ id: seed.uid, email: seed.email, passwordHash });
					changed = true;
				}
			}
			if (changed) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
		})();
		return ready;
	};

	window.addEventListener("storage", (event) => {
		if (event.key !== STORAGE_KEY) return;
		const state = load();
		const user = toAuthUser(state.accounts.find((a) => a.id === state.sessionUserId));
		listeners.forEach((listener) => listener(user));
	});

	/**
	 * With the CMU Explore API (VITE_API_URL), demo sign-in gets its token from the API's development-only
	 * POST /dev/token, for the same email and id. The token is reused until a minute before it expires.
	 */
	const apiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
	let cached: { userId: string; token: string; expiresAt: number } | null = null;
	let pending: Promise<string | null> | null = null;
	const fetchDevToken = async (account: DemoAccount): Promise<string | null> => {
		const response = await fetch(`${apiUrl}/dev/token`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email: account.email, uid: account.id }),
		});
		if (!response.ok) throw new Error(`Demo sign-in with the API failed (${response.status})`);
		const session = (await response.json()) as { accessToken: string; expiresIn: number };
		cached = { userId: account.id, token: session.accessToken, expiresAt: Date.now() + (session.expiresIn - 60) * 1000 };
		return session.accessToken;
	};

	const findByEmail = (state: DemoState, email: string) =>
		state.accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());

	return {
		mode: "demo",
		async getUser() {
			await ensureSeeded();
			const state = load();
			return toAuthUser(state.accounts.find((a) => a.id === state.sessionUserId));
		},
		onChange(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		async signUpWithEmail(email, password) {
			await ensureSeeded();
			const state = load();
			if (findByEmail(state, email)) throw authError("User already registered");
			if (password.length < 6) throw authError("Password should be at least 6 characters");
			const account = { id: newId(), email: email.trim(), passwordHash: await hash(password) };
			save({ ...state, accounts: [...state.accounts, account], sessionUserId: account.id });
			return { needsEmailConfirmation: false };
		},
		async signInWithEmail(email, password) {
			await ensureSeeded();
			const state = load();
			const account = findByEmail(state, email);
			if (!account || account.passwordHash !== (await hash(password))) throw authError("Invalid login credentials");
			save({ ...state, sessionUserId: account.id });
		},
		async signInWithGoogle() {
			await ensureSeeded();
			const state = load();
			const accounts = state.accounts.some((a) => a.id === DEMO_GOOGLE_ACCOUNT.id)
				? state.accounts
				: [...state.accounts, { ...DEMO_GOOGLE_ACCOUNT, passwordHash: "" }];
			save({ ...state, accounts, sessionUserId: DEMO_GOOGLE_ACCOUNT.id });
		},
		async sendPasswordReset(email) {
			await ensureSeeded();
			const state = load();
			const account = findByEmail(state, email);
			if (!account) throw authError("No account found for this email");
			save({ ...state, recoveryEmail: account.email });
			return { demoRedirectTo: "/reset-password" };
		},
		async updatePassword(newPassword) {
			if (newPassword.length < 6) throw authError("Password should be at least 6 characters");
			const state = load();
			const target =
				(state.recoveryEmail && findByEmail(state, state.recoveryEmail)) ||
				state.accounts.find((a) => a.id === state.sessionUserId);
			if (!target) throw authError("Reset link is invalid or has expired");
			const passwordHash = await hash(newPassword);
			save({
				...state,
				accounts: state.accounts.map((a) => (a.id === target.id ? { ...a, passwordHash } : a)),
				recoveryEmail: null,
				sessionUserId: target.id,
			});
		},
		async isRecoveryPending() {
			return !!load().recoveryEmail;
		},
		async signOut() {
			save({ ...load(), sessionUserId: null });
		},
		async getAccessToken() {
			if (!apiUrl) return null;
			const state = load();
			const account = state.accounts.find((a) => a.id === state.sessionUserId);
			if (!account) return null;
			if (cached && cached.userId === account.id && cached.expiresAt > Date.now()) return cached.token;
			pending ??= fetchDevToken(account).finally(() => {
				pending = null;
			});
			return pending;
		},
	};
}
