import { useEffect, useState } from "react";
import { Box, Divider, List, Typography } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { IGroup } from "../interface/Group";
import { api } from "../data";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { mainNavItems } from "./Layout/navItems";
import { NavRow, UserAvatar } from "./ui";

/** How many of your groups are listed before "See more". */
const GROUPS_PREVIEW = 5;

/** Left column of the feed layout (lg and up): your profile, main destinations and your groups. */
export default function LeftSide() {
	const { user, uid, isAdmin } = useCurrentUser();
	const [groups, setGroups] = useState<IGroup[]>([]);
	const [showAllGroups, setShowAllGroups] = useState(false);

	useEffect(() => {
		if (!uid) return;
		return api.groups.watch({ member: uid }, setGroups);
	}, [uid]);

	const fullName = user ? `${user.firstName} ${user.lastName}` : "";
	const shownGroups = showAllGroups ? groups : groups.slice(0, GROUPS_PREVIEW);

	return (
		<Box component="nav" aria-label="Shortcuts" sx={{ pr: 1 }}>
			<List disablePadding>
				{user && (
					<NavRow
						to={`/profileBlog/${uid}`}
						label={fullName}
						rawIcon
						icon={<UserAvatar name={fullName} photo={user.profilePhoto} size={36} />}
					/>
				)}
				{mainNavItems(uid, isAdmin).map((item) => (
					<NavRow key={item.key} to={item.to} end={item.end} label={item.label} icon={<item.activeIcon fontSize="small" />} iconColor={item.color} />
				))}
			</List>

			{groups.length > 0 && (
				<>
					<Divider sx={{ my: 1, mx: 1 }} />
					<Typography variant="subtitle1" component="h2" color="text.secondary" sx={{ px: 1, py: 0.5 }}>
						Your groups
					</Typography>
					<List disablePadding>
						{shownGroups.map((group) => (
							<NavRow
								key={group.gId}
								to={`/groupDetail/${group.gId}`}
								label={group.groupName}
								rawIcon
								icon={<UserAvatar name={group.groupName} photo={group.coverPhoto} size={36} variant="rounded" />}
							/>
						))}
						{groups.length > GROUPS_PREVIEW && (
							<NavRow
								onClick={() => setShowAllGroups((value) => !value)}
								label={showAllGroups ? "See less" : `See more (${groups.length - GROUPS_PREVIEW})`}
								icon={showAllGroups ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
							/>
						)}
					</List>
				</>
			)}

			<Divider sx={{ my: 1, mx: 1 }} />
			<Typography variant="caption" color="text.secondary" sx={{ px: 1 }}>
				CMU Explore
			</Typography>
		</Box>
	);
}
