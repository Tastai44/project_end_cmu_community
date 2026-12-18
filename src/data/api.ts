/**
 * Data-access contract for the whole app. UI code talks only to `api` (see ./index.ts).
 *
 * The contract is resource-oriented so a future HTTP backend (.NET) can implement it 1:1.
 * The route next to each method is the intended REST mapping. `watch*` methods stand in for
 * server push: an HTTP implementation can poll the matching GET, or use SignalR.
 *
 * Every method is async (or returns an unsubscribe function) and returns plain JSON-serialisable
 * DTOs (the types in src/interface). Timestamps are ISO-8601 strings.
 */
import { GroupMessage, Message, Conversation } from "../interface/Chat";
import { EventPost, EventReport } from "../interface/Event";
import { IGroup } from "../interface/Group";
import { IGroupMessageNoti, IMessageNoti, INoti } from "../interface/Notification";
import { Post, PostReport, ShareUser, Comment } from "../interface/PostContent";
import { User } from "../interface/User";

export type Unsubscribe = () => void;
export type Listener<T> = (value: T) => void;

/** Generic CRUD + live-query shape shared by every resource. */
export interface Resource<T, TFilter, TCreate = Omit<T, never>> {
	/** GET /{resource}?{filter} */
	list(filter?: TFilter): Promise<T[]>;
	/** GET /{resource}/{id}; resolves `undefined` on 404 */
	get(id: string): Promise<T | undefined>;
	/** Live version of `list`. Calls back once with the current result, then on every change. */
	watch(filter: TFilter, listener: Listener<T[]>): Unsubscribe;
	/** Live version of `get`. */
	watchOne(id: string, listener: Listener<T | undefined>): Unsubscribe;
	/** POST /{resource}; the server assigns the id when the input doesn't carry one. */
	create(input: TCreate): Promise<T>;
	/** PATCH /{resource}/{id} */
	update(id: string, patch: Partial<T>): Promise<T | undefined>;
	/** DELETE /{resource}/{id} */
	remove(id: string): Promise<void>;
}

// ---- Filters (query-string parameters) -------------------------------------------------

export interface UserFilter {
	uids?: string[];
	excludeUid?: string;
	/** sort=firstName_desc */
	sortByFirstNameDesc?: boolean;
}

export interface PostFilter {
	owner?: string;
	/** Posts shared with / involving this user */
	participant?: string;
	groupId?: string;
	hashTagTopic?: string;
	/** Exact match on `date` (M/D/YYYY, as stored by the UI) */
	date?: string;
	/** Inclusive date range on `date` (M/D/YYYY), compared as calendar dates */
	dateFrom?: string;
	dateTo?: string;
	/** Default sort is newest first (dateCreated desc). */
}

export interface EventFilter {
	owner?: string;
	topic?: string;
	/** Default sort is newest first (dateCreated desc); `startDate` sorts by startDate desc. */
	sort?: "created" | "startDate";
}

export interface GroupFilter {
	/** Groups the user belongs to */
	member?: string;
	hostId?: string;
}

export interface NotificationFilter {
	receiverId?: string;
	contentId?: string;
}

export interface MessageFilter {
	participant?: string;
}

export interface GroupMessageFilter {
	participant?: string;
	groupId?: string;
}

export interface MessageNotiFilter {
	receiverId?: string;
}

export interface GroupMessageNotiFilter {
	receiverId?: string;
	groupId?: string;
}

// ---- Sub-resource inputs -------------------------------------------------------------------

export interface LikeInput { likeBy: string; createdAt: string; }
export interface CommentInput { text: string; author: string; createdAt: string; }
export interface InterestInput { interestBy: string; createdAt: string; }

// ---- Resources ---------------------------------------------------------------------------

/** Who signed in, for `ensureProfile`. The HTTP API takes the id and email from the token instead. */
export interface ProfileInput { uid: string; email: string; firstName: string; lastName: string; }

export interface UsersApi extends Resource<User, UserFilter> {
	/** PUT /users/me. Creates the signed-in user's profile on first sign-in, or returns it; marks them active. */
	ensureProfile(input: ProfileInput): Promise<User>;
	/** POST /users/{uid}/friends  { friendId }. Adds the friendship on both sides. */
	addFriend(uid: string, friendId: string): Promise<void>;
	/** DELETE /users/{uid}/friends/{friendId}. Removes it on both sides. */
	removeFriend(uid: string, friendId: string): Promise<void>;
	/** PUT /users/{uid}/saved-posts/{postId}. Saves a post for that user (no-op if already saved). */
	savePost(uid: string, postId: string): Promise<void>;
	/** DELETE /users/{uid}/saved-posts/{postId} */
	unsavePost(uid: string, postId: string): Promise<void>;
}

