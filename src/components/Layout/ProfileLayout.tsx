import { ReactNode } from "react";
import { Box, Paper, Skeleton } from "@mui/material";
import { useParams } from "react-router-dom";
import ProCoverImage from "../Profile/ProCoverImage";
import TabLink from "../../pages/Profile/TabLink";
import NotAvailable from "../NotAvailable";
import { useUser } from "../../hooks/useUser";

/** Facebook-style profile: full-width header (cover, avatar, name, actions, tabs) above the page content. */
export default function ProfileLayout({ children }: { children: ReactNode }) {
	const { userId } = useParams();
	const { user, loading } = useUser(userId);

	if (!loading && !user) {
		return <NotAvailable kind="profile" backTo="/" backLabel="Go to Home" />;
	}

	return (
		<>
			<Paper square elevation={1} sx={{ mb: 2 }}>
				<Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 0, md: 2 } }}>
					{user ? (
						<ProCoverImage user={user} />
					) : (
						<Box aria-busy="true" aria-label="Loading profile">
							<Skeleton variant="rectangular" sx={{ height: { xs: 180, sm: 260, md: 340 }, borderRadius: { xs: 0, md: "0 0 12px 12px" } }} />
							<Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, alignItems: "center", gap: 2, px: { xs: 2, md: 4 }, pb: 2 }}>
								<Skeleton variant="circular" sx={{ width: { xs: 140, md: 168 }, height: { xs: 140, md: 168 }, mt: { xs: -9, md: -4 } }} />
								<Box sx={{ flexGrow: 1, width: "100%", maxWidth: 320 }}>
									<Skeleton width="80%" height={40} />
									<Skeleton width="40%" />
								</Box>
							</Box>
						</Box>
					)}
					<TabLink userId={userId ?? ""} />
				</Box>
			</Paper>
			<Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 0.5, sm: 2 }, pb: 2 }}>{children}</Box>
		</>
	);
}
