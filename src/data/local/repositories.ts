/**
 * TEMPORARY implementation of DataApi on top of the browser LocalStore.
 * Replace this module with an HTTP implementation (same DataApi interface) when the backend exists.
 */
import {
	DataApi,
	Listener,
	Resource,
	Unsubscribe,
	UserFilter,
	PostFilter,
	EventFilter,
	GroupFilter,
	NotificationFilter,
	MessageFilter,
	GroupMessageFilter,
	MessageNotiFilter,
	GroupMessageNotiFilter,
} from "../api";
import { LocalStore, TableName } from "./store";
import { User } from "../../interface/User";
import { Post } from "../../interface/PostContent";
import { EventPost } from "../../interface/Event";
import { IGroup } from "../../interface/Group";
import { INoti, IMessageNoti, IGroupMessageNoti } from "../../interface/Notification";
import { Message, GroupMessage } from "../../interface/Chat";

import { newId } from "../ids";

export { newId };

const nowIso = () => new Date().toISOString();
/** Parses the UI's M/D/YYYY dates (or ISO) to a comparable timestamp; NaN-safe. */
const dayOf = (value: string | undefined) => {
	const time = new Date(value ?? "").getTime();
	return Number.isNaN(time) ? -Infinity : time;
};
const byDesc = <T>(key: (item: T) => string | undefined) => (a: T, b: T) =>
	(key(b) ?? "").localeCompare(key(a) ?? "");

interface TableConfig<T, F> {
	table: TableName;
	/** Field that holds the id on the DTO */
	idField: keyof T & string;
	match: (item: T, filter: F) => boolean;
	sort?: (filter: F) => ((a: T, b: T) => number) | undefined;
	/** Fill server-side defaults on create */
	prepare?: (input: T) => T;
}

function createResource<T extends object, F>(store: LocalStore, config: TableConfig<T, F>): Resource<T, F, T> {
	const query = (filter: F): T[] => {
		const items = store.all<T>(config.table).filter((item) => config.match(item, filter));
		const sorter = config.sort?.(filter);
		return sorter ? items.sort(sorter) : items;
	};
	const later = (fn: () => void) => queueMicrotask(fn);

	return {
		async list(filter) {
			return query((filter ?? {}) as F);
		},
		async get(id) {
			return store.find<T>(config.table, id);
		},
		watch(filter: F, listener: Listener<T[]>): Unsubscribe {
			let active = true;
			const run = () => active && listener(query(filter));
			later(run);
			const unsubscribe = store.subscribe(config.table, run);
			return () => {
				active = false;
				unsubscribe();
			};
		},
		watchOne(id: string, listener: Listener<T | undefined>): Unsubscribe {
			let active = true;
			const run = () => active && listener(store.find<T>(config.table, id));
			later(run);
			const unsubscribe = store.subscribe(config.table, run);
			return () => {
				active = false;
				unsubscribe();
			};
		},
		async create(input) {
			const given = (input as Record<string, unknown>)[config.idField];
			const id = typeof given === "string" && given !== "" ? given : newId();
			const item = { ...(config.prepare ? config.prepare(input) : input), [config.idField]: id } as T;
			return store.put(config.table, id, item);
		},
		async update(id, patch) {
			const current = store.find<T>(config.table, id);
			if (!current) return undefined;
			return store.put(config.table, id, { ...current, ...patch, [config.idField]: id });
		},
		async remove(id) {
			await store.delete(config.table, id);
		},
	};
}

/** Read-modify-write helper for sub-resource operations. */
async function mutate<T extends object>(store: LocalStore, table: TableName, id: string, fn: (item: T) => void) {
	const item = store.find<T>(table, id);
	if (!item) throw new Error(`${table}/${id} not found`);
	fn(item);
	await store.put(table, id, item);
}

const addUnique = (list: string[] | undefined, values: string[]) =>
	Array.from(new Set([...(list ?? []), ...values]));

