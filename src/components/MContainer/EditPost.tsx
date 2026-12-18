import { useState, useRef, ChangeEvent, useEffect } from "react";
import {
	Button,
	Box,
	Avatar,
	IconButton,
	InputLabel,
	ListItem,
	ListItemAvatar,
	ListItemText,
	Modal,
	TextField,
	MenuItem,
	ImageList,
	ImageListItem,
	Typography,
	FormControl
} from "@mui/material";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import InsertPhotoIcon from "@mui/icons-material/InsertPhoto";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import CancelIcon from "@mui/icons-material/Cancel";
import LockIcon from "@mui/icons-material/Lock";
import GroupIcon from "@mui/icons-material/Group";
import PublicIcon from "@mui/icons-material/Public";
import Emoji from "./Emoji";
import emojiData from "emoji-datasource-facebook";

import { Post } from "../../interface/PostContent";
import PopupAlert from "../PopupAlert";
import LocationCard from "./LocationCard";
import { User } from "../../interface/User";
import { styleCreatePost } from "../../utils/styleBox";
import heic2any from "heic2any";
import { removeSpacesBetweenWords } from "../Profile/ProfileInfo";
import Loading from "../Loading";
import { resizeImage } from "../Functions/ResizeImage";
import { validExtensions } from "../../helper/ImageLastName";
import { api } from "../../data";
import { FormHeader } from "../ui";
import { composerAccents } from "../../utils/accents";

interface IHandle {
	handleCloseEditPost: () => void;
	handleRefreshImage: () => void;
	imageUrls: string[];
}
interface Idata {
	postId: string;
	caption: string;
	hashTagTopic: string;
	oldStatus: string;
	oldPhoto: string[];
	location?: string;
	oldEmoji: string;
}

