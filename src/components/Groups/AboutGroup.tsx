import { Box, Stack, Typography } from "@mui/material";
import PublicIcon from "@mui/icons-material/Public";
import LockIcon from "@mui/icons-material/Lock";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { SectionCard } from "../ui";
import { timeLabel } from "../../helper/time";

interface IData {
	details: string;
	status?: string;
	createAt?: string;
}

/** "About" card on a group page: description, privacy and when it was created. */
export default function AboutGroup({ details, status, createAt }: IData) {
	const isPublic = status === "Public";
	const created = createAt ? timeLabel(createAt).full : "";
	return (
		<SectionCard title="About">
			<Typography sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", mb: 2 }} color={details ? "text.primary" : "text.secondary"}>
				{details || "No description yet."}
			</Typography>
			<Stack spacing={1.5}>
				{status && (
					<Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
						{isPublic ? <PublicIcon color="action" /> : <LockIcon color="action" />}
						<Box>
							<Typography sx={{ fontWeight: 600 }}>{isPublic ? "Public" : "Private"}</Typography>
							<Typography variant="body2" color="text.secondary">
								{isPublic ? "Anyone can see this group and its posts." : "Only members can see this group and its posts."}
							</Typography>
						</Box>
					</Box>
				)}
				{created && (
					<Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
						<AccessTimeIcon color="action" />
						<Typography>Created {created}</Typography>
					</Box>
				)}
			</Stack>
		</SectionCard>
	);
}
