/**
 * Sample data loaded into the TEMPORARY browser store the first time the app runs
 * (or after site data is cleared). Seed users can also log in when local auth is active;
 * their demo credentials are listed in SEED_ACCOUNTS.
 */
import { LocalStore } from "./store";
import { User } from "../../interface/User";
import { Post } from "../../interface/PostContent";
import { EventPost } from "../../interface/Event";
import { IGroup } from "../../interface/Group";
import { GroupMessage, Message } from "../../interface/Chat";
import { INoti } from "../../interface/Notification";

export const SEED_PASSWORD = "password123";

export const SEED_ACCOUNTS = [
	{ uid: "seed-alice", email: "alice@example.com" },
	{ uid: "seed-bob", email: "bob@example.com" },
	{ uid: "seed-chai", email: "chai@example.com" },
	{ uid: "seed-admin", email: "admin@example.com" },
];

const svg = (body: string, w = 400, h = 400) =>
	new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`], {
		type: "image/svg+xml",
	});

const avatar = (initials: string, color: string) =>
	svg(
		`<rect width="400" height="400" fill="${color}"/><text x="200" y="250" font-family="Arial, sans-serif" font-size="150" fill="#fff" text-anchor="middle">${initials}</text>`
	);

const banner = (title: string, from: string, to: string) =>
	svg(
		`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><text x="400" y="245" font-family="Arial, sans-serif" font-size="48" fill="#fff" text-anchor="middle">${title}</text>`,
		800,
		450
	);

const daysAgo = (days: number, hours = 0) => new Date(Date.now() - (days * 24 + hours) * 3600 * 1000);
const localeDate = (d: Date) => d.toLocaleDateString("en-US");
const isoDay = (offsetDays: number) => new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10);

function user(uid: string, firstName: string, lastName: string, email: string, faculty: string, extra: Partial<User> = {}): User {
	return {
		uid,
		username: firstName.toLowerCase(),
		userRole: "user",
		firstName,
		lastName,
		email,
		profilePhoto: `${uid}_avatar.svg`,
		coverPhoto: "seed_cover.svg",
		aboutMe: `Hi, I'm ${firstName}!`,
		faculty,
		instagram: "",
		year: "3",
		isActive: false,
		friendList: [],
		createdAt: daysAgo(30).toLocaleString(),
		...extra,
	};
}

function post(id: string, owner: string, caption: string, hashTagTopic: string, when: Date, extra: Partial<Post> = {}): Post {
	return {
		id,
		caption,
		hashTagTopic,
		status: "Public",
		photoPost: [],
		likes: [],
		comments: [],
		emoji: "",
		location: "",
		owner,
		shareUsers: [],
		reportPost: [],
		participants: [owner],
		createAt: when.toLocaleString(),
		date: localeDate(when),
		dateCreated: when.toISOString(),
		...extra,
	};
}

