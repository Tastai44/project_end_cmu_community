import { useState, useEffect, ChangeEvent } from "react";
import { Item } from "../App";
import { Post } from "../interface/PostContent";
import Content from "../components/Report/Content";
import { EventPost } from "../interface/Event";
import EventContent from "../components/Report/EventContent";
import { Box, Paper, Stack } from "@mui/material";
import SearchBar from "../helper/SearchBar";
import { themeApp } from "../utils/Theme";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import { EmptyState, PostListSkeleton } from "../components/ui";
import { api } from "../data";
import { containsText } from "../helper/textMatch";

export default function ReportContent() {
	const [postData, setPostData] = useState<Post[]>([]);
	const [eventData, setEventData] = useState<EventPost[]>([]);
	const [searchValue, setValue] = useState("");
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

	const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
		const value = event.target.value;
		setValue(value);
	};

	return (
		<Box sx={{ width: "100%" }}>
			<Stack spacing={2}>
				<Item
					sx={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						[themeApp.breakpoints.down("md")]: {
							textAlign: "center",
							flexDirection: "column",
						},
					}}
				>
					<Box sx={{
						fontSize: "30px", color: "var(--app-primary)", fontWeight: 500,
						[themeApp.breakpoints.down("md")]: {
							fontSize: "25px",
						},
					}}>
						Report Contents
					</Box>
					<Box sx={{
						width: "20%", [themeApp.breakpoints.down("md")]: {
							width: "100%", mr: 1.5
						},
					}}>
						<SearchBar searchValue={searchValue} handleSearch={handleSearch} backgroupColor={'var(--app-surface)'} />
					</Box>

				</Item>

				<Box sx={{ display: "flex", flexDirection: "column" }}>
					{searchValue == ""
						? postData
							.filter(
								(item) =>
									item.reportPost.length !== 0 && item.status !== "Private"
							)
							.map((post) => (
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
							))
						: postData
							.filter(
								(item) =>
									item.reportPost.length !== 0 &&
									item.status !== "Private" &&
									containsText(item.caption, searchValue)
							)
							.map((post) => (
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
				</Box>

				{eventData.length !== 0 && (
					<Box>
						{searchValue == ""
							? eventData
								.filter((item) => item.reportEvent.length !== 0)
								.map((event) => (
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
								)) : eventData
									.filter((item) => item.reportEvent.length !== 0 && containsText(item.title, searchValue))
									.map((event) => (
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
					</Box>
				)}
				{openLoading && <PostListSkeleton count={2} />}
				{(!openLoading && eventData.flatMap((e) => e.reportEvent).length == 0 &&
					postData.flatMap((s) => s.reportPost).length == 0) && (
						<Paper>
							<EmptyState
								icon={<FlagOutlinedIcon />}
								title="No reported content"
								description="Posts and events that people report will appear here for review."
							/>
						</Paper>
					)}

			</Stack>
		</Box>
	);
}
