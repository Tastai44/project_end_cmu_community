import { useState } from "react";
import { Box, IconButton, Modal, Tooltip, Typography } from "@mui/material";
import LockIcon from "@mui/icons-material/Lock";
import GroupIcon from "@mui/icons-material/Group";
import PublicIcon from "@mui/icons-material/Public";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import { ShareUser } from "../../interface/PostContent";
import { NavLink } from "react-router-dom";
import PopupAlert from "../../components/PopupAlert";
import AskPopup from "../../components/AskPopup";
import { api } from "../../data";
import { UserAvatar } from "../../components/ui";
import { useUser } from "../../hooks/useUser";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { timeLabel } from "../../helper/time";

interface Idata {
	postId?: string;
	eventId?: string;
	shareUsers: ShareUser[];
	userId?: string;
	/** Kept for callers; avatars now resolve their own URLs. */
	imageUrls?: string[];
}

const audience: Record<string, { icon: JSX.Element; label: string }> = {
	Private: { icon: <LockIcon sx={{ fontSize: 14 }} />, label: "Only me" },
	Friend: { icon: <GroupIcon sx={{ fontSize: 14 }} />, label: "Friends" },
	Public: { icon: <PublicIcon sx={{ fontSize: 14 }} />, label: "Public" },
};

const sameShare = (a: ShareUser, b: ShareUser) =>
	a.shareBy === b.shareBy && a.shareTo === b.shareTo && a.status === b.status && a.createdAt === b.createdAt;

/** "Name shared this" strip above a shared post or event, with a remove button for the people involved. */
export default function ShareContent(props: Idata) {
	const { uid: viewerId } = useCurrentUser();
	const sharerId = props.shareUsers.find((share) => share.shareBy)?.shareBy;
	const { user: sharer } = useUser(sharerId);
	const [pending, setPending] = useState<ShareUser | null>(null);

	const handleDeleteNoti = async (pId: string) => {
		try {
			await api.notifications.removeByContent(pId);
		} catch (error) {
			console.error("Error handling delete notification: ", error);
		}
	};

	/** Removes exactly this share entry from the post or event. */
	const removeShare = async (share: ShareUser) => {
		try {
			if (props.postId !== undefined) {
				const doc = await api.posts.get(props.postId);
				const index = doc ? doc.shareUsers.findIndex((item) => sameShare(item, share)) : -1;
				if (!doc || index < 0) {
					PopupAlert("This share was already removed.", "warning");
					return;
				}
				const shareUsers = doc.shareUsers.filter((_item, i) => i !== index);
				await api.posts.update(props.postId, { ...doc, shareUsers });
				handleDeleteNoti(props.postId);
			} else {
				const doc = await api.events.get(props.eventId ?? "");
				const index = doc ? doc.shareUsers.findIndex((item) => sameShare(item, share)) : -1;
				if (!doc || index < 0) {
					PopupAlert("This share was already removed.", "warning");
					return;
				}
				const shareUsers = doc.shareUsers.filter((_item, i) => i !== index);
				await api.events.update(props.eventId ?? "", { ...doc, shareUsers });
				handleDeleteNoti(props.eventId ?? "");
			}
			PopupAlert("Share removed", "success");
		} catch (error) {
			console.error(error);
			PopupAlert("Couldn't remove the share. Please try again.", "error");
		}
	};

	const sharerName = sharer ? `${sharer.firstName} ${sharer.lastName}` : "Someone";

	return (
		<>
			<Modal open={pending !== null} onClose={() => setPending(null)} aria-label="Remove this share?">
				<Box>
					<AskPopup
						handleCloseAsk={() => setPending(null)}
						handleDelete={() => {
							if (pending) removeShare(pending);
							setPending(null);
						}}
					/>
				</Box>
			</Modal>
			{props.shareUsers.map((share, index) => {
				const time = timeLabel(undefined, share.createdAt);
				const who = audience[share.status];
				const canRemove = viewerId !== undefined && (share.shareBy === viewerId || share.shareTo === viewerId);
				return (
					<Box
						key={`${share.shareBy}-${share.shareTo}-${share.createdAt}-${index}`}
						sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 2, py: 1.5, borderBottom: "1px solid var(--app-divider)" }}
					>
						<NavLink to={`/profileBlog/${sharerId ?? ""}`} aria-label={sharerName} style={{ display: "flex" }}>
							<UserAvatar name={sharerName} photo={sharer?.profilePhoto} size={40} />
						</NavLink>
						<Box sx={{ flexGrow: 1, minWidth: 0 }}>
							<Typography sx={{ fontWeight: 400 }}>
								<Box component={NavLink} to={`/profileBlog/${sharerId ?? ""}`} sx={{ fontWeight: 600, "&:hover": { textDecoration: "underline" } }}>
									{sharerName}
								</Box>{" "}
								shared {props.eventId !== undefined ? "an event" : "a post"}
							</Typography>
							<Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
								<Box component="time" title={time.full}>{time.short}</Box>
								{who && (
									<>
										<span aria-hidden="true">·</span>
										<Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.25 }} title={`Shared with: ${who.label}`}>
											{who.icon}
											{who.label}
										</Box>
									</>
								)}
							</Typography>
						</Box>
						{canRemove && (
							<Tooltip title="Remove share">
								<IconButton aria-label="Remove share" onClick={() => setPending(share)}>
									<DeleteOutlineOutlinedIcon />
								</IconButton>
							</Tooltip>
						)}
					</Box>
				);
			})}
		</>
	);
}
