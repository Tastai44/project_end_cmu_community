import { useState, useEffect } from "react";
import { Modal, Box, Button, Chip, InputAdornment, Paper, Stack, TextField } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import Diversity3OutlinedIcon from "@mui/icons-material/Diversity3Outlined";
import AddGroup from "../../components/Groups/AddGroup";
import GroupCard from "../../components/Groups/GroupCard";
import { IGroup } from "../../interface/Group";
import { CardGridSkeleton, EmptyState, PageHeader } from "../../components/ui";
import { api } from "../../data";
import { useCurrentUser } from "../../hooks/useCurrentUser";

type Filter = "all" | "yours" | "discover";

const gridSx = { display: "grid", gap: 2, gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 200px), 1fr))" } as const;

export default function Groups() {
	const { uid } = useCurrentUser();
	const [open, setOpen] = useState(false);
	const [groupData, setGroupData] = useState<IGroup[]>([]);
	const [loading, setLoading] = useState(true);
	const [filter, setFilter] = useState<Filter>("all");
	const [search, setSearch] = useState("");

	useEffect(() => {
		setLoading(true);
		return api.groups.watch({}, (queriedData) => {
			setGroupData(queriedData);
			setLoading(false);
		});
	}, []);

	const isMine = (group: IGroup) => group.hostId === uid || group.members.includes(uid ?? "");
	// Public groups plus private groups you host or belong to.
	const visibleGroups = groupData.filter((group) => group.status === "Public" || isMine(group));
	const query = search.trim().toLowerCase();
	const shown = visibleGroups
		.filter((group) => (filter === "yours" ? isMine(group) : filter === "discover" ? !isMine(group) : true))
		.filter((group) => !query || `${group.groupName} ${group.details}`.toLowerCase().includes(query));
	const yoursCount = visibleGroups.filter(isMine).length;

	const filters: { key: Filter; label: string }[] = [
		{ key: "all", label: "All" },
		{ key: "yours", label: `Your groups (${yoursCount})` },
		{ key: "discover", label: "Discover" },
	];

	return (
		<Box sx={{ width: "100%" }}>
			<Modal open={open} onClose={() => setOpen(false)} aria-label="Create group">
				<Box>
					<AddGroup closeEdit={() => setOpen(false)} />
				</Box>
			</Modal>
			<PageHeader
				icon={<Diversity3OutlinedIcon />}
				title="Groups"
				subtitle="Classes, clubs and interests at CMU"
				actions={
					<Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
						Create group
					</Button>
				}
			/>
			<Paper sx={{ p: 1.5, mb: 2 }}>
				<TextField
					fullWidth
					size="small"
					placeholder="Search groups"
					value={search}
					onChange={(event) => setSearch(event.target.value)}
					inputProps={{ "aria-label": "Search groups" }}
					InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
				/>
				<Stack direction="row" spacing={1} sx={{ mt: 1.5, overflowX: "auto" }} role="group" aria-label="Show">
					{filters.map((item) => (
						<Chip
							key={item.key}
							label={item.label}
							color={filter === item.key ? "primary" : "default"}
							variant={filter === item.key ? "filled" : "outlined"}
							onClick={() => setFilter(item.key)}
							aria-pressed={filter === item.key}
						/>
					))}
				</Stack>
			</Paper>
			{loading ? (
				<CardGridSkeleton count={4} minWidth={200} />
			) : shown.length === 0 ? (
				<Paper>
					{visibleGroups.length === 0 ? (
						<EmptyState
							icon={<Diversity3OutlinedIcon />}
							title="No groups yet"
							description="Create a group to bring people together around a class, club or interest."
							action={<Button variant="contained" onClick={() => setOpen(true)}>Create group</Button>}
						/>
					) : query ? (
						<EmptyState icon={<SearchIcon />} title={`No groups match "${search.trim()}"`} description="Try another name." />
					) : filter === "yours" ? (
						<EmptyState
							icon={<Diversity3OutlinedIcon />}
							title="You're not in any groups yet"
							description="A group host can add you, or you can create your own group."
							action={<Button variant="contained" onClick={() => setOpen(true)}>Create group</Button>}
						/>
					) : (
						<EmptyState icon={<Diversity3OutlinedIcon />} title="No other groups to discover" description="You're already in every public group." />
					)}
				</Paper>
			) : (
				<Box sx={gridSx}>
					{shown.map((group) => (
						<GroupCard key={group.gId} group={group} role={group.hostId === uid ? "You host this group" : isMine(group) ? "Member" : undefined} />
					))}
				</Box>
			)}
		</Box>
	);
}
