import { useState, useEffect, useRef } from "react";
import MContainer from "../components/MContainer/MContainer";
import PostForm from "../components/MContainer/PostForm";
import { Box, Button, Paper, Typography } from "@mui/material";
import DynamicFeedOutlinedIcon from "@mui/icons-material/DynamicFeedOutlined";

import { Post } from "../interface/PostContent";
import { User } from "../interface/User";
import { EmptyState, PostListSkeleton } from "../components/ui";
import { api } from "../data";
import { visuallyHidden } from "../helper/a11y";

/** Posts rendered per page; more load as the user nears the end of the feed. */
const PAGE_SIZE = 10;

export default function HomeFeed() {
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const [postData, setPostData] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);
	const [limit, setLimit] = useState(PAGE_SIZE);
	const sentinelRef = useRef<HTMLDivElement>(null);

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

	const shownPosts = visiblePosts.slice(0, limit);
	const hasMore = visiblePosts.length > limit;

	// Infinite scroll: load the next page when the sentinel below the last post comes into view.
	useEffect(() => {
		const sentinel = sentinelRef.current;
		if (!hasMore || !sentinel || typeof IntersectionObserver === "undefined") return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) setLimit((value) => value + PAGE_SIZE);
			},
			{ rootMargin: "600px 0px" }
		);
		observer.observe(sentinel);
		return () => observer.disconnect();
	}, [hasMore, limit]);

	return (
		<>
			{/* The feed has no visible title; this gives screen readers a page heading. */}
			<Typography component="h1" sx={visuallyHidden}>Home feed</Typography>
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
					{shownPosts.map((m) => (
						<Box key={m.id}>
							<MContainer
								owner={m.owner}
								postId={m.id}
								caption={m.caption}
								hashTagTopic={m.hashTagTopic}
								status={m.status}
								createAt={m.createAt}
								dateCreated={m.dateCreated}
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
					{hasMore ? (
						<Box ref={sentinelRef} sx={{ display: "flex", justifyContent: "center" }}>
							<Button variant="outlined" onClick={() => setLimit((value) => value + PAGE_SIZE)}>
								Load more posts
							</Button>
						</Box>
					) : (
						visiblePosts.length > PAGE_SIZE && (
							<Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", py: 2 }}>
								You&apos;re all caught up.
							</Typography>
						)
					)}
				</Box>
			)}
		</>
	);
}
