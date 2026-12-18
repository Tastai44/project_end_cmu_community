import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, ButtonBase, Modal, Paper, Typography } from "@mui/material";
import { INoti } from "../../interface/Notification";
import { User } from "../../interface/User";
import { Like } from "../../interface/PostContent";
import { styleBoxPop } from "../../utils/styleBox";
import Content from "../MContainer/Content";
import PopupAlert from "../PopupAlert";
import { api } from "../../data";
import { UserAvatar } from "../ui";
import { timeLabel } from "../../helper/time";
import { useImageUrls } from "../../hooks/useImageUrls";
import { markNotificationRead } from "../../helper/notifications";

interface NotificationItemsProps {
	notifications: INoti[];
	viewerId: string;
	/** Called after an item is chosen (e.g. to close the dropdown). */
	onNavigate?: () => void;
	/** Tighter rows for the top-bar dropdown. */
	dense?: boolean;
}

/** Notification rows: avatar, "Name did something", time and an unread dot. Choosing one opens the post or event. */
export default function NotificationItems({ notifications, viewerId, onNavigate, dense }: NotificationItemsProps) {
	const navigate = useNavigate();
	const { urls: imageUrls } = useImageUrls();
	const [people, setPeople] = useState<User[]>([]);
	const [openPost, setOpenPost] = useState<{ id: string; likes: Like[]; owner: string } | null>(null);

	const peopleIds = useMemo(
		() => Array.from(new Set(notifications.flatMap((noti) => [noti.actionBy, noti.actionTo ?? ""]).filter(Boolean))).sort(),
		[notifications]
	);
	const peopleKey = peopleIds.join(",");
	useEffect(() => {
		if (!peopleKey) {
			setPeople([]);
			return;
		}
		return api.users.watch({ uids: peopleKey.split(",") }, setPeople);
	}, [peopleKey]);
	const byId = (uid?: string) => people.find((person) => person.uid === uid);

	// One-off lookups: live subscriptions here re-opened the post dialog whenever the post changed later.
	const open = async (noti: INoti) => {
		onNavigate?.();
		try {
			const [event, post] = await Promise.all([api.events.get(noti.contentId), api.posts.get(noti.contentId)]);
			markNotificationRead(noti.notiId);
			if (event) {
				navigate(`/eventsDetail/${noti.contentId}`);
			} else if (post) {
				setOpenPost({ id: noti.contentId, likes: post.likes, owner: post.owner });
			} else {
				PopupAlert("This content is no longer available", "info");
			}
		} catch (error) {
			console.error(error);
		}
	};

	return (
		<>
			<Modal open={openPost !== null} onClose={() => setOpenPost(null)} aria-label="Post">
				<Box>
					<Paper sx={styleBoxPop}>
						{openPost && (
							<Content
								postId={openPost.id}
								userId={viewerId}
								likes={openPost.likes}
								owner={openPost.owner}
								handleClosePost={() => setOpenPost(null)}
								imageUrls={imageUrls}
								handleRefreshImage={() => undefined}
							/>
						)}
					</Paper>
				</Box>
			</Modal>
			<Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
				{notifications.map((noti) => {
					const actor = byId(noti.actionBy);
					const target = noti.actionTo ? byId(noti.actionTo) : undefined;
					const actorName = actor ? `${actor.firstName} ${actor.lastName}` : "Someone";
					const time = timeLabel(noti.createAt, noti.dateCreated);
					return (
						<li key={noti.notiId}>
							<ButtonBase
								onClick={() => open(noti)}
								aria-label={`${noti.isRead ? "" : "Unread: "}${actorName} ${noti.actionMessage}${target ? ` to ${target.firstName} ${target.lastName}` : ""}, ${time.full}`}
								sx={{
									width: "100%",
									display: "flex",
									alignItems: "center",
									gap: 1.5,
									textAlign: "left",
									px: dense ? 1.5 : 2,
									py: dense ? 1 : 1.5,
									borderRadius: 2,
									"&:hover": { bgcolor: "var(--app-surface-hover)" },
								}}
							>
								<UserAvatar name={actorName} photo={actor?.profilePhoto} size={dense ? 48 : 56} />
								<Box sx={{ flexGrow: 1, minWidth: 0 }}>
									<Typography
										variant="body2"
										sx={{ fontSize: dense ? 14 : 15, color: noti.isRead ? "text.secondary" : "text.primary", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}
									>
										<Box component="span" sx={{ fontWeight: 700, color: "text.primary" }}>{actorName}</Box> {noti.actionMessage}
										{target && (
											<>
												{" "}to <Box component="span" sx={{ fontWeight: 700, color: "text.primary" }}>{`${target.firstName} ${target.lastName}`}</Box>
											</>
										)}
									</Typography>
									<Typography variant="caption" sx={{ color: noti.isRead ? "text.secondary" : "primary.main", fontWeight: noti.isRead ? 400 : 600 }}>
										<time dateTime={noti.createAt} title={time.full}>{time.short}</time>
									</Typography>
								</Box>
								{!noti.isRead && <Box aria-hidden="true" sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: "primary.main", flexShrink: 0 }} />}
							</ButtonBase>
						</li>
					);
				})}
			</Box>
		</>
	);
}
