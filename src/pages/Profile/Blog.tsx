import { useState, useEffect, useMemo, ReactNode } from "react";
import { Box, Chip, Paper, Stack, Typography } from "@mui/material";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import MContainer from "../../components/MContainer/MContainer";
import PostForm from "../../components/MContainer/PostForm";
import { useParams } from "react-router-dom";
import { Post, ShareUser } from "../../interface/PostContent";
import ShareContent from "./ShareContent";
import { EventPost } from "../../interface/Event";
import ShareEvent from "../../components/Events/ShareEvent";
import { api } from "../../data";
import { EmptyState, PostListSkeleton } from "../../components/ui";
import ProfileSidebar from "../../components/Profile/ProfileSidebar";
import EditProfile from "../../components/Profile/EditProfile";
import { useUser } from "../../hooks/useUser";
import { useCurrentUser } from "../../hooks/useCurrentUser";

import { canSeePost } from "../../helper/visibility";
import { User } from "../../interface/User";

type Tab = "posts" | "shared";

function PostCard({ post, viewer }: { post: Post; viewer: User[] }) {
	return (
		<MContainer
			owner={post.owner}
			groupName={post.groupName}
			groupId={post.groupId}
			postId={post.id}
			caption={post.caption}
			hashTagTopic={post.hashTagTopic}
			status={post.status}
			createAt={post.createAt}
			dateCreated={post.dateCreated}
			emoji={post.emoji}
			photoPost={post.photoPost}
			likeNumber={post.likes.length}
			likes={post.likes}
			commentNumber={post.comments.length}
			shareUsers={post.shareUsers}
			userInfo={viewer}
			location={post.location}
		/>
	);
}

/** A shared post or event: the "X shared this" strip above the original. */
function SharedItem({ children, header }: { children: ReactNode; header: ReactNode }) {
	return (
		<Paper sx={{ overflow: "hidden" }}>
			{header}
			<Box sx={{ px: { xs: 0, sm: 1 }, pb: { xs: 0, sm: 1 }, "& > *": { boxShadow: "none" } }}>{children}</Box>
		</Paper>
	);
}

