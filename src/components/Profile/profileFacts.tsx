import { ReactNode } from "react";
import { Link } from "@mui/material";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import InstagramIcon from "@mui/icons-material/Instagram";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { User } from "../../interface/User";

/** Instagram handle without "@" or a full URL, or "" when it isn't a usable handle. */
export function instagramHandle(value?: string): string {
	const handle = (value ?? "").trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/.*$/, "");
	return /^[A-Za-z0-9._]{1,30}$/.test(handle) ? handle : "";
}

/** The facts shown in "Intro" and on the About tab; each row only when it has a value. */
export function profileFacts(user: User) {
	const handle = instagramHandle(user.instagram);
	const joined = user.createdAt ? new Date(user.createdAt) : undefined;
	return [
		user.faculty && { key: "faculty", icon: <SchoolOutlinedIcon />, label: "Faculty", text: `Studies at ${user.faculty}` },
		user.year && { key: "year", icon: <EventOutlinedIcon />, label: "Year", text: `Year ${user.year}` },
		user.status && user.status !== "Undefined" && { key: "status", icon: <FavoriteBorderIcon />, label: "Relationship", text: user.status === "In relationship" ? "In a relationship" : user.status },
		user.instagram && {
			key: "instagram",
			icon: <InstagramIcon />,
			label: "Instagram",
			text: handle ? (
				<Link href={`https://www.instagram.com/${handle}`} target="_blank" rel="noopener noreferrer" underline="hover">
					@{handle}
				</Link>
			) : (
				user.instagram
			),
		},
		joined && !Number.isNaN(joined.getTime()) && {
			key: "joined",
			icon: <AccessTimeIcon />,
			label: "Joined",
			text: `Joined ${joined.toLocaleDateString(undefined, { month: "long", year: "numeric" })}`,
		},
	].filter(Boolean) as { key: string; icon: ReactNode; label: string; text: ReactNode }[];
}

