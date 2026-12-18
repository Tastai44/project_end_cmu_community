import { useEffect, useMemo, useState } from "react";
import { Box, InputAdornment, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import { useParams } from "react-router-dom";
import FriendCard from "../../components/Profile/FriendCard";
import { User } from "../../interface/User";
import { api } from "../../data";
import { EmptyState, ListSkeleton, SectionCard } from "../../components/ui";
import { useUser } from "../../hooks/useUser";
import { useCurrentUser } from "../../hooks/useCurrentUser";

export default function Friends() {
	const { userId } = useParams();
	const { user } = useUser(userId);
	const { user: viewer, uid: viewerId } = useCurrentUser();
	const [friends, setFriends] = useState<User[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchValue, setValue] = useState("");
	const isOwner = viewerId !== undefined && viewerId === userId;
	const friendIds = useMemo(() => user?.friendList?.map((friend) => friend.friendId) ?? [], [user?.friendList]);

	useEffect(() => {
		if (!user) return;
		if (friendIds.length === 0) {
			setFriends([]);
			setLoading(false);
			return;
		}
		return api.users.watch({ uids: friendIds }, (list) => {
			setFriends(list);
			setLoading(false);
		});
	}, [user, friendIds]);

	const viewerFriendIds = useMemo(() => new Set(viewer?.friendList?.map((friend) => friend.friendId) ?? []), [viewer?.friendList]);
	const query = searchValue.trim().toLowerCase();
	const shown = friends
		.filter((friend) => !query || `${friend.firstName} ${friend.lastName} ${friend.username ?? ""}`.toLowerCase().includes(query))
		.sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`));
	const mutualWith = (friend: User) => friend.friendList?.filter((item) => item.friendId !== viewerId && viewerFriendIds.has(item.friendId)).length ?? 0;
	const name = user?.firstName ?? "This user";

	return (
		<SectionCard
			title={friends.length > 0 ? `Friends · ${friends.length}` : "Friends"}
			action={
				friends.length > 0 && (
					<TextField
						size="small"
						placeholder="Search friends"
						value={searchValue}
						onChange={(event) => setValue(event.target.value)}
						inputProps={{ "aria-label": "Search friends" }}
						InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
						sx={{ width: { xs: 160, sm: 240 } }}
					/>
				)
			}
		>
			{loading ? (
				<ListSkeleton rows={4} avatar="rounded" />
			) : friends.length === 0 ? (
				<EmptyState
					icon={<PeopleOutlineIcon />}
					title={isOwner ? "No friends yet" : `${name} has no friends yet`}
					description={isOwner ? "Find people you know on the Members page and add them as friends." : undefined}
				/>
			) : shown.length === 0 ? (
				<EmptyState compact icon={<SearchIcon />} title={`No friends match "${searchValue.trim()}"`} description="Check the spelling or try another name." />
			) : (
				<Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
					{shown.map((friend) => (
						<FriendCard key={friend.uid} friend={friend} mutualCount={mutualWith(friend)} canManage={isOwner} viewerId={viewerId} />
					))}
				</Box>
			)}
		</SectionCard>
	);
}