export default function Blog() {
	const { userId } = useParams();
	const { user } = useUser(userId);
	const { user: viewer, uid: viewerId } = useCurrentUser();
	const [tab, setTab] = useState<Tab>("posts");
	const [eventData, setEventData] = useState<EventPost[]>([]);
	const [data, setData] = useState<Post[]>([]);
	const [sharePost, setSharePost] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);
	const [openEdit, setOpenEdit] = useState(false);
	const isOwner = viewerId !== undefined && viewerId === userId;
	const viewerList = useMemo(() => (viewer ? [viewer] : []), [viewer]);

	useEffect(() => {
		setLoading(true);
		const unsubscribe = api.posts.watch({ owner: userId }, (queriedData) => {
			setData(queriedData);
			setLoading(false);
		});
		const eventUnsubscribe = api.events.watch({}, setEventData);
		const shareUnsubscribe = api.posts.watch({ participant: userId }, setSharePost);
		return () => {
			unsubscribe();
			eventUnsubscribe();
			shareUnsubscribe();
		};
	}, [userId]);

	useEffect(() => {
		setTab("posts");
	}, [userId]);

	// Posts written by this user that the viewer is allowed to see.
	const visiblePosts = useMemo(() => data.filter((post) => post.owner === userId && canSeePost(post, viewer)), [data, userId, viewer]);

	// Shares: the same rules as before the redesign.
	const isOwnShare = (share: ShareUser) =>
		(share.status == "Private" && share.shareBy == userId && share.shareTo == userId) || (share.shareBy == userId && share.status == "Public");
	const sharedByUser = sharePost.filter((post) => post.shareUsers.some(isOwnShare));
	const sharedToUser = sharePost.filter((post) => post.shareUsers.some((share) => share.shareTo == userId && share.status == "Friend"));
	const isOwnEventShare = (share: ShareUser) =>
		(share.status == "Private" && share.shareBy == viewerId && share.shareTo == viewerId) || (share.shareBy == userId && share.status == "Public");
	const ownEventShares = eventData.filter((event) => event.shareUsers.some(isOwnEventShare));
	const eventShares = ownEventShares.length > 0
		? ownEventShares.map((event) => ({
			event,
			shareUsers: event.shareUsers.filter((share) => share.status == "Private" || (share.status == "Public" && share.shareBy == userId)),
		}))
		: eventData
			.filter((event) => event.shareUsers.some((share) => share.shareTo == userId && share.status == "Friend"))
			.map((event) => ({ event, shareUsers: event.shareUsers.filter((share) => share.status == "Friend" && share.shareTo == userId) }));
	const sharedCount = sharedByUser.length + sharedToUser.length + eventShares.length;

	const name = user ? user.firstName : "This user";

	return (
		<Box
			sx={{
				display: "grid",
				gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2fr) minmax(0, 3fr)" },
				gap: 2,
				alignItems: "start",
			}}
		>
			{user && (
				<Box sx={{ position: { md: "sticky" }, top: { md: 72 } }}>
					<ProfileSidebar user={user} posts={visiblePosts} isOwner={isOwner} onEditDetails={() => setOpenEdit(true)} />
					{isOwner && <EditProfile open={openEdit} onClose={() => setOpenEdit(false)} user={user} />}
				</Box>
			)}

			<Stack spacing={2} sx={{ minWidth: 0 }}>
				{isOwner && viewer && (
					<Paper sx={{ p: 1.5 }}>
						<PostForm inFoUser={viewerList} />
					</Paper>
				)}

				<Paper sx={{ px: 2, py: 1.5, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
					<Typography variant="h2" sx={{ fontSize: 20 }}>
						{tab === "posts" ? "Posts" : "Shared"}
					</Typography>
					<Stack direction="row" spacing={1} role="group" aria-label="Show">
						<Chip
							icon={<ArticleOutlinedIcon />}
							label="Posts"
							color={tab === "posts" ? "primary" : "default"}
							variant={tab === "posts" ? "filled" : "outlined"}
							onClick={() => setTab("posts")}
							aria-pressed={tab === "posts"}
						/>
						<Chip
							icon={<ShareOutlinedIcon />}
							label={sharedCount > 0 ? `Shared (${sharedCount})` : "Shared"}
							color={tab === "shared" ? "primary" : "default"}
							variant={tab === "shared" ? "filled" : "outlined"}
							onClick={() => setTab("shared")}
							aria-pressed={tab === "shared"}
						/>
					</Stack>
				</Paper>

				{loading ? (
					<PostListSkeleton />
				) : tab === "posts" ? (
					visiblePosts.length === 0 ? (
						<Paper>
							<EmptyState
								icon={<ArticleOutlinedIcon />}
								title={isOwner ? "You haven't posted yet" : "No posts to show"}
								description={isOwner ? "Share a photo or an update with your friends using the box above." : `${name} hasn't posted anything you can see yet.`}
							/>
						</Paper>
					) : (
						visiblePosts.map((post) => <PostCard key={post.id} post={post} viewer={viewerList} />)
					)
				) : sharedCount === 0 ? (
					<Paper>
						<EmptyState
							icon={<ShareOutlinedIcon />}
							title="Nothing shared yet"
							description={isOwner ? "Posts and events you share to your profile will show up here." : `Posts and events ${name} shares will show up here.`}
						/>
					</Paper>
				) : (
					<>
						{sharedByUser.map((post) => (
							<SharedItem
								key={`by-${post.id}`}
								header={
									<ShareContent
										userId={userId}
										postId={post.id}
										shareUsers={post.shareUsers.filter((share) => (share.status == "Private" || share.status == "Public") && share.shareBy == userId)}
									/>
								}
							>
								<PostCard post={post} viewer={viewerList} />
							</SharedItem>
						))}
						{sharedToUser.map((post) => (
							<SharedItem
								key={`to-${post.id}`}
								header={
									<ShareContent
										userId={post.shareUsers.find((share) => share.shareBy)?.shareBy}
										postId={post.id}
										shareUsers={post.shareUsers.filter((share) => share.status == "Friend" && share.shareTo == userId)}
									/>
								}
							>
								<PostCard post={post} viewer={viewerList} />
							</SharedItem>
						))}
						{eventShares.map(({ event, shareUsers }) => (
							<SharedItem
								key={`event-${event.eventId}`}
								header={<ShareContent userId={userId} eventId={event.eventId} shareUsers={shareUsers} />}
							>
								<ShareEvent
									eventId={event.eventId}
									startDate={event.startDate}
									startTime={event.startTime}
									title={event.title}
									endDate={event.endDate}
									endTime={event.endTime}
									userId={event.owner}
									coverPhoto={event.coverPhoto}
								/>
							</SharedItem>
						))}
					</>
				)}
			</Stack>
		</Box>
	);
}
