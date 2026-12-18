import { useEffect, useState } from "react";
import { api } from "../data";
import { User } from "../interface/User";

/** Live profile of any user. `loading` is true until the first value arrives; `user` is undefined if it doesn't exist. */
export function useUser(uid: string | undefined) {
	const [user, setUser] = useState<User | undefined>(undefined);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!uid) {
			setUser(undefined);
			setLoading(false);
			return;
		}
		setLoading(true);
		return api.users.watchOne(uid, (profile) => {
			setUser(profile);
			setLoading(false);
		});
	}, [uid]);

	return { user, loading };
}
