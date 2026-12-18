import { ReactNode, useEffect, useMemo, useState } from "react";
import { api } from "../data";
import { User } from "../interface/User";
import { authService } from ".";
import { AuthUser } from "./types";
import { AuthContext, AuthContextValue } from "./AuthContext";

/**
 * Key of the session cache that existing components read synchronously
 * (`JSON.parse(localStorage.getItem("user"))`). It is written only here, after the auth
 * provider has confirmed the session, and holds { uid, firstName, lastName, email }.
 */
const SESSION_CACHE_KEY = "user";

function splitName(user: AuthUser): { firstName: string; lastName: string } {
	if (user.firstName || user.lastName) return { firstName: user.firstName ?? "", lastName: user.lastName ?? "" };
	if (user.fullName) {
		const [first, ...rest] = user.fullName.trim().split(/\s+/);
		return { firstName: first, lastName: rest.join(" ") };
	}
	return { firstName: user.email.split("@")[0], lastName: "" };
}

/** Creates the app profile on first login and marks the user active. */
async function ensureProfile(user: AuthUser): Promise<User> {
	const existing = await api.users.get(user.id);
	if (existing) {
		return (await api.users.update(user.id, { isActive: true })) ?? existing;
	}
	const { firstName, lastName } = splitName(user);
	return api.users.create({
		uid: user.id,
		username: "",
		email: user.email,
		firstName,
		lastName,
		faculty: "None",
		aboutMe: "",
		instagram: "",
		year: "",
		friendList: [],
		userRole: "user",
		isActive: true,
		createdAt: new Date().toLocaleString(),
		profilePhoto: "default.png",
		coverPhoto: "default.png",
	});
}

export default function AuthProvider({ children }: { children: ReactNode }) {
	const [status, setStatus] = useState<AuthContextValue["status"]>("loading");
	const [user, setUser] = useState<AuthUser | null>(null);

	useEffect(() => {
		let cancelled = false;
		const apply = async (next: AuthUser | null) => {
			if (next) {
				try {
					const profile = await ensureProfile(next);
					localStorage.setItem(
						SESSION_CACHE_KEY,
						JSON.stringify({ uid: profile.uid, firstName: profile.firstName, lastName: profile.lastName, email: profile.email })
					);
				} catch (error) {
					console.error("Could not load the user profile", error);
				}
			} else {
				localStorage.removeItem(SESSION_CACHE_KEY);
			}
			if (!cancelled) {
				setUser(next);
				setStatus("ready");
			}
		};
		authService.getUser().then(apply);
		const unsubscribe = authService.onChange((next) => {
			void apply(next);
		});
		return () => {
			cancelled = true;
			unsubscribe();
		};
	}, []);

	const value = useMemo<AuthContextValue>(
		() => ({
			status,
			user,
			mode: authService.mode,
			signUpWithEmail: authService.signUpWithEmail,
			signInWithEmail: authService.signInWithEmail,
			signInWithGoogle: authService.signInWithGoogle,
			sendPasswordReset: authService.sendPasswordReset,
			updatePassword: authService.updatePassword,
			isRecoveryPending: authService.isRecoveryPending,
			signOut: async () => {
				if (user) {
					await api.users.update(user.id, { isActive: false }).catch(() => undefined);
				}
				await authService.signOut();
			},
		}),
		[status, user]
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
