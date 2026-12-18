import { useState, useEffect } from "react";
import { Post } from "../interface/PostContent";
import Content from "../components/Report/Content";
import { EventPost } from "../interface/Event";
import EventContent from "../components/Report/EventContent";
import { Box, Chip, InputAdornment, Paper, Stack, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import { EmptyState, PageHeader, PostListSkeleton } from "../components/ui";
import { api } from "../data";
import { containsText } from "../helper/textMatch";

export default function ReportContent() {
	const [postData, setPostData] = useState<Post[]>([]);
	const [eventData, setEventData] = useState<EventPost[]>([]);
	const [searchValue, setValue] = useState("");
	const [tab, setTab] = useState<"all" | "posts" | "events">("all");
	const [openLoading, setOpenLoading] = useState(true);
	const [imageUrls, setImageUrls] = useState<string[]>([]);

	useEffect(() => {
		setOpenLoading(true);
		const postUnsubscribe = api.posts.watch({}, (queriedData) => {
				setPostData(queriedData);
			});

		const eventUnsubscribe = api.events.watch({}, (queriedData) => {
				setEventData(queriedData);
				setOpenLoading(false);
			});
		return () => {
			postUnsubscribe();
			eventUnsubscribe();
		};
	}, []);

	useEffect(() => {
		const fetchImages = async () => {
			try {
				const urls = await api.files.listUrls();
				setImageUrls(urls);
			} catch (error) {
				console.error('Error fetching images:', error);
			}
		};
		fetchImages();
	}, []);

	const reportedPosts = postData
		.filter((item) => item.reportPost.length !== 0 && item.status !== "Private" && (searchValue === "" || containsText(item.caption, searchValue)))
		.sort((a, b) => b.reportPost.length - a.reportPost.length);
	const reportedEvents = eventData
		.filter((item) => item.reportEvent.length !== 0 && (searchValue === "" || containsText(item.title, searchValue)))
		.sort((a, b) => b.reportEvent.length - a.reportEvent.length);
	const showPosts = tab !== "events";
	const showEvents = tab !== "posts";
	const nothing = (showPosts ? reportedPosts.length : 0) + (showEvents ? reportedEvents.length : 0) === 0;
	const tabs = [
		{ key: "all", label: "All" },
		{ key: "posts", label: `Posts (${reportedPosts.length})` },
		{ key: "events", label: `Events (${reportedEvents.length})` },
	] as const;

	return (
		<Box sx={{ width: "100%" }}>
			<PageHeader title="Reports" subtitle="Reported posts and events, most-reported first" icon={<FlagOutlinedIcon />} />
			<Paper sx={{ p: 2, mb: 2 }}>
				<TextField
					fullWidth
					size="small"
					placeholder="Search by caption or event title"
					value={searchValue}
					onChange={(e) => setValue(e.target.value)}
					inputProps={{ "aria-label": "Search reports" }}
					InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
				/>
				<Stack direction="row" spacing={1} sx={{ mt: 1.5 }} role="group" aria-label="Show">
					{tabs.map((item) => (
						<Chip
							key={item.key}
							label={item.label}
							color={tab === item.key ? "primary" : "default"}
							variant={tab === item.key ? "filled" : "outlined"}
							onClick={() => setTab(item.key)}
							aria-pressed={tab === item.key}
						/>
					))}
				</Stack>
			</Paper>

			{openLoading ? (
				<PostListSkeleton count={2} />
			) : nothing ? (
				<Paper>
					<EmptyState
						icon={<FlagOutlinedIcon />}
						title={searchValue ? `No reports match "${searchValue}"` : "No reported content"}
						description="Posts and events that people report will appear here for review."
					/>
				</Paper>
			) : (
				<Stack spacing={2}>
					{showPosts && reportedPosts.map((post) => (
						<Content
							key={post.id}
							owner={post.owner}
							postId={post.id}
							caption={post.caption}
							hashTagTopic={post.hashTagTopic}
							status={post.status}
							createAt={post.createAt}
							emoji={post.emoji}
							photoPost={post.photoPost}
							groupName={post.groupName}
							groupId={post.groupId}
							reportNumber={post.reportPost.length}
							reFreshInfo={0}
							reportPost={post.reportPost}
							imageUrls={imageUrls}
						/>
					))}
					{showEvents && reportedEvents.map((event) => (
						<EventContent
							key={event.eventId}
							ownerId={event.owner}
							details={event.details}
							status={event.status}
							eventId={event.eventId}
							title={event.title}
							topic={event.topic}
							createAt={event.createAt ?? ""}
							coverPhoto={event.coverPhoto}
							reportNumber={event.reportEvent.length}
							reportEvent={event.reportEvent ?? []}
							imageUrls={imageUrls}
						/>
					))}
				</Stack>
			)}
		</Box>
	);
}
