import { useState, useEffect, useMemo } from "react";
import { Box, ButtonBase, InputAdornment, Modal, Paper, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import { useParams } from "react-router-dom";
import { Post } from "../../interface/PostContent";
import Content from "../../components/MContainer/Content";
import { styleBoxPop } from "../../utils/styleBox";
import { api } from "../../data";
import { CardGridSkeleton, EmptyState, SectionCard } from "../../components/ui";
import { useImageUrls } from "../../hooks/useImageUrls";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useUser } from "../../hooks/useUser";
import { canSeePost } from "../../helper/visibility";
import { timeLabel } from "../../helper/time";

/** Every photo from this user's posts that the viewer may see; a tile opens its post. */
export default function Collections() {
	const { userId } = useParams();
	const { user } = useUser(userId);
	const { user: viewer, uid: viewerId } = useCurrentUser();
	const { urls: imageUrls, urlFor } = useImageUrls();
	const [postData, setPostData] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);
	const [openPost, setOpenPost] = useState<Post | null>(null);
	const [searchValue, setValue] = useState("");
	const isOwner = viewerId !== undefined && viewerId === userId;

	useEffect(() => {
		setLoading(true);
		return api.posts.watch({ owner: userId }, (queriedData) => {
			setPostData(queriedData);
			setLoading(false);
		});
	}, [userId]);

	const query = searchValue.trim().toLowerCase().replace(/^#/, "");
	const photos = useMemo(
		() =>
			postData
				.filter((post) => post.owner === userId && post.photoPost.length > 0 && canSeePost(post, viewer))
				.filter((post) => !query || `${post.hashTagTopic} ${post.caption}`.toLowerCase().includes(query))
				.flatMap((post) => post.photoPost.map((file, index) => ({ post, file, index }))),
		[postData, userId, viewer, query]
	);
	const hasAnyPhotos = postData.some((post) => post.owner === userId && post.photoPost.length > 0 && canSeePost(post, viewer));

	return (
		<>
			<Modal open={openPost !== null} onClose={() => setOpenPost(null)} aria-label="Post">
				<Box>
					<Paper sx={styleBoxPop}>
						{openPost && (
							<Content
								postId={openPost.id}
								likes={openPost.likes}
								userId={viewerId ?? ""}
								handleClosePost={() => setOpenPost(null)}
								owner={openPost.owner}
								imageUrls={imageUrls}
								handleRefreshImage={() => undefined}
							/>
						)}
					</Paper>
				</Box>
			</Modal>

			<SectionCard
				title="Collections"
				action={
					hasAnyPhotos && (
						<TextField
							size="small"
							placeholder="Search by hashtag or caption"
							value={searchValue}
							onChange={(event) => setValue(event.target.value)}
							inputProps={{ "aria-label": "Search photos by hashtag or caption" }}
							InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
							sx={{ width: { xs: 170, sm: 280 } }}
						/>
					)
				}
			>
				{loading ? (
					<CardGridSkeleton count={8} minWidth={140} />
				) : !hasAnyPhotos ? (
					<EmptyState
						icon={<PhotoLibraryOutlinedIcon />}
						title="No photos yet"
						description={isOwner ? "Photos you add to your posts will be collected here." : `Photos ${user?.firstName ?? "this user"} posts will show up here.`}
					/>
				) : photos.length === 0 ? (
					<EmptyState compact icon={<SearchIcon />} title={`No photos match "${searchValue.trim()}"`} description="Try another hashtag or word." />
				) : (
					<Box sx={{ display: "grid", gap: 0.5, gridTemplateColumns: { xs: "repeat(3, 1fr)", sm: "repeat(4, 1fr)", md: "repeat(5, 1fr)" } }}>
						{photos.map(({ post, file, index }) => (
							<ButtonBase
								key={`${post.id}-${index}`}
								onClick={() => setOpenPost(post)}
								aria-label={`Open photo ${index + 1} from post${post.caption ? `: ${post.caption.slice(0, 60)}` : ""}, ${timeLabel(post.dateCreated, post.createAt).full}`}
								sx={{
									aspectRatio: "1 / 1",
									borderRadius: 1,
									overflow: "hidden",
									bgcolor: "var(--app-surface-strong)",
									backgroundImage: `url("${urlFor(file) ?? ""}")`,
									backgroundSize: "cover",
									backgroundPosition: "center",
									"&:hover": { filter: "brightness(0.9)" },
								}}
							/>
						))}
					</Box>
				)}
			</SectionCard>
		</>
	);
}
