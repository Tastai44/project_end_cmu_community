import { ComponentType } from "react";
import { SvgIconProps } from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import GroupsIcon from "@mui/icons-material/Groups";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import EventIcon from "@mui/icons-material/Event";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import TagIcon from "@mui/icons-material/Tag";
import Diversity3Icon from "@mui/icons-material/Diversity3";
import Diversity3OutlinedIcon from "@mui/icons-material/Diversity3Outlined";
import FlagIcon from "@mui/icons-material/Flag";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import HistoryIcon from "@mui/icons-material/History";
import SettingsIcon from "@mui/icons-material/Settings";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";

export interface NavItem {
	key: "home" | "friends" | "members" | "events" | "communities" | "groups" | "saved" | "memories" | "settings" | "reports";
	to: string;
	label: string;
	icon: ComponentType<SvgIconProps>;
	activeIcon: ComponentType<SvgIconProps>;
	/** Accent for the round shortcut icon in the sidebar and menu (same in light and dark mode). */
	color: string;
	/** Match the path exactly (only Home). */
	end?: boolean;
	/** Personal shortcut: shown in the left sidebar and the mobile menu, not as a top tab. */
	shortcutOnly?: boolean;
}

/**
 * The app's main destinations, in display order. Single source for the top tabs, the left sidebar,
 * the mobile bottom bar and the mobile menu. Reports is only included for admins.
 */
export function mainNavItems(uid: string | undefined, isAdmin: boolean): NavItem[] {
	const items: NavItem[] = [
		{ key: "home", to: "/", label: "Home", icon: HomeOutlinedIcon, activeIcon: HomeIcon, color: "#1B74E4", end: true },
		{ key: "friends", to: `/friends/${uid ?? ""}`, label: "Friends", icon: PeopleAltOutlinedIcon, activeIcon: PeopleAltIcon, color: "#1B9AE4" },
		{ key: "members", to: "/members", label: "Members", icon: GroupsOutlinedIcon, activeIcon: GroupsIcon, color: "#8E51E2" },
		{ key: "events", to: "/events", label: "Events", icon: EventOutlinedIcon, activeIcon: EventIcon, color: "#E4405F" },
		{ key: "communities", to: "/topics", label: "Communities", icon: TagIcon, activeIcon: TagIcon, color: "#F7A21B" },
		{ key: "groups", to: "/groups", label: "Groups", icon: Diversity3OutlinedIcon, activeIcon: Diversity3Icon, color: "#2ABBA7" },
		{ key: "saved", to: "/saved", label: "Saved", icon: BookmarkBorderIcon, activeIcon: BookmarkIcon, color: "#A64DD6", shortcutOnly: true },
		{ key: "memories", to: "/memories", label: "Memories", icon: HistoryIcon, activeIcon: HistoryIcon, color: "#1B9AE4", shortcutOnly: true },
		{ key: "settings", to: "/settings", label: "Settings", icon: SettingsOutlinedIcon, activeIcon: SettingsIcon, color: "#65676B", shortcutOnly: true },
	];
	if (isAdmin) {
		items.push({ key: "reports", to: "/report", label: "Reports", icon: FlagOutlinedIcon, activeIcon: FlagIcon, color: "#F02849" });
	}
	return items;
}