export interface PostsApi extends Resource<Post, PostFilter> {
	/** DELETE /posts/{id}. Also removes the post's notifications and takes it out of every user's saved posts. */
	remove(postId: string): Promise<void>;
	/** POST /posts/{id}/likes */
	addLike(postId: string, like: LikeInput): Promise<void>;
	/** DELETE /posts/{id}/likes/{uid} */
	removeLike(postId: string, uid: string): Promise<void>;
	/** POST /posts/{id}/comments */
	addComment(postId: string, comment: CommentInput): Promise<void>;
	/** PUT /posts/{id}/comments (whole list; used by edit/delete comment) */
	setComments(postId: string, comments: Comment[]): Promise<void>;
	/** POST /posts/{id}/shares */
	addShare(postId: string, share: ShareUser, participantUid: string): Promise<void>;
	/** POST /posts/{id}/reports */
	addReport(postId: string, report: PostReport): Promise<void>;
}

export interface EventsApi extends Resource<EventPost, EventFilter> {
	/** DELETE /events/{id}. Also removes the event's notifications. */
	remove(eventId: string): Promise<void>;
	/** POST /events/{id}/interests */
	addInterest(eventId: string, interest: InterestInput): Promise<void>;
	/** POST /events/{id}/shares */
	addShare(eventId: string, share: ShareUser, participantUid: string): Promise<void>;
	/** POST /events/{id}/reports */
	addReport(eventId: string, report: EventReport): Promise<void>;
}

export interface GroupsApi extends Resource<IGroup, GroupFilter> {
	/** PATCH /groups/{id}. The server keeps the host in `members` even if the sent list leaves them out. */
	update(groupId: string, patch: Partial<IGroup>): Promise<IGroup | undefined>;
	/** DELETE /groups/{id}. Also removes the group's posts (and their notifications) and its group chat. */
	remove(groupId: string): Promise<void>;
	/** POST /groups/{id}/members  { uids } */
	addMembers(groupId: string, uids: string[]): Promise<void>;
	/** DELETE /groups/{id}/members/{uid}. Refused (no change) for the host. */
	removeMember(groupId: string, uid: string): Promise<void>;
}

export interface MessagesApi extends Resource<Message, MessageFilter> {
	/**
	 * POST /conversations/direct/messages
	 * Appends to the conversation between the two users (creating it if needed).
	 * Resolves the conversation id.
	 */
	send(senderId: string, receiverId: string, content: Conversation): Promise<string>;
}

export interface GroupMessagesApi extends Resource<GroupMessage, GroupMessageFilter> {
	/** POST /groups/{groupId}/messages. Resolves the conversation id. */
	send(groupId: string, participants: string[], content: Conversation): Promise<string>;
	/** POST /groups/{groupId}/messages/participants */
	addParticipants(groupId: string, uids: string[]): Promise<void>;
}

export interface NotificationsApi extends Resource<INoti, NotificationFilter> {
	/** DELETE /notifications?contentId=… */
	removeByContent(contentId: string): Promise<void>;
}

export interface MessageNotisApi extends Resource<IMessageNoti, MessageNotiFilter> {
	/** PUT /message-notifications  (one per sender→receiver pair) */
	upsert(conversationId: string, senderId: string, receiverId: string, message: string): Promise<void>;
}

export interface GroupMessageNotisApi extends Resource<IGroupMessageNoti, GroupMessageNotiFilter> {
	/** PUT /group-message-notifications  (one per sender→group pair) */
	upsert(conversationId: string, senderId: string, groupId: string, members: string[], message: string): Promise<void>;
}

export interface FilesApi {
	/** POST /files (multipart). Stores the blob under `name` (overwrites). */
	upload(name: string, blob: Blob): Promise<void>;
	/**
	 * GET /files. URLs of all stored images. Each URL contains the file name, so the UI can
	 * keep matching with `urls.find(u => u.includes(fileName))`.
	 */
	listUrls(): Promise<string[]>;
	/**
	 * GET /files, re-read when files change (poll or SignalR in the HTTP implementation).
	 * Calls `listener` once right away and again after every upload.
	 */
	watchUrls(listener: Listener<string[]>): Unsubscribe;
}

export interface DataApi {
	users: UsersApi;
	posts: PostsApi;
	events: EventsApi;
	groups: GroupsApi;
	messages: MessagesApi;
	groupMessages: GroupMessagesApi;
	notifications: NotificationsApi;
	messageNotifications: MessageNotisApi;
	groupMessageNotifications: GroupMessageNotisApi;
	files: FilesApi;
}
