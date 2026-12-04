import EachGroup from "./EachGroup";
import { Typography, Button, Divider, Box } from "@mui/material";
import { NavLink } from "react-router-dom";
import { IGroup } from "../../interface/Group";
import { useEffect, useState } from "react";
import SearchContent from "../TopBar/SearchContent";
import SearchIcon from "@mui/icons-material/Search";
import { User } from "../../interface/User";
import { api } from "../../data";

interface IFunction {
	openAddGroup: () => void;
}
interface IData {
	groupData: IGroup[];
}

export default function GroupContainer({
	openAddGroup,
	groupData,
}: IFunction & IData) {
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [openSearch, setOpenSearch] = useState<boolean>(false);
	const [inFoUser, setInFoUser] = useState<User[]>([]);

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

	const handleOpenSearch = () => {
		setOpenSearch(true);
	};
	const handleCloseSearch = () => {
		setOpenSearch(false);
	};

	return (
		<Box sx={{ width: "100%", bgcolor: "background.paper", color: "var(--app-text)" }}>
			<SearchContent
				openSearchBar={openSearch}
				handleCloseSearchBar={handleCloseSearch}
				inFoUser={inFoUser}
			/>
			<Box
				sx={{
					display: "flex",
					justifyContent: "space-between",
					padding: 1,
				}}
			>
				<Typography variant="h4">Groups</Typography>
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
							}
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
						}}
						onClick={openAddGroup}
					>
						Create Group
					</Button>
				</Box>
			</Box>
			<Divider style={{ background: "var(--app-divider)", marginBottom: 10 }} />
			{groupData
				.filter(
					(item) =>
						item.status === "Public" ||
						(item.hostId === userInfo.uid) ||
						item.members.some((member) => member === userInfo.uid)
				)
				.map((g) => (
					<NavLink key={g.gId} to={`/groupDetail/${g.gId}`}>
						<EachGroup title={g.groupName} />
					</NavLink>
				))}
		</Box>
	);
}
