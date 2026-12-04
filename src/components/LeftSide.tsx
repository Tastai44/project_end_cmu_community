import { useState, useEffect } from "react";
import {
	styled,
	Paper,
	Box,
	Avatar,
	List,
	ListItem,
	ListItemButton,
	ListItemIcon,
	ListItemText,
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

const Item = styled(Paper)(({ theme }) => ({
	backgroundColor: theme.palette.background.paper,
	...theme.typography.body2,
	padding: theme.spacing(1),
	textAlign: "center",
	color: theme.palette.text.secondary,
}));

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

	return (
		<Box sx={{ width: "100%", display: { xs: "none", lg: "flex" } }}>
			<Box sx={{ width: "100%", flexDirection: "column", ml: 5 }}>
				<NavLink to={`/profileBlog/${userInfo.uid}`}>
					{inFoUser.map((user) => (
						<Item
							key={user.uid}
							sx={{
								display: "flex",
								alignItems: "center",
								gap: "10px",
								fontWeight: "bold",
								borderRadius: "10px",
								"&:hover": { backgroundColor: "var(--app-surface-hover)" }
							}}
						>
							<Avatar alt="Remy Sharp" src={imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))} />
							{user.firstName} {user.lastName}
						</Item>
					))}
				</NavLink>

				<Paper sx={{ backgroundColor: "var(--app-paper)", mt: 1, p: 1, borderRadius: "10px" }}>
					<List>
						<ListItem disablePadding>
							<NavLink
								to="/"
								style={({ isActive, isPending }) => {
									return {
										fontWeight: isPending ? "bold" : "",
										color: isActive ? "var(--app-text)" : "var(--app-text-secondary)",
										backgroundColor: isActive ? "var(--app-surface-hover)" : "",
										width: isActive ? "100%" : "100%",
										borderRadius: "10px",
									};
								}}
							>
								<ListItemButton sx={{ "&:hover": { borderRadius: "10px" } }}>
									<ListItemIcon>
										<HomeIcon />
									</ListItemIcon>
									<ListItemText primary="Home" />
								</ListItemButton>
							</NavLink>
						</ListItem>

						<ListItem disablePadding>
							<NavLink
								to={`/friends/${userInfo.uid}`}
								style={({ isActive, isPending }) => {
									return {
										fontWeight: isPending ? "bold" : "",
										color: isActive ? "var(--app-text)" : "var(--app-text-secondary)",
										backgroundColor: isActive ? "var(--app-surface-hover)" : "",
										width: isActive ? "100%" : "100%",
										borderRadius: "10px",
									};
								}}
							>
								<ListItemButton sx={{ "&:hover": { borderRadius: "10px" } }}>
									<ListItemIcon>
										<PeopleAltIcon />
									</ListItemIcon>
									<ListItemText primary="Friends" />
								</ListItemButton>
							</NavLink>
						</ListItem>

						<ListItem disablePadding>
							<NavLink
								to="/members"
								style={({ isActive, isPending }) => {
									return {
										fontWeight: isPending ? "bold" : "",
										color: isActive ? "var(--app-text)" : "var(--app-text-secondary)",
										backgroundColor: isActive ? "var(--app-surface-hover)" : "",
										width: isActive ? "100%" : "100%",
										borderRadius: "10px",
									};
								}}
							>
								<ListItemButton sx={{ "&:hover": { borderRadius: "10px" } }}>
									<ListItemIcon>
										<GroupsIcon />
									</ListItemIcon>
									<ListItemText primary="Members" />
								</ListItemButton>
							</NavLink>
						</ListItem>

						<ListItem disablePadding>
							<NavLink
								to="/events"
								style={({ isActive, isPending }) => {
									return {
										fontWeight: isPending ? "bold" : "",
										color: isActive ? "var(--app-text)" : "var(--app-text-secondary)",
										backgroundColor: isActive ? "var(--app-surface-hover)" : "",
										width: isActive ? "100%" : "100%",
										borderRadius: "10px",
									};
								}}
							>
								<ListItemButton sx={{ "&:hover": { borderRadius: "10px" } }}>
									<ListItemIcon>
										<DateRangeIcon />
									</ListItemIcon>
									<ListItemText primary="Events" />
								</ListItemButton>
							</NavLink>
						</ListItem>

						<ListItem disablePadding>
							<NavLink
								to="/topics"
								style={({ isActive, isPending }) => {
									return {
										fontWeight: isPending ? "bold" : "",
										color: isActive ? "var(--app-text)" : "var(--app-text-secondary)",
										backgroundColor: isActive ? "var(--app-surface-hover)" : "",
										width: isActive ? "100%" : "100%",
										borderRadius: "10px",
									};
								}}
							>
								<ListItemButton sx={{ "&:hover": { borderRadius: "10px" } }}>
									<ListItemIcon>
										<TagIcon />
									</ListItemIcon>
									<ListItemText primary="Topics" />
								</ListItemButton>
							</NavLink>
						</ListItem>
						<ListItem disablePadding>
							<NavLink
								to="/groups"
								style={({ isActive, isPending }) => {
									return {
										fontWeight: isPending ? "bold" : "",
										color: isActive ? "var(--app-text)" : "var(--app-text-secondary)",
										backgroundColor: isActive ? "var(--app-surface-hover)" : "",
										width: isActive ? "100%" : "100%",
										borderRadius: "10px",
									};
								}}
							>
								<ListItemButton sx={{ "&:hover": { borderRadius: "10px" } }}>
									<ListItemIcon>
										<Diversity3Icon />
									</ListItemIcon>
									<ListItemText primary="Groups" />
								</ListItemButton>
							</NavLink>
						</ListItem>

						{IsAdmin && (
							<ListItem disablePadding>
								<NavLink
									to="/Report"
									style={({ isActive, isPending }) => {
										return {
											fontWeight: isPending ? "bold" : "",
											color: isActive ? "var(--app-text)" : "var(--app-text-secondary)",
											backgroundColor: isActive ? "var(--app-surface-hover)" : "",
											width: isActive ? "100%" : "100%",
											borderRadius: "10px",
										};
									}}
								>
									<ListItemButton sx={{ "&:hover": { borderRadius: "10px" } }}>
										<ListItemIcon>
											<FlagIcon />
										</ListItemIcon>
										<ListItemText primary="Reports" />
									</ListItemButton>
								</NavLink>
							</ListItem>
						)}

					</List>
				</Paper>
			</Box>
		</Box >
	);
}
