/**
 * DataApi over the CMU Explore .NET API (see the routes in ../api.ts, under VITE_API_URL).
 *
 * The server decides who may see and change what, and takes the caller from the token, so ids such as `owner`,
 * `likeBy` or `actionBy` in the inputs are ignored there. `update` sends only the editable fields that changed;
 * list fields in a patch (likes, comments, shares, reports, interest) become the matching sub-route calls.
 */
import {
	DataApi,
	EventFilter,
	GroupFilter,
	GroupMessageFilter,
	GroupMessageNotiFilter,
	MessageFilter,
	MessageNotiFilter,
	NotificationFilter,
	PostFilter,
	UserFilter,
} from "../api";
import { GroupMessage, Message } from "../../interface/Chat";
import { EventPost, EventReport } from "../../interface/Event";
import { IGroup } from "../../interface/Group";
import { IGroupMessageNoti, IMessageNoti, INoti } from "../../interface/Notification";
import { Comment, Post, PostReport, ShareUser } from "../../interface/PostContent";
import { User } from "../../interface/User";
import { ApiClient, seg } from "./client";
import { ChangeFeed, Table } from "./changeFeed";
import { addedEntries, changedFields, readResource, removedEntries } from "./resource";

const POST_FIELDS: (keyof Post)[] = ["caption", "hashTagTopic", "status", "photoPost", "emoji", "location"];
const EVENT_FIELDS: (keyof EventPost)[] = [
	"title", "startDate", "startTime", "endDate", "endTime", "location", "topic", "ageRage", "details", "status", "coverPhoto",
];
const GROUP_FIELDS: (keyof IGroup)[] = ["groupName", "status", "details", "coverPhoto", "members"];
const USER_FIELDS: (keyof User)[] = [
	"username", "firstName", "lastName", "aboutMe", "faculty", "instagram", "year", "profilePhoto", "coverPhoto", "isActive",
];

const shareKey = (s: ShareUser) => `${s.shareBy}|${s.shareTo}|${s.status}|${s.createdAt}`;
const postReportKey = (r: PostReport) => `${r.uid}|${r.reason}|${r.createAt}`;
const eventReportKey = (r: EventReport) => `${r.reportBy}|${r.reason}|${r.createAt}`;
const likeKey = (l: { likeBy: string }) => l.likeBy;
const interestKey = (i: { interestBy: string }) => i.interestBy;

const unsupported = (what: string) => () => Promise.reject(new Error(`${what} is not supported by the API.`));

