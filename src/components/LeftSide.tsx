import { useState, useEffect, ComponentType } from "react";
import {
	Box,
	Avatar,
	Divider,
	List,
	ListItem,
	ListItemButton,
	ListItemText,
	SvgIconProps,
} from "@mui/material";
import FlagIcon from "@mui/icons-material/Flag";
import HomeIcon from "@mui/icons-material/Home";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import GroupsIcon from "@mui/icons-material/Groups";
import DateRangeIcon from "@mui/icons-material/DateRange";
import TagIcon from "@mui/icons-material/Tag";
import Diversity3Icon from "@mui/icons-material/Diversity3";
import { NavLink } from "react-router-dom";
import { User } from "../interface/User";
import { api } from "../data";

interface Shortcut {
	to: string;
	label: string;
	icon: ComponentType<SvgIconProps>;
	color: string;
}

function ShortcutRow({ to, label, icon: Icon, color }: Shortcut) {
	return (
		<ListItem disablePadding>
			<ListItemButton component={NavLink} to={to} end={to === "/"} sx={rowSx}>
				<Box
					sx={{
						width: 36,
						height: 36,
						borderRadius: "50%",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						bgcolor: "var(--app-surface-strong)",
						color,
						mr: 1.5,
						flexShrink: 0,
					}}
				>
					<Icon fontSize="small" />
				</Box>
				<ListItemText primary={label} primaryTypographyProps={{ fontWeight: 500, fontSize: 15 }} />
			</ListItemButton>
		</ListItem>
	);
}

const rowSx = {
	py: 1,
	px: 1,
	color: "text.primary",
	"&:hover": { bgcolor: "var(--app-surface-hover)" },
	"&.active": { bgcolor: "var(--app-primary-soft)", color: "primary.main" },
};

export default function LeftSide() {
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const IsAdmin = inFoUser.some((user) => user.userRole === "admin");
	const [imageUrls, setImageUrls] = useState<string[]>([]);

	useEffect(() => {
		const unsubscribe = api.users.watchOne(userInfo.uid, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
	}, [userInfo.uid]);

	useEffect(() => {
		const fetchImages = async () => {
			try {
				const urls = await api.files.listUrls();
				setImageUrls(urls);
			} catch (error) {
				console.error('Error fetching images:', error);
			}
		};
		fetchImages();
	}, []);

	const shortcuts: Shortcut[] = [
		{ to: "/", label: "Home", icon: HomeIcon, color: "#1B74E4" },
		{ to: `/friends/${userInfo.uid}`, label: "Friends", icon: PeopleAltIcon, color: "#1B9AE4" },
		{ to: "/members", label: "Members", icon: GroupsIcon, color: "#8E51E2" },
		{ to: "/events", label: "Events", icon: DateRangeIcon, color: "#E4405F" },
		{ to: "/topics", label: "Topics", icon: TagIcon, color: "#F7A21B" },
		{ to: "/groups", label: "Groups", icon: Diversity3Icon, color: "#2ABBA7" },
		...(IsAdmin ? [{ to: "/report", label: "Reports", icon: FlagIcon, color: "#F02849" }] : []),
	];

	return (
		<Box component="nav" aria-label="Shortcuts">
			<List disablePadding>
				{inFoUser.map((user) => (
					<ListItem key={user.uid} disablePadding>
						<ListItemButton component={NavLink} to={`/profileBlog/${userInfo.uid}`} sx={rowSx}>
							<Avatar
								alt={`${user.firstName} ${user.lastName}`}
								src={imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))}
								sx={{ width: 36, height: 36, mr: 1.5 }}
							/>
							<ListItemText
								primary={`${user.firstName} ${user.lastName}`}
								primaryTypographyProps={{ fontWeight: 500, fontSize: 15 }}
							/>
						</ListItemButton>
					</ListItem>
				))}
				{shortcuts.map((shortcut) => (
					<ShortcutRow key={shortcut.label} {...shortcut} />
				))}
			</List>
			<Divider sx={{ my: 1, mx: 1 }} />
			<Box sx={{ px: 1, fontSize: 13, color: "text.secondary" }}>CMU Explore</Box>
		</Box>
	);
}
