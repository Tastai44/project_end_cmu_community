import { useState, ChangeEvent, useEffect } from "react";
import { Avatar, Box, Typography, IconButton, Menu, MenuItem, Paper, Modal, Button, TextField } from "@mui/material";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";

import { Post } from "../../interface/PostContent";
import { User } from "../../interface/User";
import { styleCommentBox } from "../../utils/styleBox";
import { api } from "../../data";
import PopupAlert from "../PopupAlert";

interface IData {
	text: string;
	createAt: string;
	commentIndex: number;
	postId: string;
	userId: string;
	author: string;
	imageUrls: string[];
}

export default function CommentContent(props: IData) {
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(
		null
	);
	const [openEditCom, setOpenEditCom] = useState(false);
	const [comment, setComment] = useState({
		text: props.text
	});
	const [inFoUser, setInFoUser] = useState<User[]>([]);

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

	const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
		setAnchorElUser(event.currentTarget);
	};
	const handleCloseUserMenu = () => {
		setAnchorElUser(null);
	};

	const handletOpenEditCom = () => {
		handleCloseUserMenu();
		setOpenEditCom(true);
	};
	const handleCloseEditCom = () => setOpenEditCom(false);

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
		}
	};

	const handleChangeComment = (
		event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = event.target;
		setComment((prevComment) => ({
			...prevComment,
			[name]: value,
		}));
	};

	const editComment = () => {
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
				handleCloseEditCom();
			})
			.catch((error) => {
				console.error("Error updating comment: ", error);
			});
	};

	return (
		<Box>
			<Modal
				open={openEditCom}
				onClose={handleCloseEditCom}
				aria-labelledby="modal-modal-title"
				aria-describedby="modal-modal-description"
			>
				<Box>
					<Paper sx={styleCommentBox}>
						<Typography sx={{ fontSize: "30px" }}>Edit Comment</Typography>
						<Box
							sx={{
								width: "98%",
								display: "flex",
								flexDirection: "column",
								gap: 1,
							}}
						>
							<TextField
								name="text"
								size="small"
								id="outlined-basic"
								label="Comment something..."
								variant="outlined"
								multiline
								maxRows={4}
								sx={{ width: "100%" }}
								value={comment.text}
								onChange={handleChangeComment}
							/>
							<Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
								<Button
									size="small"
									variant="contained"
									sx={{
										backgroundColor: "var(--app-surface)",
										color: "var(--app-text)",
										"&:hover": {
											color: "var(--app-text)",
											backgroundColor: "var(--app-surface)",
										},
										maxHeight: "40px",
									}}
									onClick={handleCloseEditCom}
								>
									Cancel
								</Button>
								<Button
									size="small"
									variant="contained"
									onClick={editComment}
									sx={{
										backgroundColor: "primary.main",
										color: "#fff",
										"&:hover": { backgroundColor: "primary.dark" },
										maxHeight: "40px",
									}}
									type="submit"
								>
									Save
								</Button>
							</Box>
						</Box>
					</Paper>
				</Box>
			</Modal>
			{inFoUser.map((user) => (
				<Box key={user.uid} sx={{ display: "flex", alignItems: "flex-start", gap: 1, mb: 1.5, "&:hover .comment-options": { opacity: 1 } }}>
					<Avatar
						src={props.imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))}
						sx={{ width: 32, height: 32 }}
					/>
					<Box sx={{ minWidth: 0 }}>
						<Box sx={{ bgcolor: "var(--app-surface)", borderRadius: "18px", px: 1.5, py: 1, display: "inline-block", maxWidth: "100%" }}>
							<Box sx={{ fontSize: 13, fontWeight: 600, color: "text.primary" }}>
								{user.firstName} {user.lastName}
							</Box>
							<Box sx={{ fontSize: 15, color: "text.primary", whiteSpace: "pre-wrap", wordWrap: "break-word" }}>
								{props.text}
							</Box>
						</Box>
						<Typography sx={{ fontSize: 12, color: "text.secondary", pl: 1.5, pt: 0.25 }}>
							{props.createAt}
						</Typography>
					</Box>
					<Box>
						<IconButton
							className="comment-options"
							size="small"
							onClick={handleOpenUserMenu}
							aria-label="Comment options"
							sx={{ mt: 0.5, opacity: { xs: 1, md: 0 }, color: "text.secondary", "&:focus-visible": { opacity: 1 } }}
						>
							<MoreHorizIcon fontSize="small" />
						</IconButton>
					<Menu
						sx={{ mt: "30px" }}
						id="menu-appbar"
						anchorEl={anchorElUser}
						anchorOrigin={{
							vertical: "top",
							horizontal: "right",
						}}
						keepMounted
						transformOrigin={{
							vertical: "top",
							horizontal: "right",
						}}
						open={Boolean(anchorElUser)}
						onClose={handleCloseUserMenu}
					>
						<MenuItem onClick={handletOpenEditCom} disabled={props.author !== userInfo.uid}>
							<Typography
								textAlign="center"
								sx={{
									display: "flex",
									gap: 1,
									alignItems: "start",
									fontSize: "15px",
								}}
							>
								<BorderColorOutlinedIcon /> Edit
							</Typography>
						</MenuItem>
						<MenuItem onClick={() => handleDelete(props.postId, props.commentIndex)} disabled={props.author !== userInfo.uid}>
							<Typography
								textAlign="center"
								sx={{
									display: "flex",
									gap: 1,
									alignItems: "start",
									fontSize: "15px",
								}}
							>
								<DeleteOutlineOutlinedIcon /> Delete
							</Typography>
						</MenuItem>
						{/* <MenuItem onClick={handleCloseUserMenu}>
							<Typography
								textAlign="center"
								sx={{
									display: "flex",
									gap: 1,
									alignItems: "start",
									fontSize: "15px",
								}}
							>
								<FlagOutlinedIcon /> Report
							</Typography>
						</MenuItem> */}
					</Menu>
					</Box>
				</Box>
			))}
		</Box>
	);
}