export function createLocalApi(store: LocalStore): DataApi {
	const users = createResource<User, UserFilter>(store, {
		table: "users",
		idField: "uid",
		match: (u, f) => (!f.uids || f.uids.includes(u.uid)) && (!f.excludeUid || u.uid !== f.excludeUid),
		sort: (f) => (f.sortByFirstNameDesc ? byDesc<User>((u) => u.firstName) : undefined),
		prepare: (u) => ({ friendList: [], createdAt: new Date().toLocaleString(), ...u }),
	});

	const posts = createResource<Post, PostFilter>(store, {
		table: "posts",
		idField: "id",
		match: (p, f) =>
			(!f.owner || p.owner === f.owner) &&
			(!f.participant || (p.participants ?? []).includes(f.participant)) &&
			(!f.groupId || p.groupId === f.groupId) &&
			(!f.hashTagTopic || p.hashTagTopic === f.hashTagTopic) &&
			(!f.date || p.date === f.date) &&
			(!f.dateFrom || dayOf(p.date) >= dayOf(f.dateFrom)) &&
			(!f.dateTo || dayOf(p.date) <= dayOf(f.dateTo)),
		sort: () => byDesc<Post>((p) => p.dateCreated),
		prepare: (p) => ({ dateCreated: nowIso(), ...p }),
	});

	const events = createResource<EventPost, EventFilter>(store, {
		table: "events",
		idField: "eventId",
		match: (e, f) => (!f.owner || e.owner === f.owner) && (!f.topic || e.topic === f.topic),
		sort: (f) =>
			f.sort === "startDate" ? byDesc<EventPost>((e) => e.startDate) : byDesc<EventPost>((e) => e.dateCreated),
		prepare: (e) => ({ dateCreated: nowIso(), ...e }),
	});

	const groups = createResource<IGroup, GroupFilter>(store, {
		table: "groups",
		idField: "gId",
		match: (g, f) => (!f.member || g.members.includes(f.member)) && (!f.hostId || g.hostId === f.hostId),
		sort: () => byDesc<IGroup>((g) => g.dateCreated),
		prepare: (g) => ({ dateCreated: nowIso(), ...g }),
	});

	const notifications = createResource<INoti, NotificationFilter>(store, {
		table: "notifications",
		idField: "notiId",
		match: (n, f) =>
			(!f.receiverId || (n.receiverId ?? []).includes(f.receiverId)) && (!f.contentId || n.contentId === f.contentId),
		sort: () => byDesc<INoti>((n) => n.createAt),
		prepare: (n) => ({ ...n, createAt: nowIso() }),
	});

	const messages = createResource<Message, MessageFilter>(store, {
		table: "messages",
		idField: "conversationId",
		match: (m, f) => !f.participant || m.participants.includes(f.participant),
	});

	const groupMessages = createResource<GroupMessage, GroupMessageFilter>(store, {
		table: "groupMessages",
		idField: "conversationId",
		match: (m, f) =>
			(!f.participant || m.participants.includes(f.participant)) && (!f.groupId || m.receiverId === f.groupId),
	});

	const messageNotifications = createResource<IMessageNoti, MessageNotiFilter>(store, {
		table: "messageNotifications",
		idField: "notiId",
		match: (n, f) => !f.receiverId || n.receiverId === f.receiverId,
		sort: () => byDesc<IMessageNoti>((n) => n.createAt),
	});

	const groupMessageNotifications = createResource<IGroupMessageNoti, GroupMessageNotiFilter>(store, {
		table: "groupMessageNotifications",
		idField: "notiId",
		match: (n, f) =>
			(!f.receiverId || n.receiverId.includes(f.receiverId)) && (!f.groupId || n.groupId === f.groupId),
		sort: () => byDesc<IGroupMessageNoti>((n) => n.createAt),
	});

	/** Server-side cascade: notifications that point at deleted content. */
	const removeNotificationsFor = async (contentId: string) => {
		for (const n of store.all<INoti>("notifications").filter((n) => n.contentId === contentId)) {
			await store.delete("notifications", n.notiId);
		}
	};

	return {
		users: {
			...users,
			/** PUT /users/me: creates the profile on first sign-in (the frontend's defaults) and marks the user active. */
			async ensureProfile(input) {
				const existing = store.find<User>("users", input.uid);
				if (existing) return (await users.update(input.uid, { isActive: true })) ?? existing;
				return users.create({
					uid: input.uid,
					username: "",
					email: input.email,
					firstName: input.firstName,
					lastName: input.lastName,
					faculty: "None",
					aboutMe: "",
					instagram: "",
					year: "",
					friendList: [],
					userRole: "user",
					isActive: true,
					createdAt: new Date().toLocaleString(),
					profilePhoto: "default.png",
					coverPhoto: "default.png",
				});
			},
			async addFriend(uid, friendId) {
				const createdAt = new Date().toLocaleString();
				for (const [a, b] of [[uid, friendId], [friendId, uid]]) {
					await mutate<User>(store, "users", a, (u) => {
						const list = u.friendList ?? [];
						if (!list.some((f) => f.friendId === b)) u.friendList = [...list, { friendId: b, createdAt }];
					});
				}
			},
			async removeFriend(uid, friendId) {
				for (const [a, b] of [[uid, friendId], [friendId, uid]]) {
					await mutate<User>(store, "users", a, (u) => {
						u.friendList = (u.friendList ?? []).filter((f) => f.friendId !== b);
					});
				}
			},
			async savePost(uid, postId) {
				await mutate<User>(store, "users", uid, (u) => {
					const list = u.savedPosts ?? [];
					if (!list.some((s) => s.postId === postId)) u.savedPosts = [...list, { postId, savedAt: new Date().toISOString() }];
				});
			},
			async unsavePost(uid, postId) {
				await mutate<User>(store, "users", uid, (u) => {
					u.savedPosts = (u.savedPosts ?? []).filter((s) => s.postId !== postId);
				});
			},
		},
		posts: {
			...posts,
			/** DELETE /posts/{id}: also removes the post's notifications and takes it out of saved posts. */
			async remove(postId) {
				await removeNotificationsFor(postId);
				for (const u of store.all<User>("users").filter((u) => u.savedPosts?.some((s) => s.postId === postId))) {
					await mutate<User>(store, "users", u.uid, (user) => {
						user.savedPosts = (user.savedPosts ?? []).filter((s) => s.postId !== postId);
					});
				}
				await posts.remove(postId);
			},
			async addLike(postId, like) {
				await mutate<Post>(store, "posts", postId, (p) => {
					if (!p.likes.some((l) => l.likeBy === like.likeBy)) p.likes = [...p.likes, like as unknown as Post["likes"][number]];
				});
			},
			async removeLike(postId, uid) {
				await mutate<Post>(store, "posts", postId, (p) => {
					p.likes = p.likes.filter((l) => l.likeBy !== uid);
				});
			},
			async addComment(postId, comment) {
				await mutate<Post>(store, "posts", postId, (p) => {
					p.comments = [...p.comments, { id: newId(), ...comment }];
				});
			},
			async setComments(postId, comments) {
				await mutate<Post>(store, "posts", postId, (p) => {
					p.comments = comments;
				});
			},
			async addShare(postId, share, participantUid) {
				await mutate<Post>(store, "posts", postId, (p) => {
					p.shareUsers = [...(p.shareUsers ?? []), share];
					p.participants = addUnique(p.participants, [participantUid]);
				});
			},
			async addReport(postId, report) {
				await mutate<Post>(store, "posts", postId, (p) => {
					p.reportPost = [...(p.reportPost ?? []), report];
				});
			},
		},
		events: {
			...events,
			/** DELETE /events/{id}: also removes the event's notifications. */
			async remove(eventId) {
				await removeNotificationsFor(eventId);
				await events.remove(eventId);
			},
			async addInterest(eventId, interest) {
				await mutate<EventPost>(store, "events", eventId, (e) => {
					if (!e.interest.some((i) => i.interestBy === interest.interestBy))
						e.interest = [...e.interest, interest as unknown as EventPost["interest"][number]];
				});
			},
			async addShare(eventId, share, participantUid) {
				await mutate<EventPost>(store, "events", eventId, (e) => {
					e.shareUsers = [...(e.shareUsers ?? []), share];
					e.participants = addUnique(e.participants, [participantUid]);
				});
			},
			async addReport(eventId, report) {
				await mutate<EventPost>(store, "events", eventId, (e) => {
					e.reportEvent = [...(e.reportEvent ?? []), report];
				});
			},
		},
		groups: {
			...groups,
			/** PATCH /groups/{id}: the host always stays a member, whatever member list is sent. */
			async update(groupId, patch) {
				if (patch.members) {
					const hostId = patch.hostId ?? store.find<IGroup>("groups", groupId)?.hostId;
					if (hostId && !patch.members.includes(hostId)) patch = { ...patch, members: [hostId, ...patch.members] };
				}
				return groups.update(groupId, patch);
			},
			/** DELETE /groups/{id}: the server removes the group's posts, their notifications and the group chat. */
			async remove(groupId) {
				for (const post of store.all<Post>("posts").filter((p) => p.groupId === groupId)) {
					await removeNotificationsFor(post.id);
					await store.delete("posts", post.id);
				}
				for (const chat of store.all<GroupMessage>("groupMessages").filter((m) => m.receiverId === groupId)) {
					await store.delete("groupMessages", chat.conversationId);
				}
				for (const n of store.all<IGroupMessageNoti>("groupMessageNotifications").filter((n) => n.groupId === groupId)) {
					await store.delete("groupMessageNotifications", n.notiId);
				}
				await groups.remove(groupId);
			},
			async addMembers(groupId, uids) {
				await mutate<IGroup>(store, "groups", groupId, (g) => {
					g.members = addUnique(g.members, uids);
				});
			},
			async removeMember(groupId, uid) {
				await mutate<IGroup>(store, "groups", groupId, (g) => {
					// The host can't be removed (a group always has its host as a member).
					g.members = g.members.filter((m) => m !== uid || m === g.hostId);
				});
			},
		},
		messages: {
			...messages,
			async send(senderId, receiverId, content) {
				const existing = store
					.all<Message>("messages")
					.find((m) => m.participants.includes(senderId) && m.participants.includes(receiverId));
				if (existing) {
					await mutate<Message>(store, "messages", existing.conversationId, (m) => {
						m.content = [...m.content, content];
						m.createAt = nowIso();
						m.timestamp = new Date().toLocaleString();
					});
					return existing.conversationId;
				}
				const created = await messages.create({
					conversationId: "",
					senderId,
					content: [content],
					participants: [senderId, receiverId],
					createAt: nowIso(),
					timestamp: new Date().toLocaleString(),
				});
				return created.conversationId;
			},
		},
		groupMessages: {
			...groupMessages,
			async send(groupId, participants, content) {
				const existing = store.all<GroupMessage>("groupMessages").find((m) => m.receiverId === groupId);
				if (existing) {
					await mutate<GroupMessage>(store, "groupMessages", existing.conversationId, (m) => {
						m.content = [...m.content, content];
						m.participants = addUnique(m.participants, participants);
					});
					return existing.conversationId;
				}
				const created = await groupMessages.create({
					conversationId: "",
					receiverId: groupId,
					content: [content],
					participants,
					createAt: nowIso(),
					timestamp: new Date().toLocaleString(),
				});
				return created.conversationId;
			},
			async addParticipants(groupId, uids) {
				const existing = store.all<GroupMessage>("groupMessages").find((m) => m.receiverId === groupId);
				if (existing) {
					await mutate<GroupMessage>(store, "groupMessages", existing.conversationId, (m) => {
						m.participants = addUnique(m.participants, uids);
					});
				}
			},
		},
		notifications: {
			...notifications,
			async removeByContent(contentId) {
				for (const n of store.all<INoti>("notifications").filter((n) => n.contentId === contentId)) {
					await store.delete("notifications", n.notiId);
				}
			},
		},
		messageNotifications: {
			...messageNotifications,
			async upsert(conversationId, senderId, receiverId, message) {
				const existing = store
					.all<IMessageNoti>("messageNotifications")
					.find((n) => n.receiverId === receiverId && n.senderId === senderId);
				if (existing) {
					await messageNotifications.update(existing.notiId, {
						isRead: false,
						message,
						dateCreated: new Date().toLocaleString(),
						createAt: nowIso(),
					});
				} else {
					await messageNotifications.create({
						notiId: "",
						conversationId,
						message,
						senderId,
						receiverId,
						isRead: false,
						dateCreated: new Date().toLocaleString(),
						createAt: nowIso(),
					});
				}
			},
		},
		groupMessageNotifications: {
			...groupMessageNotifications,
			async upsert(conversationId, senderId, groupId, members, message) {
				const existing = store
					.all<IGroupMessageNoti>("groupMessageNotifications")
					.find((n) => n.groupId === groupId && n.senderId === senderId);
				if (existing) {
					await groupMessageNotifications.update(existing.notiId, {
						isRead: false,
						message,
						receiverId: members,
						dateCreated: new Date().toLocaleString(),
						createAt: nowIso(),
					});
				} else {
					await groupMessageNotifications.create({
						notiId: "",
						conversationId,
						message,
						senderId,
						groupId,
						receiverId: members,
						isRead: false,
						dateCreated: new Date().toLocaleString(),
						createAt: nowIso(),
					});
				}
			},
		},
		files: {
			async upload(name, blob) {
				await store.putFile(name, blob);
			},
			async listUrls() {
				return store.fileUrlList();
			},
			watchUrls(listener) {
				let active = true;
				const run = () => active && listener(store.fileUrlList());
				queueMicrotask(run);
				const unsubscribe = store.subscribeFiles(run);
				return () => {
					active = false;
					unsubscribe();
				};
			},
		},
	};
}
