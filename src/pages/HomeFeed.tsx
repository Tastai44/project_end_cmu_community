import { useState, useEffect } from "react";
import MContainer from "../components/MContainer/MContainer";
import PostForm from "../components/MContainer/PostForm";
import Box from "@mui/material/Box";

import { Post } from "../interface/PostContent";
import { User } from "../interface/User";
import { Item } from "../App";
import Loading from "../components/Loading";
import { api } from "../data";

export default function HomeFeed() {
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const [postData, setPostData] = useState<Post[]>([]);
	const [openLoading, setOpenLoading] = useState(false);

	useEffect(() => {
		setOpenLoading(true);
		const unsubscribe = api.posts.watch({}, (queriedData) => {
				setPostData(queriedData);
				setOpenLoading(false);
			});

		return () => {
			unsubscribe();
		};
	}, []);

	useEffect(() => {
		const unsubscribe = api.users.watchOne(userInfo.uid, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
	}, [userInfo.uid]);

	return (
		<>
			<Loading
				openLoading={openLoading}
			/>
			<Item sx={{ backgroundColor: "var(--app-paper)", margin: 1, borderRadius: "10px" }}>
				<PostForm inFoUser={inFoUser} />
			</Item>
			<Item sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
				{postData
					.filter(
						(post) =>
							post.status == "Public" ||
							(post.status == "Friend" &&
								inFoUser.some((user) =>
									user.friendList?.some(
										(friend) => friend.friendId == post.owner
									)
								)) ||
							post.owner === userInfo.uid
					)
					.map((m) => (
						<Box key={m.id}>
							{(m.status === "Public" || m.status === "Friend") && (
								<MContainer
									owner={m.owner}
									postId={m.id}
									caption={m.caption}
									hashTagTopic={m.hashTagTopic}
									status={m.status}
									createAt={m.createAt}
									emoji={m.emoji}
									photoPost={m.photoPost}
									likeNumber={m.likes.length}
									likes={m.likes}
									commentNumber={m.comments.length}
									groupName={m.groupName}
									groupId={m.groupId}
									shareUsers={m.shareUsers}
									userInfo={inFoUser}
									location={m.location}
								/>
							)}
						</Box>
					))}
			</Item>
		</>
	);
}
