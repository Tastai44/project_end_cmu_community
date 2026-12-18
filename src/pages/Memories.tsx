import { useEffect, useMemo, useState } from "react";
import { Box, Paper, Stack, Typography } from "@mui/material";
import HistoryIcon from "@mui/icons-material/History";
import { api } from "../data";
import { Post } from "../interface/PostContent";
import { EmptyState, PageHeader, PostListSkeleton } from "../components/ui";
import MContainer from "../components/MContainer/MContainer";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { parseDate } from "../helper/time";

/** When a post was made: its ISO time if it has one, otherwise the display date. */
const postDate = (post: Post) => parseDate(post.dateCreated || "") ?? parseDate(post.createAt || "");

/**
 * Memories: your own posts made on today's date in earlier years, grouped by year.
 * Computed from posts you already have; nothing extra is stored.
 */
export default function Memories() {
	const { user, uid } = useCurrentUser();
	const [posts, setPosts] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!uid) return;
		return api.posts.watch({ owner: uid }, (list) => {
			setPosts(list);
			setLoading(false);
		});
	}, [uid]);

	const today = new Date();
	const todayKey = `${today.getMonth()}-${today.getDate()}`;
	const thisYear = today.getFullYear();
	const byYear = useMemo(() => {
		const groups = new Map<number, Post[]>();
		posts.forEach((post) => {
			const date = postDate(post);
			if (!date || post.owner !== uid) return;
			if (`${date.getMonth()}-${date.getDate()}` !== todayKey || date.getFullYear() >= thisYear) return;
			groups.set(date.getFullYear(), [...(groups.get(date.getFullYear()) ?? []), post]);
		});
		return Array.from(groups.entries()).sort((a, b) => b[0] - a[0]);
	}, [posts, uid, todayKey, thisYear]);

	const dateText = today.toLocaleDateString(undefined, { month: "long", day: "numeric" });

	return (
		<Box>
			<PageHeader icon={<HistoryIcon />} title="Memories" subtitle={`On this day, ${dateText}`} />
			{loading || !uid ? (
				<PostListSkeleton />
			) : byYear.length === 0 ? (
				<Paper>
					<EmptyState
						icon={<HistoryIcon />}
						title="No memories today"
						description={`Posts you made on ${dateText} in earlier years will show up here. Check back another day.`}
					/>
				</Paper>
			) : (
				<Stack spacing={3}>
					{byYear.map(([year, yearPosts]) => {
						const ago = thisYear - year;
						return (
							<Box component="section" key={year} aria-labelledby={`memories-${year}`}>
								<Typography id={`memories-${year}`} variant="h2" sx={{ fontSize: 18, mb: 1.5, px: 0.5 }}>
									{ago === 1 ? "1 year ago" : `${ago} years ago`} · {year}
								</Typography>
								<Stack spacing={2}>
									{yearPosts.map((post) => (
										<MContainer
											key={post.id}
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
											userInfo={user ? [user] : []}
											location={post.location}
										/>
									))}
								</Stack>
							</Box>
						);
					})}
				</Stack>
			)}
		</Box>
	);
}
