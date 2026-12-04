import { ChangeEvent, useEffect, useState } from "react";
import { Divider, Paper, Typography, Box, Grid } from "@mui/material";
import FriendCard from "../../components/Profile/FriendCard";
import { useParams } from "react-router-dom";
import { User } from "../../interface/User";
import SearchFriend from "../../components/Profile/SearchFriend";
import SearchBar from "../../helper/SearchBar";
import { themeApp } from "../../utils/Theme";
import TabLink from "./TabLink";
import { api } from "../../data";

export default function Friends() {
	const { userId } = useParams();
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const [otherUser, setOtherUser] = useState<User[]>([]);
	const [searchValue, setValue] = useState("");

	useEffect(() => {
		const unsubscribe = api.users.watchOne(userId ?? "", (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
	}, [userId]);

	useEffect(() => {
		const unsubscribe = api.users.watch({}, (queriedData) => {
				setOtherUser(queriedData);
			});
		return () => {
			unsubscribe();
		};
	}, [userId]);

	const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
		const value = event.target.value;
		setValue(value);
	};

	return (
		<>
			<TabLink
				userId={userId ?? ""}
			/>
			<Box sx={{ width: "100%" }}>
				<Paper
					sx={{
						width: "100%",
						display: "flex",
						flexDirection: "column",
						borderRadius: "10px"
					}}
				>
					<Box
						sx={{
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
						}}
					>
						<Box sx={{ m: 1, fontSize: "20px" }} component="p">
							Friends
						</Box>
						<Box sx={{
							[themeApp.breakpoints.down("lg")]: {
								mr: 2,
							}
						}}>
							<SearchBar
								searchValue={searchValue}
								handleSearch={handleSearch}
								backgroupColor={'var(--app-surface)'}
							/>

						</Box>

					</Box>
					<Divider light sx={{ background: "var(--app-divider)", mb: 1 }} />
					{searchValue === "" ? (
						<>
							{inFoUser.map((user) => (
								<Grid sx={{ flexGrow: 1, gap: 2 }} container key={user.uid}>
									{user.friendList?.length !== 0 ? (
										otherUser.filter((other) => user.friendList?.some((friend) => friend.friendId == other.uid)).map((other) => (
											<FriendCard
												key={other.uid}
												username={other.username}
												profilePhoto={other.profilePhoto}
												uid={other.uid}
												friendList={user.friendList ? user.friendList : []}
											/>
										))
									) : (
										<>
											<Typography
												sx={{
													color: "primary.contrastText",
													ml: 1,
												}}
											>
												You have no friend...
											</Typography>
										</>
									)}
								</Grid>
							))}
						</>
					) : (
						<SearchFriend
							userId={userId ?? ""}
							searchValue={searchValue}
							friendList={inFoUser.find((user) => user.friendList)?.friendList}
							otherUser={otherUser}
						/>
					)}

				</Paper>
			</Box>
		</>
	);
}
