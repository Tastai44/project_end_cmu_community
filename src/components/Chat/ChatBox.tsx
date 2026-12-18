import { useState, useRef, ChangeEvent, useEffect } from "react";
import {
	Box,
	Divider,
	IconButton,
	ImageList,
	ImageListItem,
	Modal,
	Paper,
	TextField,
} from "@mui/material";
import { styleBoxChat } from "../../utils/styleBox";
import CloseIcon from "@mui/icons-material/Close";
import CancelIcon from "@mui/icons-material/Cancel";
import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import emojiData from "emoji-datasource-facebook";
import { User } from "../../interface/User";
import { Conversation, Message } from "../../interface/Chat";
import Emoji from "../MContainer/Emoji";
import Header from "./Header";
import MessageBody from "./MessageBody";
import { createMessageNoti } from "../MessageNotification";
import ArrowCircleDownIcon from '@mui/icons-material/ArrowCircleDown';
import ArrowCircleUpIcon from '@mui/icons-material/ArrowCircleUp';
import heic2any from "heic2any";
import { removeSpacesBetweenWords } from "../Profile/ProfileInfo";
import Loading from "../Loading";
import { resizeImage } from "../Functions/ResizeImage";
import PopupAlert from "../PopupAlert";
import { validExtensions } from "../../helper/ImageLastName";
import { api } from "../../data";

interface IFunction {
	handleClose: () => void;
}

interface IData {
	uId: string;
}

