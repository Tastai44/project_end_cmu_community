import { useState, useEffect } from "react";
import MContainer from "../components/MContainer/MContainer";
import PostForm from "../components/MContainer/PostForm";
import { Box, Paper } from "@mui/material";
import DynamicFeedOutlinedIcon from "@mui/icons-material/DynamicFeedOutlined";

import { Post } from "../interface/PostContent";
import { User } from "../interface/User";
import { EmptyState, PostListSkeleton } from "../components/ui";
import { api } from "../data";

export default function HomeFeed() {
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const [postData, setPostData] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		setLoading(true);
		const unsubscribe = api.posts.watch({}, (queriedData) => {
				setPostData(queriedData);
				setLoading(false);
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

	// Public posts, friends-only posts from friends, and your own posts. Private posts only show on the owner's profile.
	const visiblePosts = postData.filter(
		(post) =>
			(post.status == "Public" ||
				(post.status == "Friend" &&
					inFoUser.some((user) =>
						user.friendList?.some(
							(friend) => friend.friendId == post.owner
						)
					)) ||
				post.owner === userInfo.uid) &&
			(post.status === "Public" || post.status === "Friend")
	);

	return (
		<>
			<Paper sx={{ px: 2, pt: 1.5, pb: 1, mb: 2 }}>
				<PostForm inFoUser={inFoUser} />
			</Paper>
			{loading ? (
				<PostListSkeleton />
			) : visiblePosts.length === 0 ? (
				<Paper>
					<EmptyState
						icon={<DynamicFeedOutlinedIcon />}
						title="No posts yet"
						description="Share something with the community, or add friends to see what they post."
					/>
				</Paper>
			) : (
				<Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
					{visiblePosts.map((m) => (
						<Box key={m.id}>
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
						</Box>
					))}
				</Box>
			)}
		</>
	);
}