export async function seed(store: LocalStore): Promise<void> {
	const friendsSince = daysAgo(20).toLocaleString();
	const users: User[] = [
		user("seed-alice", "Alice", "Chen", "alice@example.com", "Engineering", {
			friendList: [
				{ friendId: "seed-bob", createdAt: friendsSince },
				{ friendId: "seed-chai", createdAt: friendsSince },
			],
		}),
		user("seed-bob", "Bob", "Smith", "bob@example.com", "Science", {
			friendList: [{ friendId: "seed-alice", createdAt: friendsSince }],
		}),
		user("seed-chai", "Chai", "Wong", "chai@example.com", "Fine Arts", {
			friendList: [{ friendId: "seed-alice", createdAt: friendsSince }],
		}),
		user("seed-admin", "Admin", "Demo", "admin@example.com", "Engineering", { userRole: "admin" }),
	];

	const posts: Post[] = [
		post("seed-post-1", "seed-alice", "Sunset at Ang Kaew reservoir today. Who's joining next week?", "#campuslife", daysAgo(0, 2), {
			photoPost: ["post_seed_sunset.svg"],
			location: "Angkaew reservoir",
			likes: [{ likeBy: "seed-bob", createdAt: daysAgo(0, 1).toLocaleString() }] as unknown as Post["likes"],
			comments: [
				{ id: "seed-c1", text: "Count me in!", author: "seed-bob", createdAt: daysAgo(0, 1).toLocaleString() },
				{ id: "seed-c2", text: "Beautiful photo 😍", author: "seed-chai", createdAt: daysAgo(0, 1).toLocaleString() },
			],
		}),
		post("seed-post-2", "seed-bob", "Anyone have notes from the data structures lecture?", "#study", daysAgo(1)),
		post("seed-post-3", "seed-chai", "Our art exhibition opens on Friday at the art center 🎨", "#art", daysAgo(2), {
			likes: [
				{ likeBy: "seed-alice", createdAt: daysAgo(1).toLocaleString() },
				{ likeBy: "seed-bob", createdAt: daysAgo(1).toLocaleString() },
			] as unknown as Post["likes"],
		}),
		post("seed-post-4", "seed-alice", "Friends-only: study group at my place tonight.", "#study", daysAgo(3), { status: "Friend" }),
		post("seed-post-5", "seed-bob", "Football club practice moved to 5pm.", "#football", daysAgo(0, 5), {
			groupId: "seed-group-1",
			groupName: "Football Club",
		}),
	];

	const events: EventPost[] = [
		{
			eventId: "seed-event-1",
			title: "Open Art Exhibition",
			startDate: isoDay(3),
			startTime: "10:00",
			endDate: isoDay(5),
			endTime: "18:00",
			location: "Chiang mai university art center",
			topic: "#art",
			ageRage: 18,
			details: "Student works from the Faculty of Fine Arts. Free entry.",
			status: "Public",
			coverPhoto: "event_seed_art.svg",
			interest: [{ interestBy: "seed-alice", createdAt: daysAgo(1).toLocaleString() }] as unknown as EventPost["interest"],
			shareUsers: [],
			owner: "seed-chai",
			createAt: daysAgo(2).toLocaleString(),
			dateCreated: daysAgo(2).toISOString(),
			reportEvent: [],
			participants: ["seed-chai"],
		},
	];

	const groups: IGroup[] = [
		{
			gId: "seed-group-1",
			groupName: "Football Club",
			hostId: "seed-bob",
			members: ["seed-bob", "seed-alice"],
			status: "Public",
			details: "Weekly football games on the main field.",
			coverPhoto: "group_seed_football.svg",
			createAt: daysAgo(10).toLocaleString(),
			dateCreated: daysAgo(10).toISOString(),
		},
	];

	const messages: Message[] = [
		{
			conversationId: "seed-conv-1",
			senderId: "seed-bob",
			participants: ["seed-bob", "seed-alice"],
			content: [
				{ message: "Hey Alice! Are you coming to practice?", photoMessage: [], emoji: "", senderId: "seed-bob", receiverId: "seed-alice" },
				{ message: "Yes, see you there!", photoMessage: [], emoji: "", senderId: "seed-alice", receiverId: "seed-bob" },
			],
			createAt: daysAgo(0, 3).toISOString(),
			timestamp: daysAgo(0, 3).toLocaleString(),
		},
	];

	const groupMessages: GroupMessage[] = [
		{
			conversationId: "seed-gconv-1",
			receiverId: "seed-group-1",
			participants: ["seed-bob", "seed-alice"],
			content: [{ message: "Welcome to the club chat ⚽", photoMessage: [], emoji: "", senderId: "seed-bob", receiverId: "seed-group-1" }],
			createAt: daysAgo(5).toISOString(),
			timestamp: daysAgo(5).toLocaleString(),
		},
	];

	const notifications: INoti[] = [
		{
			notiId: "seed-noti-1",
			contentId: "seed-post-1",
			actionMessage: `liked ${posts[0].caption}`,
			actionBy: "seed-bob",
			actionTo: "",
			receiverId: ["seed-alice"],
			isRead: false,
			status: "Public",
			dateCreated: daysAgo(0, 1).toLocaleString(),
			createAt: daysAgo(0, 1).toISOString(),
		},
	];

	await Promise.all([
		store.putFile("seed-alice_avatar.svg", avatar("A", "#7E57C2")),
		store.putFile("seed-bob_avatar.svg", avatar("B", "#26A69A")),
		store.putFile("seed-chai_avatar.svg", avatar("C", "#EF6C00")),
		store.putFile("seed-admin_avatar.svg", avatar("AD", "#455A64")),
		store.putFile("seed_cover.svg", banner("CMU Explore", "#5E35B1", "#1E88E5")),
		store.putFile("post_seed_sunset.svg", banner("Sunset 🌅", "#FF7043", "#7E57C2")),
		store.putFile("event_seed_art.svg", banner("Art Exhibition", "#EC407A", "#FFA726")),
		store.putFile("group_seed_football.svg", banner("Football Club", "#43A047", "#1E88E5")),
	]);

	await store.putMany("users", users.map((u) => [u.uid, u]));
	await store.putMany("posts", posts.map((p) => [p.id, p]));
	await store.putMany("events", events.map((e) => [e.eventId, e]));
	await store.putMany("groups", groups.map((g) => [g.gId, g]));
	await store.putMany("messages", messages.map((m) => [m.conversationId, m]));
	await store.putMany("groupMessages", groupMessages.map((m) => [m.conversationId, m]));
	await store.putMany("notifications", notifications.map((n) => [n.notiId, n]));
}