export default function ChatBox(props: IFunction & IData) {
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [message, setMessage] = useState("");
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const [previewImages, setPreviewImages] = useState<string[]>([]);
	const [openEmoji, setOpenEmoji] = useState(false);
	const [emoji, setEmoji] = useState("");
	const [messages, setMessages] = useState<Message[]>([]);
	const chatContainerRef = useRef<HTMLDivElement>(null);
	const [isDown, setIsDown] = useState(false);
	const [openLoading, setLopenLoading] = useState(false);
	const [imagePath, setImagePath] = useState<string[]>([]);
	const [imageUrls, setImageUrls] = useState<string[]>([]);
	const [reFreshImage, setReFreshImage] = useState(0);

	useEffect(() => {
		const unsubscribe = api.users.watchOne(props.uId, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
	}, [props.uId]);

	useEffect(() => {
		const unsubscribe = api.messages.watch({ participant: userInfo.uid }, (queriedData) => {
			const messagesData = queriedData;
			setMessages(messagesData);
		});

		return () => unsubscribe();

	}, [userInfo.uid]);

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
	}, [reFreshImage]);

	const scrollDown = () => {
		if (chatContainerRef.current) {
			chatContainerRef.current.scrollTop =
				chatContainerRef.current.scrollHeight;
			setIsDown(true);
		}
	};

	const scrollUp = () => {
		if (chatContainerRef.current) {
			chatContainerRef.current.scrollTop = 0;
			setIsDown(false);
		}
	};

	const handletOpenEmoji = () => setOpenEmoji(true);
	const handleCloseEmoji = () => setOpenEmoji(false);

	const handleClearImage = () => {
		setPreviewImages([]);
		setImagePath([]);
	};
	const handleClearEmoji = () => {
		setEmoji("");
	};

	const handleChangeEmoji = (e: string) => {
		setEmoji(e);
	};
	const convertEmojiCodeToName = (emojiCode: string): string | undefined => {
		const emoji = emojiData.find((data) => data.unified === emojiCode);
		return emoji ? emoji.name : undefined;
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
		api.files.upload(`chat_${userInfo.uid}${fileName}`, resizedImage).then(() => {
			setImagePath((pre) => [...pre, `chat_${userInfo.uid}${fileName}`]);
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
			setMessage('');
			const fileArray = Array.from(event.target.files);
			fileArray.forEach((file) => {
				handleConvertFile(file);
			});
		}
	};

	const handleMessage = (
		event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { value } = event.target;
		setMessage(value);
	};

	const clearState = () => {
		setMessage('');
		setEmoji('');
		setPreviewImages([]);
		setImagePath([]);
	};

	const handleSendMessage = async () => {
		// Text for the message notification; emoji/photo messages have no text of their own.
		const messagePreview = message || (emoji ? String.fromCodePoint(parseInt(emoji, 16)) : imagePath.length !== 0 ? "📷 Photo" : "");
		const content: Conversation = {
			message: (imagePath.length == 0) ? message : "",
			photoMessage: imagePath,
			emoji: emoji,
			senderId: userInfo.uid,
			receiverId: props.uId,
		};

		try {
			const conversationId = await api.messages.send(userInfo.uid, props.uId, content);
			createMessageNoti(conversationId, userInfo.uid, props.uId, messagePreview);
			clearState();
			setReFreshImage(pre => pre + 1);
		} catch (error) {
			console.error("Error sending message:", error);
			PopupAlert("Couldn't send your message. Please try again.", "error");
		}
	};

	return (
		<>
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
			<Loading
				openLoading={openLoading}
			/>
			<Paper sx={styleBoxChat}>
				<Box
					sx={{
						display: "flex",
						flexDirection: "column",
						height: "100%",
						color: "text.primary",
					}}
				>
					<Box
						sx={{
							flexShrink: 0,
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							pl: 0.5,
							pr: 0.5,
							boxShadow: "var(--app-shadow)",
							borderBottom: "1px solid var(--app-divider)",
						}}
					>
						<Header
							inFoUser={inFoUser}
							imageUrls={imageUrls}
						/>
						<Box sx={{ display: "flex", alignItems: "center" }}>
							<IconButton size="small" onClick={isDown ? scrollUp : scrollDown} sx={{ color: "primary.main" }} aria-label={isDown ? "Scroll to top" : "Scroll to latest"}>
								{isDown ? <ArrowCircleUpIcon /> : <ArrowCircleDownIcon />}
							</IconButton>
							<IconButton size="small" onClick={props.handleClose} aria-label="Close chat">
								<CloseIcon sx={{ color: "primary.main", fontSize: "22px" }} />
							</IconButton>
						</Box>
					</Box>
					<Box
						sx={{
							backgroundColor: "var(--app-paper)",
							flex: 1,
							minHeight: 0,
							py: 1,
							display: "flex",
							flexDirection: "column",
							overflowY: "auto",
						}}
						ref={chatContainerRef}
					>
						<MessageBody
							messages={messages}
							uId={props.uId}
							userProfile={
								imageUrls.find((item) => item.includes(inFoUser.find((item) => item.profilePhoto)?.profilePhoto ?? ""))
							}
							imageUrls={imageUrls}
						/>
					</Box>
					<Divider />
					<Box
						sx={{
							flexShrink: 0,
							px: 0.5,
							py: 0.75,
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							alignContent: "center",
						}}
					>
						<Box sx={{ width: "auto", display: "flex" }}>
							<IconButton aria-label="Add photo" size="large" onClick={handleUploadClick} disabled={emoji !== '' || message !== ''}>
								<input
									type="file"
									ref={fileInputRef}
									onChange={handleFileChange}
									multiple
									hidden
									accept="*"
								/>
								<CameraAltOutlinedIcon
									sx={{ color: "primary.main", fontSize: "20px" }}
								/>
							</IconButton>
							<IconButton aria-label="Add feeling" size="large" onClick={handletOpenEmoji} sx={{ mr: 1 }} disabled={message !== '' || previewImages.length !== 0}>
								<EmojiEmotionsIcon
									sx={{ color: "primary.main", fontSize: "20px" }}
								/>
							</IconButton>
						</Box>
						<TextField
							size="small"
							name="message"
							variant="outlined"
							multiline
							maxRows={1}
							sx={{
								borderRadius: "18px",
								minHeight: "36px",
								backgroundColor: "var(--app-surface)",
								overflow: "hidden",
								width: "100%",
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
							disabled={emoji !== '' || previewImages.length !== 0}
							value={message}
							onChange={handleMessage}
						/>
						<IconButton aria-label="Send message"
							onClick={handleSendMessage}
							type="submit"
						>
							<SendOutlinedIcon
								sx={{ color: "primary.main", fontSize: "20px" }}
							/>
						</IconButton>
					</Box>

					{emoji !== "" && (
						<Box sx={{ backgroundColor: "var(--app-surface-strong)", pl: 1, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
							<Box>
								Emoji: {String.fromCodePoint(parseInt(emoji, 16))}{" "}
								{convertEmojiCodeToName(emoji)}
							</Box>
							<IconButton aria-label="Remove feeling" onClick={handleClearEmoji}>
								<CancelIcon sx={{ color: "text.secondary" }} />
							</IconButton>
						</Box>
					)}

					{previewImages.length !== 0 && (
						<Box>
							<Box sx={{ display: "flex", justifyContent: "flex-end" }}>
								<IconButton aria-label="Remove photo" onClick={handleClearImage}>
									<CancelIcon />
								</IconButton>
							</Box>
							<ImageList
								sx={{
									width: "100%",
									height: "auto",
									maxHeight: "500px",
								}}
								cols={3}
								rowHeight={100}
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
			</Paper>
		</ >
	);
}
