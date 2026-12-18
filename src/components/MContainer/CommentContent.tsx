import { useState, ChangeEvent, KeyboardEvent, useEffect, MouseEvent } from "react";
import { Box, Typography, IconButton, Menu, MenuItem, Modal, Button, TextField, ListItemIcon, ListItemText, Tooltip } from "@mui/material";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import { NavLink } from "react-router-dom";
import { Post } from "../../interface/PostContent";
import { User } from "../../interface/User";
import { api } from "../../data";
import PopupAlert from "../PopupAlert";
import AskPopup from "../AskPopup";
import { UserAvatar } from "../ui";
import { timeLabel } from "../../helper/time";

interface IData {
	text: string;
	createAt: string;
	/** Set when the comment was edited. */
	updatedAt?: string;
	commentIndex: number;
	postId: string;
	userId: string;
	author: string;
	/** Kept for compatibility; avatars resolve their own image URLs. */
	imageUrls?: string[];
}

/** One comment: avatar, bubble with name and text, time. The author can edit it inline or delete it. */
export default function CommentContent(props: IData) {
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
	const [editing, setEditing] = useState(false);
	const [openAskDelete, setOpenAskDelete] = useState(false);
	const [comment, setComment] = useState({ text: props.text });
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const isAuthor = props.author === userInfo.uid;

	useEffect(() => {
		const fetchData = async () => {
			try {
				const queriedData = await api.users.get(props.author);
				setInFoUser(queriedData ? [queriedData] : []);
			} catch (error) {
				console.error("Error fetching data:", error);
			}
		};
		fetchData();
	}, [props.author]);

	const handleOpenUserMenu = (event: MouseEvent<HTMLElement>) => {
		setAnchorElUser(event.currentTarget);
	};
	const handleCloseUserMenu = () => {
		setAnchorElUser(null);
	};

	const startEditing = () => {
		handleCloseUserMenu();
		setComment({ text: props.text });
		setEditing(true);
	};
	const cancelEditing = () => {
		setComment({ text: props.text });
		setEditing(false);
	};

	const handleDeleteNoti = async (pId: string) => {
		try {
			await api.notifications.removeByContent(pId);
			console.log("Delete noti successfully");
		} catch (error) {
			console.error("Error handling delete notification: ", error);
		}
	};

	const handleDelete = async (id: string, comId: number) => {
		try {
			const doc = await api.posts.get(id);
			if (doc) {
				const postData = { ...doc } as Post;
				const updatedComments = [...postData.comments];
				if (updatedComments[comId].author === props.userId) {
					updatedComments.splice(comId, 1);
					await api.posts.setComments(id, updatedComments);
					handleCloseUserMenu();
					handleDeleteNoti(id);
				} else {
					handleCloseUserMenu();
					PopupAlert("You don't have permission to delete this comment", "warning");
					return;
				}
			} else {
				console.log("No post found with the specified ID");
			}
		} catch (error) {
			console.error("Error deleting comment:", error);
			PopupAlert("Couldn't delete the comment. Please try again.", "error");
		}
	};

	const handleChangeComment = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = event.target;
		setComment((prevComment) => ({
			...prevComment,
			[name]: value,
		}));
	};

	const editComment = () => {
		if (!comment.text.trim()) {
			PopupAlert("A comment can't be empty. Delete it instead.", "warning");
			return;
		}
		const getDocPromise = api.posts.get(props.postId);
		const updateCommentPromise = getDocPromise.then((doc) => {
			if (doc) {
				const comments = doc.comments;
				if (props.commentIndex >= 0 && props.commentIndex < comments.length) {
					if (comments[props.commentIndex].author === props.userId) {
						comments[props.commentIndex].text = comment.text;
						comments[props.commentIndex].updateAt = new Date().toLocaleString();
					} else {
						setComment({ text: comments[props.commentIndex].text });
						PopupAlert("You don't have permission to edit this comment", "warning");
						return;
					}
				} else {
					throw new Error("Invalid comment index.");
				}
				return api.posts.setComments(props.postId, comments);
			} else {
				throw new Error("Post document does not exist.");
			}
		});
		updateCommentPromise
			.then(() => {
				setEditing(false);
			})
			.catch((error) => {
				console.error("Error updating comment: ", error);
				PopupAlert("Couldn't save the comment. Please try again.", "error");
			});
	};

	const handleEditKeyDown = (event: KeyboardEvent) => {
		if (event.key === "Escape") {
			event.stopPropagation();
			cancelEditing();
		} else if (event.key === "Enter" && !event.shiftKey) {
			event.preventDefault();
			editComment();
		}
	};

	const time = timeLabel(undefined, props.createAt);

	return (
		<Box>
			<Modal open={openAskDelete} onClose={() => setOpenAskDelete(false)} aria-label="Delete comment?">
				<Box>
					<AskPopup
						handleCloseAsk={() => setOpenAskDelete(false)}
						handleDelete={() => {
							setOpenAskDelete(false);
							handleDelete(props.postId, props.commentIndex);
						}}
					/>
				</Box>
			</Modal>
			{inFoUser.map((user) => {
				const name = `${user.firstName} ${user.lastName}`;
				return (
					<Box key={user.uid} sx={{ display: "flex", alignItems: "flex-start", gap: 1, mb: 1.5, "&:hover .comment-options": { opacity: 1 } }}>
						<NavLink to={`/profileBlog/${user.uid}`} aria-label={name} style={{ borderRadius: "50%" }}>
							<UserAvatar name={name} photo={user.profilePhoto} size={32} />
						</NavLink>
						<Box sx={{ minWidth: 0, flex: editing ? 1 : "0 1 auto" }}>
							{editing ? (
								<Box>
									<TextField
										name="text"
										size="small"
										fullWidth
										multiline
										maxRows={6}
										autoFocus
										value={comment.text}
										onChange={handleChangeComment}
										onKeyDown={handleEditKeyDown}
										inputProps={{ "aria-label": "Edit comment" }}
										sx={{ "& .MuiOutlinedInput-root": { borderRadius: "18px", bgcolor: "var(--app-surface)" } }}
									/>
									<Typography variant="caption" color="text.secondary" sx={{ display: "flex", gap: 0.5, alignItems: "center", pl: 1.5, pt: 0.25 }}>
										Press Enter to save ·
										<Box component="button" type="button" onClick={cancelEditing} sx={{ border: 0, p: 0, bgcolor: "transparent", color: "primary.main", font: "inherit", cursor: "pointer" }}>
											Cancel
										</Box>
										<Button size="small" variant="contained" onClick={editComment} sx={{ ml: "auto", minWidth: 0, py: 0 }}>
											Save
										</Button>
									</Typography>
								</Box>
							) : (
								<>
									<Box sx={{ bgcolor: "var(--app-surface)", borderRadius: "18px", px: 1.5, py: 1, display: "inline-block", maxWidth: "100%" }}>
										<Box component={NavLink} to={`/profileBlog/${user.uid}`} sx={{ display: "block", fontSize: 13, fontWeight: 600, color: "text.primary", "&:hover": { textDecoration: "underline" } }}>
											{name}
										</Box>
										<Box sx={{ fontSize: 15, color: "text.primary", whiteSpace: "pre-wrap", wordWrap: "break-word" }}>
											{props.text}
										</Box>
									</Box>
									<Typography variant="caption" color="text.secondary" component="div" sx={{ pl: 1.5, pt: 0.25 }}>
										<Tooltip title={time.full}>
											<span>{time.short}</span>
										</Tooltip>
										{props.updatedAt && " · Edited"}
									</Typography>
								</>
							)}
						</Box>
						{isAuthor && !editing && (
							<Box>
								<IconButton
									className="comment-options"
									size="small"
									onClick={handleOpenUserMenu}
									aria-label="Comment options"
									aria-haspopup="menu"
									sx={{
										mt: 0.5,
										opacity: { xs: 1, md: anchorElUser ? 1 : 0 },
										color: "text.secondary",
										"&.Mui-focusVisible": { opacity: 1 },
										"@media (hover: none)": { opacity: 1 },
									}}
								>
									<MoreHorizIcon fontSize="small" />
								</IconButton>
								<Menu
									anchorEl={anchorElUser}
									anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
									transformOrigin={{ vertical: "top", horizontal: "right" }}
									open={Boolean(anchorElUser)}
									onClose={handleCloseUserMenu}
								>
									<MenuItem onClick={startEditing}>
										<ListItemIcon><BorderColorOutlinedIcon fontSize="small" /></ListItemIcon>
										<ListItemText primary="Edit" />
									</MenuItem>
									<MenuItem onClick={() => { handleCloseUserMenu(); setOpenAskDelete(true); }}>
										<ListItemIcon><DeleteOutlineOutlinedIcon fontSize="small" /></ListItemIcon>
										<ListItemText primary="Delete" />
									</MenuItem>
								</Menu>
							</Box>
						)}
					</Box>
				);
			})}
		</Box>
	);
}
