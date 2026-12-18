import { useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import { INoti } from "../interface/Notification";
import { api } from "../data";
import { EmptyState, ListSkeleton, PageHeader } from "../components/ui";
import NotificationItems from "../components/Notifications/NotificationItems";
import { markAllNotificationsRead, visibleNotifications } from "../helper/notifications";
import { useCurrentUser } from "../hooks/useCurrentUser";

/** Full notifications page: All / Unread filter, "Mark all as read", grouped into New and Earlier. */
export default function Notifications() {
	const { uid } = useCurrentUser();
	const [notifications, setNotifications] = useState<INoti[]>([]);
	const [loading, setLoading] = useState(true);
	const [unreadOnly, setUnreadOnly] = useState(false);

	useEffect(() => {
		if (!uid) return;
		return api.notifications.watch({ receiverId: uid }, (list) => {
			setNotifications(list);
			setLoading(false);
		});
	}, [uid]);

	const visible = useMemo(() => visibleNotifications(notifications, uid), [notifications, uid]);
	const unread = visible.filter((noti) => !noti.isRead);
	const shown = unreadOnly ? unread : visible;
	const fresh = shown.filter((noti) => !noti.isRead);
	const earlier = shown.filter((noti) => noti.isRead);

	return (
		<Box>
			<PageHeader
				icon={<NotificationsNoneIcon />}
				title="Notifications"
				subtitle={unread.length > 0 ? `${unread.length} unread` : "You're all caught up"}
				actions={
					unread.length > 0 && (
						<Button startIcon={<DoneAllIcon />} onClick={() => markAllNotificationsRead(unread)}>
							Mark all as read
						</Button>
					)
				}
			/>
			<Paper sx={{ p: { xs: 1, sm: 1.5 } }}>
				<Stack direction="row" spacing={1} sx={{ px: 1, pb: 1 }} role="group" aria-label="Show">
					<Chip label="All" color={!unreadOnly ? "primary" : "default"} variant={!unreadOnly ? "filled" : "outlined"} onClick={() => setUnreadOnly(false)} aria-pressed={!unreadOnly} />
					<Chip label="Unread" color={unreadOnly ? "primary" : "default"} variant={unreadOnly ? "filled" : "outlined"} onClick={() => setUnreadOnly(true)} aria-pressed={unreadOnly} />
				</Stack>
				{loading || !uid ? (
					<ListSkeleton rows={5} />
				) : shown.length === 0 ? (
					<EmptyState
						icon={<NotificationsNoneIcon />}
						title={unreadOnly ? "No unread notifications" : "No notifications yet"}
						description={unreadOnly ? "You've seen everything." : "When people like, comment on or share your posts, you'll see it here."}
					/>
				) : (
					<>
						{fresh.length > 0 && (
							<Box component="section" aria-labelledby="noti-new">
								<Typography id="noti-new" variant="subtitle1" sx={{ fontWeight: 700, px: 1, py: 0.5 }}>New</Typography>
								<NotificationItems notifications={fresh} viewerId={uid} />
							</Box>
						)}
						{earlier.length > 0 && (
							<Box component="section" aria-labelledby="noti-earlier">
								<Typography id="noti-earlier" variant="subtitle1" sx={{ fontWeight: 700, px: 1, py: 0.5 }}>Earlier</Typography>
								<NotificationItems notifications={earlier} viewerId={uid} />
							</Box>
						)}
					</>
				)}
			</Paper>
		</Box>
	);
}
