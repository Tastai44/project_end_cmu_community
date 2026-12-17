import { useState, useEffect } from "react";
import { Modal, Box, Button, Divider, Typography } from "@mui/material";
import AddGroup from "../../components/Groups/AddGroup";
import { IGroup } from "../../interface/Group";
import { User } from "../../interface/User";
import SearchContent from "../../components/TopBar/SearchContent";
import { NavLink } from "react-router-dom";
import EachGroup from "../../components/Groups/EachGroup";
import SearchIcon from "@mui/icons-material/Search";
import { themeApp } from "../../utils/Theme";
import Diversity3OutlinedIcon from "@mui/icons-material/Diversity3Outlined";
import { EmptyState, ListSkeleton } from "../../components/ui";
import { api } from "../../data";

export default function Groups() {
	const [open, setOpen] = useState(false);
	const [groupData, setGroupData] = useState<IGroup[]>([]);
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [openSearch, setOpenSearch] = useState<boolean>(false);
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const [openLoading, setOpenLoading] = useState(true);

	useEffect(() => {
		setOpenLoading(true);
		const unsubscribe = api.groups.watch({}, (queriedData) => {
				setGroupData(queriedData);
				setOpenLoading(false);
			});
		return () => {
			unsubscribe();
		};
	}, []);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const queriedData = await api.users.get(userInfo.uid);
				setInFoUser(queriedData ? [queriedData] : []);
			} catch (error) {
				console.error("Error fetching data:", error);
			}
		};
		fetchData();
	}, [userInfo.uid]);

	const handleOpen = () => setOpen(true);
	const handleClose = () => setOpen(false);

	const handleOpenSearch = () => {
		setOpenSearch(true);
	};
	const handleCloseSearch = () => {
		setOpenSearch(false);
	};

	// Public groups plus private groups you host or belong to.
	const visibleGroups = groupData.filter(
		(item) =>
			item.status === "Public" ||
			(item.hostId === userInfo.uid) ||
			item.members.some((member) => member === userInfo.uid)
	);

	return (
		<>
			<Modal
				open={open}
				onClose={handleClose}
				aria-labelledby="modal-modal-title"
				aria-describedby="modal-modal-description"
			>
				<Box>
					<AddGroup closeEdit={handleClose} />
				</Box>
			</Modal>
			<Box sx={{ width: "100%", bgcolor: "background.paper", color: "var(--app-text)", borderRadius: "10px" }}>
				<SearchContent
					openSearchBar={openSearch}
					handleCloseSearchBar={handleCloseSearch}
					inFoUser={inFoUser}
				/>
				<Box
					sx={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						p: 1,
						[themeApp.breakpoints.down("lg")]: {
							flexDirection: "column"
						}
					}}
				>
					<Typography variant="h4" sx={{ mr: 1 }}>Groups</Typography>
					<Box
						sx={{
							display: "flex",
							gap: "5px",
						}}
					>
						<Button
							size="small"
							variant="outlined"
							startIcon={<SearchIcon />}
							sx={{
								border: "1px solid var(--app-divider)",
								width: "100px",
								color: "var(--app-text)",
								"&:hover": {
									backgroundColor: "var(--app-surface)"
								},
								borderRadius: "20px",
							}}
							onClick={handleOpenSearch}
						>
							Search...
						</Button>
						<Button
							size="small"
							sx={{
								fontSize: "16px",
								"&:hover": { backgroundColor: "var(--app-surface-hover)", color: "var(--app-text)" },
								backgroundColor: "var(--app-primary)",
								color: "#fff",
								borderRadius: "20px",
							}}
							onClick={handleOpen}
						>
							Create Group
						</Button>
					</Box>
				</Box>
				<Divider style={{ background: "var(--app-divider)", marginBottom: 10 }} />
				<Box sx={{ maxHeight: "500px", overflow: "auto" }}>
					{openLoading ? (
						<ListSkeleton rows={4} avatar="rounded" />
					) : visibleGroups.length === 0 ? (
						<EmptyState
							compact
							icon={<Diversity3OutlinedIcon />}
							title="No groups yet"
							description="Create a group to bring people together around a class, club or interest."
							action={<Button variant="contained" onClick={handleOpen}>Create group</Button>}
						/>
					) : (
						visibleGroups.map((g) => (
							<NavLink key={g.gId} to={`/groupDetail/${g.gId}`}>
								<EachGroup title={g.groupName} />
							</NavLink>
						))
					)}
				</Box>
			</Box>
		</>
	);
}
