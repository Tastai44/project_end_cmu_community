import { useEffect, useState } from "react";
import { api } from "../data";
import { useAuth } from "../auth/AuthContext";
import { User } from "../interface/User";

/**
 * Live profile of the signed-in user. `loading` is true until the first value arrives.
 * Use this instead of reading `localStorage["user"]` and watching `api.users` in every component.
 */
export function useCurrentUser() {
	const { user: authUser } = useAuth();
	const uid = authUser?.id;
	const [user, setUser] = useState<User | undefined>(undefined);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!uid) return;
		setLoading(true);
		return api.users.watchOne(uid, (profile) => {
			setUser(profile);
			setLoading(false);
		});
	}, [uid]);

	return { user, uid, loading, isAdmin: user?.userRole === "admin" };
}
