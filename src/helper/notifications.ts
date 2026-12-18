import { INoti } from "../interface/Notification";
import { api } from "../data";

/** Notifications worth showing to `uid`: not private and not about their own actions. Newest first. */
export function visibleNotifications(notifications: INoti[], uid: string | undefined): INoti[] {
	return notifications
		.filter((item) => item.status !== "Private" && item.actionBy !== uid)
		.sort((a, b) => (b.createAt ?? "").localeCompare(a.createAt ?? ""));
}

export async function markNotificationRead(notiId: string) {
	try {
		await api.notifications.update(notiId, { isRead: true });
	} catch (error) {
		console.error(error);
	}
}

/** Marks every unread notification in the list as read. */
export async function markAllNotificationsRead(notifications: INoti[]) {
	await Promise.all(notifications.filter((noti) => !noti.isRead).map((noti) => markNotificationRead(noti.notiId)));
}
