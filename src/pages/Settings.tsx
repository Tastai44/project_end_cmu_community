import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, List, Stack, Switch } from "@mui/material";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import { NavRow, PageHeader, SectionCard } from "../components/ui";
import EditProfile from "../components/Profile/EditProfile";
import { useColorMode } from "../utils/ColorModeContext";
import { useAuth } from "../auth/AuthContext";
import { useCurrentUser } from "../hooks/useCurrentUser";
import PopupAlert from "../components/PopupAlert";

/** Settings: appearance, account (profile, password) and sign out. Built only from features that already exist. */
export default function Settings() {
	const { mode, toggleColorMode } = useColorMode();
	const { signOut } = useAuth();
	const { user } = useCurrentUser();
	const navigate = useNavigate();
	const [openEdit, setOpenEdit] = useState(false);

	const handleLogout = async () => {
		try {
			await signOut();
		} catch (error) {
			console.error("Error signing out: ", error);
			PopupAlert("Couldn't log out. Please try again.", "error");
		}
		navigate("/login");
	};

	return (
		<Box>
			<PageHeader icon={<SettingsOutlinedIcon />} title="Settings" subtitle="Manage how CMU Explore looks and your account" />
			{user && <EditProfile open={openEdit} onClose={() => setOpenEdit(false)} user={user} />}
			<Stack spacing={2}>
				<SectionCard title="Appearance" disablePadding>
					<List disablePadding sx={{ px: 1, pb: 1 }}>
						<NavRow
							onClick={toggleColorMode}
							label="Dark mode"
							secondary="Easier on the eyes at night"
							icon={<DarkModeOutlinedIcon />}
							trailing={<Switch edge="end" checked={mode === "dark"} tabIndex={-1} inputProps={{ "aria-label": "Dark mode" }} />}
						/>
					</List>
				</SectionCard>

				<SectionCard title="Account" disablePadding>
					<List disablePadding sx={{ px: 1, pb: 1 }}>
						{user?.email && <NavRow label="Email" secondary={user.email} icon={<MailOutlineIcon />} />}
						<NavRow onClick={() => setOpenEdit(true)} label="Edit profile" secondary="Name, bio, faculty, year and Instagram" icon={<PersonOutlineIcon />} />
						<NavRow to="/reset-password" label="Change password" secondary="Choose a new password" icon={<LockOutlinedIcon />} />
					</List>
				</SectionCard>

				<SectionCard title="Your activity" disablePadding>
					<List disablePadding sx={{ px: 1, pb: 1 }}>
						<NavRow to="/saved" label="Saved posts" icon={<BookmarkBorderIcon />} />
						<NavRow to="/notifications" label="Notifications" icon={<NotificationsNoneIcon />} />
						{user && <NavRow to={`/profileBlog/${user.uid}`} label="Your profile" icon={<PersonOutlineIcon />} />}
					</List>
				</SectionCard>

				<SectionCard disablePadding>
					<List disablePadding sx={{ p: 1 }}>
						<NavRow onClick={handleLogout} label="Log out" icon={<LogoutIcon />} />
					</List>
				</SectionCard>
			</Stack>
		</Box>
	);
}
