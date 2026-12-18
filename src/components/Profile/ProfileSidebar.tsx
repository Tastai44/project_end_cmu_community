import { useEffect, useMemo, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { User } from "../../interface/User";
import { Post } from "../../interface/PostContent";
import { api } from "../../data";
import { SectionCard, UserAvatar } from "../ui";
import { useImageUrls } from "../../hooks/useImageUrls";
import { timeLabel } from "../../helper/time";
import { profileFacts } from "./profileFacts";

function IntroCard({ user, isOwner, onEdit }: { user: User; isOwner: boolean; onEdit?: () => void }) {
	const facts = profileFacts(user);
	return (
		<SectionCard title="Intro">
			{user.aboutMe && (
				<Typography sx={{ textAlign: "center", whiteSpace: "pre-wrap", mb: facts.length ? 2 : 0 }}>{user.aboutMe}</Typography>
			)}
			<Stack spacing={1.5}>
				{facts.map((fact) => (
					<Box key={fact.key} sx={{ display: "flex", alignItems: "center", gap: 1.5, color: "text.secondary", "& > svg": { fontSize: 22 } }}>
						{fact.icon}
						<Typography color="text.primary" sx={{ minWidth: 0, overflowWrap: "anywhere" }}>{fact.text}</Typography>
					</Box>
				))}
			</Stack>
			{!user.aboutMe && facts.length === 0 && (
				<Typography color="text.secondary" sx={{ textAlign: "center" }}>
					{isOwner ? "Tell people a little about yourself." : "No details to show."}
				</Typography>
			)}
			{isOwner && onEdit && (
				<Button fullWidth onClick={onEdit} sx={{ mt: 2, bgcolor: "var(--app-surface-strong)", color: "var(--app-text)", "&:hover": { bgcolor: "var(--app-divider)" } }}>
					Edit details
				</Button>
			)}
		</SectionCard>
	);
}

function PhotosCard({ user, posts }: { user: User; posts: Post[] }) {
	const { urlFor } = useImageUrls();
	const photos = useMemo(
		() => posts.flatMap((post) => post.photoPost.map((file) => ({ file, postId: post.id, time: timeLabel(post.dateCreated, post.createAt).full }))).slice(0, 9),
		[posts]
	);
	return (
		<SectionCard
			title="Photos"
			action={photos.length > 0 && <Button component={RouterLink} to={`/collections/${user.uid}`} size="small">See all photos</Button>}
		>
			{photos.length === 0 ? (
				<Typography color="text.secondary">No photos yet.</Typography>
			) : (
				<Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 0.5, borderRadius: 2, overflow: "hidden" }}>
					{photos.map((photo, index) => (
						<Box
							key={`${photo.postId}-${index}`}
							component={RouterLink}
							to={`/collections/${user.uid}`}
							aria-label={`Photo from a post on ${photo.time}`}
							sx={{ aspectRatio: "1 / 1", bgcolor: "var(--app-surface-strong)", backgroundImage: `url("${urlFor(photo.file) ?? ""}")`, backgroundSize: "cover", backgroundPosition: "center" }}
						/>
					))}
				</Box>
			)}
		</SectionCard>
	);
}

function FriendsCard({ user }: { user: User }) {
	const [friends, setFriends] = useState<User[]>([]);
	const friendIds = useMemo(() => user.friendList?.map((friend) => friend.friendId) ?? [], [user.friendList]);

	useEffect(() => {
		if (friendIds.length === 0) {
			setFriends([]);
			return;
		}
		return api.users.watch({ uids: friendIds }, setFriends);
	}, [friendIds]);

	return (
		<SectionCard
			title="Friends"
			action={friends.length > 0 && <Button component={RouterLink} to={`/friends/${user.uid}`} size="small">See all friends</Button>}
		>
			<Typography color="text.secondary" sx={{ mt: -1.5, mb: 1.5 }}>
				{friendIds.length} {friendIds.length === 1 ? "friend" : "friends"}
			</Typography>
			{friends.length > 0 && (
				<Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1.5 }}>
					{friends.slice(0, 9).map((friend) => {
						const name = `${friend.firstName} ${friend.lastName}`;
						return (
							<Box key={friend.uid} component={RouterLink} to={`/profileBlog/${friend.uid}`} sx={{ minWidth: 0, "&:hover .friend-name": { textDecoration: "underline" } }}>
								<UserAvatar name={name} photo={friend.profilePhoto} size={96} sx={{ width: "100%", height: "auto", aspectRatio: "1 / 1", borderRadius: 2, fontSize: 32 }} />
								<Typography className="friend-name" variant="body2" sx={{ fontWeight: 600, mt: 0.5, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
									{name}
								</Typography>
							</Box>
						);
					})}
				</Box>
			)}
		</SectionCard>
	);
}

interface ProfileSidebarProps {
	user: User;
	/** The profile owner's posts that the viewer may see. */
	posts: Post[];
	isOwner: boolean;
	onEditDetails?: () => void;
}

/** Left column of the profile Posts tab: Intro, then (from md up) Photos and Friends previews. */
export default function ProfileSidebar({ user, posts, isOwner, onEditDetails }: ProfileSidebarProps) {
	return (
		<Stack spacing={2}>
			<IntroCard user={user} isOwner={isOwner} onEdit={onEditDetails} />
			<Box sx={{ display: { xs: "none", md: "block" } }}>
				<Stack spacing={2}>
					<PhotosCard user={user} posts={posts} />
					<FriendsCard user={user} />
				</Stack>
			</Box>
		</Stack>
	);
}
