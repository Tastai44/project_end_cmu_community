import { useState } from "react";
import { Box, Button, Divider, Modal, Paper, Tooltip, Typography } from "@mui/material";
import PublicIcon from "@mui/icons-material/Public";
import LockIcon from "@mui/icons-material/Lock";
import { useImageUrls } from "../../hooks/useImageUrls";
import MessageIcon from "@mui/icons-material/Message";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import { useNavigate } from "react-router-dom";
import EditGroup from "./EditGroup";
import GroupChatBox from "../GroupChat/GroupChatBox";
import PopupAlert from "../PopupAlert";
import AskPopup from "../AskPopup";
import { api } from "../../data";


interface IData {
	coverPhoto: string;
	createAt: string;
	title: string;
	host: string;
	gId: string;
	members: string[];
	status: string;
	details: string;
	imageUrls: string[];
	handleReFreshImage: () => void;
}

export default function ProCoverImage(props: IData) {
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [open, setOpen] = useState(false);
	const navigate = useNavigate();
	const [groupId, setGroupId] = useState("");
	const [openGroupChat, setOpenGroupChat] = useState(false);
	const [openAskPop, setOpenAskPop] = useState(false);
	const { urlFor } = useImageUrls();
	const cover = urlFor(props.coverPhoto);
	const isPublic = props.status === "Public";
	const isMember = props.members.includes(userInfo.uid);
	const secondarySx = { bgcolor: "var(--app-surface-strong)", color: "var(--app-text)", "&:hover": { bgcolor: "var(--app-divider)" } };

	const handleOpen = () => setOpen(true);
	const handleClose = () => setOpen(false);

	const handleOpenGroupChat = (id: string) => {
		setOpenGroupChat(true);
		setGroupId(id);
	};
	const handleCloseGroupChat = () => setOpenGroupChat(false);

	const handleDelete = () => {
		api.groups.get(props.gId)
			.then((group) => {
				if (group && group.hostId === userInfo.uid) {
					api.groups.remove(props.gId)
						.then(() => {
							navigate("/groups");
							PopupAlert("Group deleted successfully", "success");
						})
						.catch((error) => {
							console.error("Error deleting Event: ", error);
							PopupAlert("Couldn't delete the group. Please try again.", "error");
						});
				} else {
					console.log("You don't have permission to delete this Event");
				}
			})
			.catch((error) => {
				console.error("Error fetching Event: ", error);
				PopupAlert("Couldn't delete the group. Please try again.", "error");
			});
	};

	return (
		<div>
			<Modal
				open={openGroupChat}
				onClose={handleCloseGroupChat}
				aria-labelledby="modal-modal-title"
				aria-describedby="modal-modal-description"
			>
				<Box>
					<GroupChatBox groupId={groupId} handleClose={handleCloseGroupChat} />
				</Box>
			</Modal>
			<Modal
				open={open}
				onClose={handleClose}
				aria-labelledby="modal-modal-title"
				aria-describedby="modal-modal-description"
			>
				<Box>
					<EditGroup
						closeEdit={handleClose}
						handleReFreshImage={props.handleReFreshImage}
						gId={props.gId}
						groupName={props.title}
						status={props.status}
						details={props.details}
						coverPhoto={props.coverPhoto}
						imageUrls={props.imageUrls}
					/>
				</Box>
			</Modal>
			<Modal
				open={openAskPop}
			>
				<Box>
					<AskPopup
						handleCloseAsk={() => setOpenAskPop(false)}
						handleDelete={handleDelete}
					/>
				</Box>
			</Modal>
			<Box
				role={cover ? "img" : undefined}
				aria-label={cover ? `Cover photo of ${props.title}` : undefined}
				sx={{
					height: { xs: 160, sm: 220, md: 300 },
					borderRadius: { xs: 0, md: "0 0 12px 12px" },
					bgcolor: "var(--app-primary-soft)",
					backgroundImage: cover ? `url("${cover}")` : "none",
					backgroundSize: "cover",
					backgroundPosition: "center",
				}}
			/>
			<Paper sx={{ mx: { xs: 1, md: 3 }, mt: { xs: -4, md: -6 }, position: "relative", p: { xs: 2, md: 2.5 } }}>
				<Typography variant="h1" sx={{ fontSize: { xs: 22, md: 28 }, overflowWrap: "anywhere" }}>
					{props.title}
				</Typography>
				<Typography color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5, flexWrap: "wrap" }}>
					{isPublic ? <PublicIcon sx={{ fontSize: 18 }} aria-hidden /> : <LockIcon sx={{ fontSize: 18 }} aria-hidden />}
					{isPublic ? "Public group" : "Private group"} · {props.members.length} {props.members.length === 1 ? "member" : "members"}
				</Typography>
				<Divider sx={{ my: 1.5 }} />
				<Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
					{isMember ? (
						<Button variant="contained" startIcon={<MessageIcon />} onClick={() => handleOpenGroupChat(props.gId)}>
							Group chat
						</Button>
					) : (
						<Tooltip title="Only members can use the group chat">
							<span>
								<Button variant="contained" startIcon={<MessageIcon />} disabled>
									Group chat
								</Button>
							</span>
						</Tooltip>
					)}
					{userInfo.uid === props.host && (
						<>
							<Button startIcon={<BorderColorOutlinedIcon />} onClick={handleOpen} sx={secondarySx}>
								Edit group
							</Button>
							<Button startIcon={<DeleteOutlineOutlinedIcon />} onClick={() => setOpenAskPop(true)} sx={secondarySx}>
								Delete group
							</Button>
						</>
					)}
				</Box>
			</Paper>
		</div>
	);
}
