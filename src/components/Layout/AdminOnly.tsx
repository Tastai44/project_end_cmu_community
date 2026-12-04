import { ReactNode, useEffect, useState } from "react";
import { api } from "../../data";
import { useAuth } from "../../auth/AuthContext";
import Loading from "../Loading";
import NotAvailable from "../NotAvailable";

/**
 * Renders its children only for users with userRole "admin".
 * UI guard only: the future backend must enforce admin rights on its moderation endpoints.
 */
export default function AdminOnly({ children }: { children: ReactNode }) {
	const { user } = useAuth();
	const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

	useEffect(() => {
		if (!user) return;
		return api.users.watchOne(user.id, (profile) => setIsAdmin(profile?.userRole === "admin"));
	}, [user]);

	if (isAdmin === null) return <Loading openLoading={true} />;
	if (!isAdmin) return <NotAvailable kind="page" backTo="/" backLabel="Go to Home" />;
	return <>{children}</>;
}
