import { ReactNode } from "react";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { PageLoader } from "../ui";
import NotAvailable from "../NotAvailable";

/**
 * Renders its children only for users with userRole "admin".
 * UI guard only: the future backend must enforce admin rights on its moderation endpoints.
 */
export default function AdminOnly({ children }: { children: ReactNode }) {
	const { loading, isAdmin } = useCurrentUser();

	if (loading) return <PageLoader />;
	if (!isAdmin) return <NotAvailable kind="page" backTo="/" backLabel="Go to Home" />;
	return <>{children}</>;
}