export default function EditPost(props: IHandle & Idata) {
	const [status, setStatus] = useState(`${props.oldStatus}`);
	const [location, setLocation] = useState(props.location);
	const [openLocation, setOpenLocation] = useState(false);
	const [openEmoji, setOpenEmoji] = useState(false);
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const [previewImages, setPreviewImages] = useState<string[]>(props.imageUrls.filter(item =>
		props.oldPhoto.length > 0 && props.oldPhoto.some(oldItem => item.includes(oldItem))
	));
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const [emoji, setEmoji] = useState(props.oldEmoji ? props.oldEmoji : "");
	const [openLoading, setLopenLoading] = useState(false);
	const [imagePath, setImagePath] = useState<string[]>([]);
	const initialState = {
		id: "",
		caption: props.caption,
		hashTagTopic: props.hashTagTopic,
		status: "",
		photoPost: [],
		comments: [],
		updateAt: "",
		likes: [],
		emoji: "",
		owner: "",
		shareUsers: [],
		reportPost: [],
	};
	const [post, setPost] = useState<Post>(initialState);

	useEffect(() => {
		const unsubscribe = api.users.watchOne(userInfo.uid, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
	}, [userInfo.uid]);

	const handleChange = (event: SelectChangeEvent) => {
		setStatus(event.target.value as string);
	};

	const handletOpenLocation = () => setOpenLocation(true);
	const handletSaveLocation = () => setOpenLocation(false);
	const handleCloseLocation = () => {
		setOpenLocation(false);
		setLocation("");
	};

	const handleChangeLocation = (
		_event: ChangeEvent<unknown>,
		newValue: string | null
	) => {
		if (newValue) {
			setLocation(newValue);
		}
	};

	const handletOpenEmoji = () => setOpenEmoji(true);
	const handleCloseEmoji = () => setOpenEmoji(false);

	const handleClearImage = () => {
		setPreviewImages([]);
	};
	const handleUploadClick = () => {
		if (fileInputRef.current) {
			fileInputRef.current.click();
		}
	};
	const handleUpload = async (file: File) => {
		if (file == null) return;
		const resizedImage = await resizeImage(file, 800, 600);
		const fileName = removeSpacesBetweenWords(file.name);
		api.files.upload(`post_${userInfo.uid}${fileName}`, resizedImage).then(() => {
			setImagePath((pre) => [...pre, `post_${userInfo.uid}${fileName}`]);
		});
	};

	const handleConvertFile = async (file: File) => {
		setLopenLoading(true);
		const fileName = file.name;
		const fileNameExt = fileName.substr(fileName.lastIndexOf('.') + 1);
		const reader = new FileReader();
		const isExtensionValid = validExtensions.includes(fileNameExt.toLowerCase());

		if (fileNameExt === 'heic' || fileNameExt === 'HEIC') {
			try {
				const resultBlob = await heic2any({ blob: file, toType: 'Image/jpg' }) as BlobPart;
				const convertedFile = new File([resultBlob], `${file.name.split('.')[0]}.jpg`, {
					type: 'Image/jpeg',
					lastModified: new Date().getTime(),
				});

				handleUpload(convertedFile);

				reader.onloadend = () => {
					setPreviewImages((prevImages) => [...prevImages, reader.result as string]);
				};

				reader.readAsDataURL(convertedFile);
			} catch (error) {
				console.error(error);
				PopupAlert("Couldn't read that photo. Try a JPG or PNG.", "error");
			}
		} else if (isExtensionValid) {
			reader.onloadend = () => {
				setPreviewImages((prevImages) => [...prevImages, reader.result as string]);
			};

			reader.readAsDataURL(file);
			handleUpload(file);
		} else {
			PopupAlert("Sorry, this website can only upload picture", "warning");
		}
		setLopenLoading(false);
	};

	const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
		if (event.target.files) {
			const fileArray = Array.from(event.target.files);
			fileArray.forEach((file) => {
				handleConvertFile(file);
			});
		}
	};

	const handleChangeEmoji = (e: string) => {
		setEmoji(e);
	};

	const clearState = () => {
		setPost({ ...initialState });
		setStatus("");
		setEmoji("");
		handleClearImage();
	};

	const handleChangePost = (
		event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = event.target;
		setPost((prevPost) => ({
			...prevPost,
			[name]: value,
		}));
	};

	const updatePost = async () => {
		const updatedPost = {
			caption: post.caption,
			hashTagTopic: post.hashTagTopic,
			status: status,
			photoPost: imagePath.length == 0 ? props.oldPhoto : imagePath,
			updateAt: new Date().toLocaleString(),
			emoji: emoji,
			owner: userInfo.uid,
		};

		try {
			api.posts.get(props.postId)
				.then(async (docSnap) => {
					if (docSnap && docSnap.owner === userInfo.uid) {
						await api.posts.update(props.postId, updatedPost);
						clearState();
						props.handleCloseEditPost();
						PopupAlert("Post has edited successfully", "success");
						props.handleRefreshImage();
					} else {
						PopupAlert("You don't have permission to delete this post", "warning");
					}
				})
				.catch((error) => {
					console.error("Error fetching post: ", error);
					PopupAlert("Couldn't save your changes. Please try again.", "error");
				});
		} catch (error) {
			console.error("Error updating post: ", error);
			PopupAlert("Couldn't save your changes. Please try again.", "error");
		}
	};

	const convertEmojiCodeToName = (emojiCode: string): string | undefined => {
		const emoji = emojiData.find((data) => data.unified === emojiCode);
		return emoji ? emoji.name : undefined;
	};

	return (
		<div>
			<Modal
				open={openEmoji}
				onClose={handleCloseEmoji}
				aria-labelledby="modal-modal-title"
				aria-describedby="modal-modal-description"
			>
				<Box>
					<Emoji
						handleClose={handleCloseEmoji}
						handleChangeEmoji={handleChangeEmoji}
					/>
				</Box>
			</Modal>
			<LocationCard
				openLocation={openLocation}
				location={location ?? ""}
				handleCloseLocation={handleCloseLocation}
				handletSaveLocation={handletSaveLocation}
				handleChangeLocation={handleChangeLocation}
			/>
			<Loading
				openLoading={openLoading}
			/>
			<Box sx={styleCreatePost} role="dialog" aria-labelledby="edit-post-title">
				<FormHeader id="edit-post-title" title="Edit post" onClose={props.handleCloseEditPost} />
				<Box>
					{inFoUser.map((user) => (
						<ListItem key={user.uid}>
							<ListItemAvatar>
								<Avatar
									src={props.imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))}
									sx={{ width: "40px", height: "40px", marginRight: "10px" }}
								/>
							</ListItemAvatar>
							<ListItemText
								primary={
									<Box sx={{ fontSize: "16px" }}>
										<Box sx={{ mb: 1 }}>
											<b>{`${user.firstName} ${user.lastName}`} </b>
											{emoji !== "" && (
												<>
													{String.fromCodePoint(parseInt(emoji, 16))}{" "}
													{convertEmojiCodeToName(emoji)}
												</>
											)}
										</Box>
										<FormControl size="small" sx={{ width: "130px" }}>
											<InputLabel id="demo-simple-select">Status</InputLabel>
											<Select
												label="Status"
												labelId="demo-simple-select-label"
												id="demo-simple-select"
												value={status}
												onChange={handleChange}
											>
												<MenuItem value={"Private"}>
													<Box
														sx={{
															display: "flex",
															alignContent: "end",
															gap: 0.5,
														}}
													>
														<LockIcon /> Private
													</Box>
												</MenuItem>
												<MenuItem value={"Friend"}>
													<Box
														sx={{
															display: "flex",
															alignContent: "end",
															gap: 0.5,
														}}
													>
														<GroupIcon /> Friend
													</Box>
												</MenuItem>
												<MenuItem value={"Public"}>
													<Box
														sx={{
															display: "flex",
															alignContent: "end",
															gap: 0.5,
														}}
													>
														<PublicIcon /> Public
													</Box>
												</MenuItem>
											</Select>
										</FormControl>
									</Box>
								}
							/>
						</ListItem>
					))}

					<Typography sx={{ color: "var(--app-text-secondary)", ml: 2, mb: 1 }}>{location ? `Location: ${location}` : ""}</Typography>
					<TextField
						name="caption"
						label="What's on your mind?"
						required
						size="small"
						variant="outlined"
						multiline
						maxRows={4}
						sx={{
							width: "99%",
							"& .MuiOutlinedInput-root": {
								"& fieldset": {
									borderColor: "transparent",
								},
								"&:hover fieldset": {
									borderColor: "transparent",
								},
								"&.Mui-focused fieldset": {
									borderColor: "transparent",
								},
							},
						}}
						value={post.caption}
						onChange={handleChangePost}
					/>
					<TextField
						name="hashTagTopic"
						label="Hashtag (without #)"
						required
						variant="outlined"
						maxRows={4}
						sx={{
							width: "99%",
							"& .MuiOutlinedInput-root": {
								"& fieldset": {
									borderColor: "transparent",
								},
								"&:hover fieldset": {
									borderColor: "transparent",
								},
								"&.Mui-focused fieldset": {
									borderColor: "transparent",
								},
							},
						}}
						value={post.hashTagTopic}
						onChange={handleChangePost}
					/>

					<Box sx={{ display: "flex", justifyContent: "space-between" }}>
						<Box sx={{ display: "flex", gap: 1 }}>
							<Box onClick={handleUploadClick}>
								<IconButton size="large" aria-label="Add photos">
									<input
										type="file"
										ref={fileInputRef}
										onChange={handleFileChange}
										multiple
										hidden
										accept="*"
									/>
									<InsertPhotoIcon sx={{ color: composerAccents.photo }} />
								</IconButton>
							</Box>
							<IconButton size="large" aria-label="Add location" onClick={handletOpenLocation}>
								<LocationOnIcon sx={{ color: composerAccents.location }} />
							</IconButton>
							<IconButton size="large" aria-label="Add feeling" onClick={handletOpenEmoji}>
								<EmojiEmotionsIcon sx={{ color: composerAccents.feeling }} />
							</IconButton>
						</Box>
						<Box>
							<Button
								variant="contained"
								onClick={updatePost}
								sx={{
									backgroundColor: "primary.main",
									color: "primary.contrastText",
									"&:hover": { backgroundColor: "primary.dark" },
								}}
								type="submit"
							>
								Save
							</Button>
						</Box>
					</Box>
					{previewImages.length !== 0 && (
						<Box>
							<Box sx={{ display: "flex", justifyContent: "flex-end" }}>
								<IconButton aria-label="Remove photos" onClick={handleClearImage}>
									<CancelIcon />
								</IconButton>
							</Box>
							<ImageList
								sx={{ width: "100%", height: "auto", maxHeight: "500px" }}
								cols={3}
								rowHeight={164}
							>
								{previewImages.map((image, index) => (
									<ImageListItem key={index}>
										<img src={image} alt={`Selected photo ${index + 1}`} loading="lazy" />
									</ImageListItem>
								))}
							</ImageList>
						</Box>
					)}
				</Box>
			</Box>
		</div>
	);
}
