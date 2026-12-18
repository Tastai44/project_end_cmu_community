import { useEffect, useMemo, useState } from "react";
import { Box, Paper } from "@mui/material";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import MContainer from "../components/MContainer/MContainer";
import { EmptyState, PageHeader, PostListSkeleton } from "../components/ui";
import { Post } from "../interface/PostContent";
import { api } from "../data";
import { useCurrentUser } from "../hooks/useCurrentUser";

/** Posts the signed-in user saved from a post's options menu, most recently saved first. */
export default function Saved() {
	const { user, uid, loading: userLoading } = useCurrentUser();
	const [posts, setPosts] = useState<Post[]>([]);
	const [postsLoading, setPostsLoading] = useState(true);

	useEffect(() => {
		return api.posts.watch({}, (data) => {
			setPosts(data);
			setPostsLoading(false);
		});
	}, []);

	const savedPosts = useMemo(() => {
		if (!user) return [];
		const friendIds = new Set(user.friendList?.map((friend) => friend.friendId) ?? []);
		const byId = new Map(posts.map((post) => [post.id, post]));
		return [...(user.savedPosts ?? [])]
			.sort((a, b) => b.savedAt.localeCompare(a.savedAt))
			.map((saved) => byId.get(saved.postId))
			.filter((post): post is Post => !!post)
			// Only show posts you can still see (the owner may have changed who can see them).
			.filter(
				(post) =>
					post.owner === uid ||
					post.status === "Public" ||
					(post.status === "Friend" && friendIds.has(post.owner))
			);
	}, [user, posts, uid]);

	const loading = userLoading || postsLoading;
	const me = user ? [user] : [];

	return (
		<>
			<PageHeader icon={<BookmarkBorderIcon />} title="Saved" subtitle="Posts you saved to come back to. Only you can see this list." />
			{loading ? (
				<PostListSkeleton count={2} />
			) : savedPosts.length === 0 ? (
				<Paper>
					<EmptyState
						icon={<BookmarkBorderIcon />}
						title="No saved posts yet"
						description="Open the ••• menu on any post and choose Save post to keep it here."
					/>
				</Paper>
			) : (
				<Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
					{savedPosts.map((m) => (
						<MContainer
							key={m.id}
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
							userInfo={me}
							location={m.location}
						/>
					))}
				</Box>
			)}
		</>
	);
}
