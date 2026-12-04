import { createContext, useContext } from "react";
import { AuthService, AuthUser } from "./types";

export interface AuthContextValue {
	/** "loading" until the session has been restored and the user's profile exists */
	status: "loading" | "ready";
	user: AuthUser | null;
	mode: AuthService["mode"];
	signUpWithEmail: AuthService["signUpWithEmail"];
	signInWithEmail: AuthService["signInWithEmail"];
	signInWithGoogle: AuthService["signInWithGoogle"];
	sendPasswordReset: AuthService["sendPasswordReset"];
	updatePassword: AuthService["updatePassword"];
	isRecoveryPending: AuthService["isRecoveryPending"];
	signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
	const value = useContext(AuthContext);
	if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
	return value;
}
