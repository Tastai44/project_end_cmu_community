import { ReactNode } from "react";
import { Box, Paper } from "@mui/material";
import { useParams } from "react-router-dom";
import ProCoverImage from "../Profile/ProCoverImage";
import TabLink from "../../pages/Profile/TabLink";

/** Facebook-style profile: full-width header (cover, avatar, name, actions, tabs) above the page content. */
export default function ProfileLayout({ children }: { children: ReactNode }) {
	const { userId } = useParams();
	return (
		<>
			<Paper square elevation={1} sx={{ mb: 2 }}>
				<Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 0, md: 2 } }}>
					<ProCoverImage />
					<TabLink userId={userId ?? ""} />
				</Box>
			</Paper>
			<Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 0.5, sm: 2 }, pb: 2 }}>{children}</Box>
		</>
	);
}
