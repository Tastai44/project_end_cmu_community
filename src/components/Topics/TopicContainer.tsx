import { useState, useEffect } from "react";
import EachTopic from "./EachTopic";
import {
	Box,
	Typography,
	Divider,
	Modal,
	Paper,
	FormControl,
	InputLabel,
	MenuItem,
	Select,
	SelectChangeEvent,
	Button,
} from "@mui/material";
import { Like, Post } from "../../interface/PostContent";
import Content from "../MContainer/Content";
import { styleBoxPop } from "../../utils/styleBox";
import { User } from "../../interface/User";
import SearchContent from "../TopBar/SearchContent";
import SearchIcon from "@mui/icons-material/Search";
import { api } from "../../data";

export default function TopicContainer() {
	const [dateType, setDateType] = useState("All");
	const [dataPost, setPosts] = useState<Post[]>([]);
	const [postId, setPostId] = useState("");
	const [reFresh, setReFresh] = useState(0);
	const [openPost, setOpenPost] = useState(false);
	const [likes, setLikes] = useState<Like[]>([]);
	const [postOwner, setPostOwner] = useState("");
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [openSearch, setOpenSearch] = useState<boolean>(false);
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const [imageUrls, setImageUrls] = useState<string[]>([]);
	const [refreshImage, setRefreshImage] = useState(0);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const queriedData = await api.users.get(userInfo.uid);
				setInFoUser(queriedData ? [queriedData] : []);
			} catch (error) {
				console.error("Error fetching data:", error);
			}
		};
		fetchData();
	}, [userInfo.uid]);

	useEffect(() => {
		const unsubscribe = api.posts.watch({}, (queriedData) => {
				setPosts(queriedData);
			});
		return () => {
			unsubscribe();
		};
	}, [reFresh]);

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
	}, [refreshImage]);

	const handleOpenSearch = () => {
		setOpenSearch(true);
	};
	const handleCloseSearch = () => {
		setOpenSearch(false);
	};
	const handleRefresh = () => {
		setReFresh((pre) => pre + 1);
	};

	const handletOpenPost = (id: string, likeData: Like[], owner: string) => {
		setOpenPost(true);
		setPostId(id);
		setLikes(likeData);
		setPostOwner(owner);
	};
	const handleClosePost = () => {
		setOpenPost(false);
	};

	const handleDaily = () => {
		const today = new Date().toLocaleDateString("en-US");
		const fetchData = async () => {
			try {
				const queriedData = await api.posts.list({ date: today });
				setPosts(queriedData);
			} catch (error) {
				console.error("Error fetching data:", error);
			}
		};
		fetchData();
	};

	const handleWeekly = () => {
		const today = new Date();
		const firstDayOfWeek = new Date(today);
		const dayOfWeek = today.getDay();

		firstDayOfWeek.setDate(
			today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1)
		);

		const lastDayOfWeek = new Date(firstDayOfWeek);
		lastDayOfWeek.setDate(firstDayOfWeek.getDate() + 6);

		const fetchWeeklyData = async () => {
			try {
				const startDate = firstDayOfWeek.toLocaleDateString("en-US");
				const endDate = lastDayOfWeek.toLocaleDateString("en-US");

				const queriedData = await api.posts.list({ dateFrom: startDate, dateTo: endDate });
				setPosts(queriedData);
			} catch (error) {
				console.error("Error fetching data:", error);
			}
		};

		fetchWeeklyData();
	};

	const handleMonthly = () => {
		const today = new Date();
		const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
		const lastDayOfMonth = new Date(
			today.getFullYear(),
			today.getMonth() + 1,
			0
		);

		const fetchData = async () => {
			try {
				const startOfMonth = firstDayOfMonth.toLocaleDateString("en-US");
				const endOfMonth = lastDayOfMonth.toLocaleDateString("en-US");
				const queriedData = await api.posts.list({ dateFrom: startOfMonth, dateTo: endOfMonth });
				setPosts(queriedData);
			} catch (error) {
				console.error("Error fetching data:", error);
			}
		};
		fetchData();
	};

	const handleDateType = (e: SelectChangeEvent) => {
		setDateType(e.target.value as string);
	};

	return (
		<div>
			<SearchContent
				openSearchBar={openSearch}
				handleCloseSearchBar={handleCloseSearch}
				inFoUser={inFoUser}
			/>
			<Modal
				open={openPost}
				onClose={handleClosePost}
				aria-labelledby="modal-modal-title"
				aria-describedby="modal-modal-description"
			>
				<Box>
					<Paper sx={styleBoxPop}>
						<Content
							postId={postId}
							userId={userInfo.uid}
							likes={likes}
							owner={postOwner}
							handleClosePost={handleClosePost}
							imageUrls={imageUrls}
							handleRefreshImage={() => setRefreshImage(pre => pre + 1)}
						/>
					</Paper>
				</Box>
			</Modal>
			<Box sx={{ width: "100%", bgcolor: "background.paper", color: "var(--app-text)" }}>
				<Box
					sx={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						padding: 1,
					}}
				>
					<Typography variant="h4" sx={{ mr: 1 }}>Topics</Typography>
					<Box
						sx={{
							display: "flex",
							gap: "5px",
							alignItems: "center"
						}}
					>
						<Button
							variant="outlined"
							startIcon={<SearchIcon />}
							sx={{
								border: "1px solid var(--app-divider)",
								width: "200px",
								color: "var(--app-text)",
								"&:hover": {
									backgroundColor: "var(--app-surface)"
								}
							}}
							onClick={handleOpenSearch}
						>
							Search...
						</Button>
						<FormControl fullWidth>
							<InputLabel id="demo-simple-select-label">D/W/M</InputLabel>
							<Select
								size="small"
								labelId="demo-simple-select-label"
								id="demo-simple-select"
								value={dateType}
								label="D/W/M"
								onChange={handleDateType}
							>
								<MenuItem onClick={handleRefresh} value={"All"}>
									All
								</MenuItem>
								<MenuItem onClick={handleDaily} value={"Daily"}>
									Daily
								</MenuItem>
								<MenuItem onClick={handleWeekly} value={"Weekly"}>
									Weekly
								</MenuItem>
								<MenuItem onClick={handleMonthly} value={"Monthly"}>
									Monthly
								</MenuItem>
							</Select>
						</FormControl>
					</Box>
				</Box>
				<Divider style={{ background: "var(--app-divider)", marginBottom: 10 }} />
				{dataPost
					.filter(
						(item) =>
							item.owner == userInfo.uid ||
							item.status == "Public" ||
							(item.status == "Friend" &&
								inFoUser.some(
									(user) =>
										user.uid === item.owner ||
										user.friendList?.some(
											(friend) => friend.friendId == item.owner
										)
								))
					)
					.map((posts) => (
						<Box
							key={posts.id}
							onClick={() =>
								handletOpenPost(posts.id, posts.likes, posts.owner)
							}
						>
							<EachTopic hashTag={posts.hashTagTopic} />
						</Box>
					))}
			</Box>
		</div>
	);
}
