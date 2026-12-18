import { useState } from "react";
import { Box, Button, Divider, Stack, Typography } from "@mui/material";
import { useParams } from "react-router-dom";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import { SectionCard, ListSkeleton } from "../../components/ui";
import EditProfile from "../../components/Profile/EditProfile";
import { profileFacts } from "../../components/Profile/profileFacts";
import { useUser } from "../../hooks/useUser";
import { useCurrentUser } from "../../hooks/useCurrentUser";

export default function AboutMe() {
	const { userId } = useParams();
	const { user, loading } = useUser(userId);
	const { uid: viewerId } = useCurrentUser();
	const [openEdit, setOpenEdit] = useState(false);
	const isOwner = viewerId !== undefined && viewerId === userId;

	if (loading || !user) {
		return (
			<SectionCard title="About">
				<ListSkeleton rows={4} />
			</SectionCard>
		);
	}

	const facts = profileFacts(user);

	return (
		<SectionCard
			title="About"
			action={
				isOwner && (
					<Button size="small" startIcon={<BorderColorOutlinedIcon fontSize="small" />} onClick={() => setOpenEdit(true)}>
						Edit details
					</Button>
				)
			}
		>
			{isOwner && <EditProfile open={openEdit} onClose={() => setOpenEdit(false)} user={user} />}
			<Stack spacing={2} divider={<Divider flexItem />}>
				<Box component="section" aria-labelledby="about-bio">
					<Typography id="about-bio" variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
						Bio
					</Typography>
					<Typography color={user.aboutMe ? "text.primary" : "text.secondary"} sx={{ whiteSpace: "pre-wrap" }}>
						{user.aboutMe || (isOwner ? "Add a short bio so people know a little about you." : "No bio yet.")}
					</Typography>
				</Box>
				<Box component="section" aria-labelledby="about-details">
					<Typography id="about-details" variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
						Details
					</Typography>
					{facts.length === 0 ? (
						<Typography color="text.secondary">No details to show.</Typography>
					) : (
						<Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
							{facts.map((fact) => (
								<Box key={fact.key} sx={{ display: "flex", gap: 1.5, alignItems: "flex-start", "& > svg": { color: "text.secondary", mt: 0.25 } }}>
									{fact.icon}
									<Box sx={{ minWidth: 0 }}>
										<Typography sx={{ overflowWrap: "anywhere" }}>{fact.text}</Typography>
										<Typography variant="caption" color="text.secondary">{fact.label}</Typography>
									</Box>
								</Box>
							))}
						</Box>
					)}
				</Box>
			</Stack>
		</SectionCard>
	);
}
