import { useState, useEffect, useMemo } from "react";
import { Box, ButtonBase, Chip, InputAdornment, Paper, Stack, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import TagIcon from "@mui/icons-material/Tag";
import { Link as RouterLink } from "react-router-dom";
import { Post } from "../interface/PostContent";
import { CardGridSkeleton, EmptyState, PageHeader } from "../components/ui";
import { api } from "../data";
import { hashtagPath } from "../helper/textMatch";
import { canSeePost } from "../helper/visibility";
import { parseDate, timeLabel } from "../helper/time";
import { DATE_RANGES, DateRange, inRange, rangeBounds } from "../helper/dateRange";
import { useCurrentUser } from "../hooks/useCurrentUser";

interface Community {
	tag: string;
	/** The tag exactly as stored on posts; the hashtag page matches on it. */
	stored: string;
	posts: number;
	latest: Date | null;
	latestRaw: string;
}

/** "Communities": every hashtag used in posts the viewer can see, with how active it is. */
export default function Topics() {
	const { user } = useCurrentUser();
	const [posts, setPosts] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);
	const [range, setRange] = useState<DateRange>("all");
	const [query, setQuery] = useState("");

	useEffect(() => {
		const unsubscribe = api.posts.watch({}, (data) => {
			setPosts(data);
			setLoading(false);
		});
		return () => unsubscribe();
	}, []);

	const communities = useMemo(() => {
		const bounds = rangeBounds(range);
		const byTag = new Map<string, Community>();
		for (const post of posts) {
			const tag = post.hashTagTopic?.replace(/^#/, "").trim();
			if (!tag || !canSeePost(post, user)) continue;
			const raw = post.dateCreated ?? post.createAt ?? "";
			const date = parseDate(raw);
			if (!inRange(date, bounds)) continue;
			const key = tag.toLowerCase();
			const entry = byTag.get(key) ?? { tag, stored: post.hashTagTopic, posts: 0, latest: null, latestRaw: "" };
			entry.posts += 1;
			if (date && (!entry.latest || date > entry.latest)) {
				entry.latest = date;
				entry.latestRaw = raw;
			}
			byTag.set(key, entry);
		}
		return Array.from(byTag.values()).sort(
			(a, b) => b.posts - a.posts || (b.latest?.getTime() ?? 0) - (a.latest?.getTime() ?? 0) || a.tag.localeCompare(b.tag)
		);
	}, [posts, user, range]);

	const needle = query.trim().replace(/^#/, "").toLowerCase();
	const shown = needle ? communities.filter((c) => c.tag.toLowerCase().includes(needle)) : communities;

	return (
		<Box sx={{ width: "100%" }}>
			<PageHeader title="Communities" subtitle="Topics people at CMU are posting about" icon={<TagIcon />} />
			<Paper sx={{ p: 2, mb: 2 }}>
				<TextField
					fullWidth
					size="small"
					placeholder="Search communities"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					inputProps={{ "aria-label": "Search communities" }}
					InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
				/>
				<Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: "wrap", rowGap: 1 }} role="group" aria-label="Active">
					{DATE_RANGES.map((item) => (
						<Chip
							key={item.key}
							label={item.label}
							color={range === item.key ? "primary" : "default"}
							variant={range === item.key ? "filled" : "outlined"}
							onClick={() => setRange(item.key)}
							aria-pressed={range === item.key}
						/>
					))}
				</Stack>
			</Paper>

			{loading ? (
				<CardGridSkeleton count={6} minWidth={220} />
			) : shown.length === 0 ? (
				<Paper>
					<EmptyState
						icon={<TagIcon />}
						title={needle ? `No communities match "${query.trim()}"` : range === "all" ? "No communities yet" : "Nothing posted in this period"}
						description="Communities are built from hashtags. Add one when you create a post or event and it will show up here."
					/>
				</Paper>
			) : (
				<Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))" }}>
					{shown.map((c) => (
						<Paper key={c.tag.toLowerCase()} sx={{ overflow: "hidden" }}>
							<ButtonBase
								component={RouterLink}
								to={hashtagPath(c.stored)}
								sx={{ width: "100%", p: 2, display: "flex", alignItems: "center", gap: 1.5, justifyContent: "flex-start", textAlign: "left", "&:hover": { bgcolor: "var(--app-surface)" } }}
							>
								<Box sx={{ width: 44, height: 44, flexShrink: 0, borderRadius: "12px", display: "grid", placeItems: "center", bgcolor: "var(--app-primary-soft)", color: "primary.main" }}>
									<TagIcon />
								</Box>
								<Box sx={{ minWidth: 0 }}>
									<Typography sx={{ fontWeight: 700, overflowWrap: "anywhere" }}>#{c.tag}</Typography>
									<Typography variant="body2" color="text.secondary">
										{c.posts} {c.posts === 1 ? "post" : "posts"}
										{c.latestRaw ? ` · active ${timeLabel(c.latestRaw).short}` : ""}
									</Typography>
								</Box>
							</ButtonBase>
						</Paper>
					))}
				</Box>
			)}
		</Box>
	);
}
