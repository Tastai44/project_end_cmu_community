import { Box, Button, Card, CardActionArea, Typography } from "@mui/material";
import PublicIcon from "@mui/icons-material/Public";
import LockIcon from "@mui/icons-material/Lock";
import Diversity3OutlinedIcon from "@mui/icons-material/Diversity3Outlined";
import { Link as RouterLink } from "react-router-dom";
import { IGroup } from "../../interface/Group";
import { useImageUrls } from "../../hooks/useImageUrls";

interface GroupCardProps {
	group: IGroup;
	/** "Host", "Member" or nothing, shown as a small label. */
	role?: string;
}

/** Group tile for the Groups page grid: cover, name, privacy, member count, and a "View group" button. */
export default function GroupCard({ group, role }: GroupCardProps) {
	const { urlFor } = useImageUrls();
	const cover = urlFor(group.coverPhoto);
	const isPublic = group.status === "Public";
	const memberCount = group.members.length;
	const to = `/groupDetail/${group.gId}`;

	return (
		<Card sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
			<CardActionArea component={RouterLink} to={to} sx={{ flexGrow: 1, display: "flex", flexDirection: "column", alignItems: "stretch" }}>
				<Box
					sx={{
						aspectRatio: "16 / 9",
						bgcolor: "var(--app-primary-soft)",
						color: "primary.main",
						display: "grid",
						placeItems: "center",
						backgroundImage: cover ? `url("${cover}")` : "none",
						backgroundSize: "cover",
						backgroundPosition: "center",
					}}
				>
					{!cover && <Diversity3OutlinedIcon sx={{ fontSize: 48 }} aria-hidden />}
				</Box>
				<Box sx={{ p: 1.5, flexGrow: 1 }}>
					<Typography component="h3" sx={{ fontWeight: 700, fontSize: 16, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
						{group.groupName}
					</Typography>
					<Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
						{isPublic ? <PublicIcon sx={{ fontSize: 16 }} /> : <LockIcon sx={{ fontSize: 16 }} />}
						{isPublic ? "Public" : "Private"} · {memberCount} {memberCount === 1 ? "member" : "members"}
					</Typography>
					{role && (
						<Typography variant="caption" sx={{ color: "primary.main", fontWeight: 600 }}>
							{role}
						</Typography>
					)}
				</Box>
			</CardActionArea>
			<Box sx={{ p: 1.5, pt: 0 }}>
				<Button
					fullWidth
					component={RouterLink}
					to={to}
					tabIndex={-1}
					aria-hidden
					sx={{ bgcolor: "var(--app-primary-soft)", color: "var(--app-primary-text)", "&:hover": { bgcolor: "var(--app-surface-hover)" } }}
				>
					View group
				</Button>
			</Box>
		</Card>
	);
}
