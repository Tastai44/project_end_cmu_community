import { INoti } from "../interface/Notification";
import { api } from "../data";
import { parseDate } from "./time";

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

/**
 * Removes the one notification created by a single action (a comment or a share) when that action is undone.
 * Notifications don't store which comment or share they belong to, so this picks, among the content's notifications
 * by `actionBy` whose message starts with `verb` ("commented", "shared"), the one created closest to `when` (the
 * action's own timestamp). Other people's notifications, and this person's other actions, are left alone.
 */
export async function removeActionNotification(contentId: string, actionBy: string, verb: string, when?: string) {
	try {
		const candidates = (await api.notifications.list({ contentId })).filter(
			(n) => n.actionBy === actionBy && n.actionMessage.trim().startsWith(verb)
		);
		if (candidates.length === 0) return;
		const target = parseDate(when ?? "")?.getTime();
		const distance = (n: INoti) => {
			const created = parseDate(n.createAt)?.getTime();
			return target === undefined || created === undefined ? 0 : Math.abs(created - target);
		};
		// Closest in time; with no usable time, the newest.
		const [match] = [...candidates].sort((a, b) => distance(a) - distance(b) || (b.createAt ?? "").localeCompare(a.createAt ?? ""));
		await api.notifications.remove(match.notiId);
	} catch (error) {
		console.error("Error removing notification: ", error);
	}
}