export function createHttpApi(client: ApiClient, feed: ChangeFeed): DataApi {
	/** Runs a write, then refreshes this tab's watchers of the tables it touches. */
	const write = async <R>(tables: Table[], run: () => Promise<R>): Promise<R> => {
		try {
			return await run();
		} finally {
			feed.invalidate(...tables);
		}
	};

	// ---- users ----
	const users = readResource<User, UserFilter>(client, feed, {
		path: "/users",
		tables: ["users"],
		query: (f) =>
			f.uids && f.uids.length === 0
				? null
				: { uids: f.uids?.join(","), excludeUid: f.excludeUid, sort: f.sortByFirstNameDesc ? "firstName_desc" : undefined },
	});

	// ---- posts ----
	const posts = readResource<Post, PostFilter>(client, feed, {
		path: "/posts",
		tables: ["posts"],
		query: (f) => ({ ...f }),
	});

	/** Applies the list fields of a whole-document patch through their sub-routes. */
	const applyPostLists = async (id: string, patch: Partial<Post>, current: Post) => {
		const base = `/posts/${seg(id)}`;
		if (patch.likes) {
			for (const like of removedEntries(current.likes, patch.likes, likeKey))
				await client.request("DELETE", `${base}/likes/${seg(like.likeBy)}`);
			if (addedEntries(current.likes, patch.likes, likeKey).length > 0) await client.request("POST", `${base}/likes`);
		}
		if (patch.comments && JSON.stringify(commentEdits(patch.comments)) !== JSON.stringify(commentEdits(current.comments))) {
			await client.request("PUT", `${base}/comments`, { body: commentEdits(patch.comments) });
		}
		if (patch.shareUsers) {
			for (const share of removedEntries(current.shareUsers, patch.shareUsers, shareKey))
				if (share.id) await client.request("DELETE", `${base}/shares/${seg(share.id)}`);
		}
		if (patch.reportPost) {
			for (const report of removedEntries(current.reportPost, patch.reportPost, postReportKey))
				if (report.id) await client.request("DELETE", `${base}/reports/${seg(report.id)}`);
		}
	};

	// ---- events ----
	const events = readResource<EventPost, EventFilter>(client, feed, {
		path: "/events",
		tables: ["events"],
		query: (f) => ({ ...f }),
	});

	const applyEventLists = async (id: string, patch: Partial<EventPost>, current: EventPost) => {
		const base = `/events/${seg(id)}`;
		if (patch.interest) {
			for (const interest of removedEntries(current.interest, patch.interest, interestKey))
				await client.request("DELETE", `${base}/interests/${seg(interest.interestBy)}`);
			if (addedEntries(current.interest, patch.interest, interestKey).length > 0) await client.request("POST", `${base}/interests`);
		}
		if (patch.shareUsers) {
			for (const share of removedEntries(current.shareUsers, patch.shareUsers, shareKey))
				if (share.id) await client.request("DELETE", `${base}/shares/${seg(share.id)}`);
		}
		if (patch.reportEvent) {
			for (const report of removedEntries(current.reportEvent, patch.reportEvent, eventReportKey))
				if (report.id) await client.request("DELETE", `${base}/reports/${seg(report.id)}`);
		}
	};

	// ---- groups ----
	const groups = readResource<IGroup, GroupFilter>(client, feed, {
		path: "/groups",
		tables: ["groups"],
		query: (f) => ({ ...f }),
	});

	// ---- chats ----
	const messages = readResource<Message, MessageFilter>(client, feed, {
		path: "/conversations/direct",
		tables: ["messages"],
		query: (f) => ({ ...f }),
	});
	const groupMessages = readResource<GroupMessage, GroupMessageFilter>(client, feed, {
		path: "/conversations/group",
		tables: ["groupMessages"],
		query: (f) => ({ ...f }),
	});

	// ---- notifications ----
	const notifications = readResource<INoti, NotificationFilter>(client, feed, {
		path: "/notifications",
		tables: ["notifications"],
		query: (f) => ({ ...f }),
	});
	const messageNotifications = readResource<IMessageNoti, MessageNotiFilter>(client, feed, {
		path: "/message-notifications",
		tables: ["messageNotifications"],
		query: (f) => ({ ...f }),
	});
	const groupMessageNotifications = readResource<IGroupMessageNoti, GroupMessageNotiFilter>(client, feed, {
		path: "/group-message-notifications",
		tables: ["groupMessageNotifications"],
		query: (f) => ({ ...f }),
	});

	const files = readResource<string, Record<string, never>>(client, feed, { path: "/files", tables: ["files"] });

	return {
		users: {
			...users,
			ensureProfile: (input) =>
				write(["users"], () =>
					client.request<User>("PUT", "/users/me", { body: { firstName: input.firstName, lastName: input.lastName } })
				),
			/** Profiles are created from the token: `create` is `PUT /users/me` with the names. */
			create: (input) =>
				write(["users"], () =>
					client.request<User>("PUT", "/users/me", { body: { firstName: input.firstName, lastName: input.lastName } })
				),
			update: (id, patch) =>
				write(["users"], async () => {
					const current = await users.get(id);
					if (!current) return undefined;
					const changes = changedFields(patch, current, USER_FIELDS);
					if (Object.keys(changes).length === 0) return current;
					return client.request<User>("PATCH", `/users/${seg(id)}`, { body: changes });
				}),
			remove: unsupported("Deleting a profile"),
			addFriend: (uid, friendId) =>
				write(["users"], () => client.request<void>("POST", `/users/${seg(uid)}/friends`, { body: { friendId } })),
			removeFriend: (uid, friendId) =>
				write(["users"], () => client.request<void>("DELETE", `/users/${seg(uid)}/friends/${seg(friendId)}`)),
			savePost: (uid, postId) =>
				write(["users"], () => client.request<void>("PUT", `/users/${seg(uid)}/saved-posts/${seg(postId)}`)),
			unsavePost: (uid, postId) =>
				write(["users"], () => client.request<void>("DELETE", `/users/${seg(uid)}/saved-posts/${seg(postId)}`)),
		},

		posts: {
			...posts,
			create: (input) => write(["posts"], () => client.request<Post>("POST", "/posts", { body: input })),
			update: (id, patch) =>
				write(["posts", "notifications"], async () => {
					const current = await posts.get(id);
					if (!current) return undefined;
					await applyPostLists(id, patch, current);
					const changes = changedFields(patch, current, POST_FIELDS);
					// Fields the API derives (groupName comes from the group) aren't sent, so a patch with nothing editable is a no-op.
					if (Object.keys(changes).length > 0) return client.request<Post>("PATCH", `/posts/${seg(id)}`, { body: changes });
					return posts.get(id);
				}),
			remove: (id) =>
				write(["posts", "notifications", "users"], () => client.request<void>("DELETE", `/posts/${seg(id)}`)),
			addLike: (id) => write(["posts"], () => client.request<void>("POST", `/posts/${seg(id)}/likes`)),
			removeLike: (id, uid) => write(["posts"], () => client.request<void>("DELETE", `/posts/${seg(id)}/likes/${seg(uid)}`)),
			addComment: (id, comment) =>
				write(["posts"], async () => {
					await client.request("POST", `/posts/${seg(id)}/comments`, { body: { text: comment.text } });
				}),
			setComments: (id, comments) =>
				write(["posts", "notifications"], async () => {
					await client.request("PUT", `/posts/${seg(id)}/comments`, { body: commentEdits(comments) });
				}),
			addShare: (id, share, participantUid) =>
				write(["posts"], async () => {
					await client.request("POST", `/posts/${seg(id)}/shares`, {
						body: { shareTo: share.shareTo, status: share.status, participantUid },
					});
				}),
			addReport: (id, report) =>
				write(["posts"], async () => {
					await client.request("POST", `/posts/${seg(id)}/reports`, { body: { id: report.id, reason: report.reason } });
				}),
		},

		events: {
			...events,
			create: (input) => write(["events"], () => client.request<EventPost>("POST", "/events", { body: input })),
			update: (id, patch) =>
				write(["events", "notifications"], async () => {
					const current = await events.get(id);
					if (!current) return undefined;
					await applyEventLists(id, patch, current);
					const changes = changedFields(patch, current, EVENT_FIELDS);
					if (Object.keys(changes).length > 0) return client.request<EventPost>("PATCH", `/events/${seg(id)}`, { body: changes });
					return events.get(id);
				}),
			remove: (id) => write(["events", "notifications"], () => client.request<void>("DELETE", `/events/${seg(id)}`)),
			addInterest: (id) => write(["events"], () => client.request<void>("POST", `/events/${seg(id)}/interests`)),
			addShare: (id, share, participantUid) =>
				write(["events"], async () => {
					await client.request("POST", `/events/${seg(id)}/shares`, {
						body: { shareTo: share.shareTo, status: share.status, participantUid },
					});
				}),
			addReport: (id, report) =>
				write(["events"], async () => {
					await client.request("POST", `/events/${seg(id)}/reports`, { body: { id: report.id, reason: report.reason } });
				}),
		},

		groups: {
			...groups,
			create: (input) => write(["groups"], () => client.request<IGroup>("POST", "/groups", { body: input })),
			update: (id, patch) =>
				write(["groups"], async () => {
					const current = await groups.get(id);
					if (!current) return undefined;
					const changes = changedFields(patch, current, GROUP_FIELDS);
					if (Object.keys(changes).length === 0) return current;
					return client.request<IGroup>("PATCH", `/groups/${seg(id)}`, { body: changes });
				}),
			remove: (id) =>
				write(["groups", "posts", "notifications", "users", "groupMessages", "groupMessageNotifications"], () =>
					client.request<void>("DELETE", `/groups/${seg(id)}`)
				),
			addMembers: (id, uids) => write(["groups"], () => client.request<void>("POST", `/groups/${seg(id)}/members`, { body: { uids } })),
			removeMember: (id, uid) => write(["groups"], () => client.request<void>("DELETE", `/groups/${seg(id)}/members/${seg(uid)}`)),
		},

		messages: {
			...messages,
			create: unsupported("Creating a conversation directly (use send)"),
			update: unsupported("Editing a conversation"),
			remove: unsupported("Deleting a conversation"),
			send: (_senderId, receiverId, content) =>
				write(["messages"], async () => {
					const result = await client.request<{ conversationId: string }>("POST", "/conversations/direct/messages", {
						body: { receiverId, content: { message: content.message, photoMessage: content.photoMessage, emoji: content.emoji } },
					});
					return result.conversationId;
				}),
		},

		groupMessages: {
			...groupMessages,
			create: unsupported("Creating a group chat directly (use send)"),
			update: unsupported("Editing a group chat"),
			remove: unsupported("Deleting a group chat"),
			send: (groupId, participants, content) =>
				write(["groupMessages"], async () => {
					const result = await client.request<{ conversationId: string }>("POST", `/groups/${seg(groupId)}/messages`, {
						body: { participants, content: { message: content.message, photoMessage: content.photoMessage, emoji: content.emoji } },
					});
					return result.conversationId;
				}),
			addParticipants: (groupId, uids) =>
				write(["groupMessages"], () =>
					client.request<void>("POST", `/groups/${seg(groupId)}/messages/participants`, { body: { uids } })
				),
		},

		notifications: {
			...notifications,
			create: (input) => write(["notifications"], () => client.request<INoti>("POST", "/notifications", { body: input })),
			update: (id, patch) =>
				write(["notifications"], async () =>
					patch.isRead === undefined
						? notifications.get(id)
						: client.request<INoti>("PATCH", `/notifications/${seg(id)}`, { body: { isRead: patch.isRead } })
				),
			remove: (id) => write(["notifications"], () => client.request<void>("DELETE", `/notifications/${seg(id)}`)),
			removeByContent: (contentId) =>
				write(["notifications"], () => client.request<void>("DELETE", "/notifications", { query: { contentId } })),
		},

		messageNotifications: {
			...messageNotifications,
			create: unsupported("Creating a message notification directly (use upsert)"),
			update: (id, patch) =>
				write(["messageNotifications"], async () =>
					patch.isRead === undefined
						? messageNotifications.get(id)
						: client.request<IMessageNoti>("PATCH", `/message-notifications/${seg(id)}`, { body: { isRead: patch.isRead } })
				),
			remove: unsupported("Deleting a message notification"),
			upsert: (conversationId, _senderId, receiverId, message) =>
				write(["messageNotifications"], async () => {
					await client.request("PUT", "/message-notifications", { body: { conversationId, receiverId, message } });
				}),
		},

		groupMessageNotifications: {
			...groupMessageNotifications,
			create: unsupported("Creating a group message notification directly (use upsert)"),
			update: (id, patch) =>
				write(["groupMessageNotifications"], async () =>
					patch.isRead === undefined
						? groupMessageNotifications.get(id)
						: client.request<IGroupMessageNoti>("PATCH", `/group-message-notifications/${seg(id)}`, { body: { isRead: patch.isRead } })
				),
			remove: unsupported("Deleting a group message notification"),
			upsert: (conversationId, _senderId, groupId, members, message) =>
				write(["groupMessageNotifications"], async () => {
					await client.request("PUT", "/group-message-notifications", { body: { conversationId, groupId, members, message } });
				}),
		},

		files: {
			upload: (name, blob) =>
				write(["files"], async () => {
					const form = new FormData();
					form.append("name", name);
					form.append("file", blob, name);
					await client.request("POST", "/files", { form });
				}),
			listUrls: () => files.list(),
			watchUrls: (listener) => files.watch({}, listener),
		},
	};
}

/** The part of a comment list the API's `PUT /posts/{id}/comments` reads. */
const commentEdits = (comments: Comment[] | undefined) => (comments ?? []).map((c) => ({ id: c.id, text: c.text }));
