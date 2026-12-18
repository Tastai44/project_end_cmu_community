import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import { Box, Button, ButtonBase, Chip, InputAdornment, Paper, Stack, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import TagIcon from "@mui/icons-material/Tag";
import { api } from "../data";
import { Post } from "../interface/PostContent";
import { User } from "../interface/User";
import { IGroup } from "../interface/Group";
import { EventPost } from "../interface/Event";
import { EmptyState, ListSkeleton, SectionCard, UserAvatar } from "../components/ui";
import MContainer from "../components/MContainer/MContainer";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useImageUrls } from "../hooks/useImageUrls";
import { canSeePost } from "../helper/visibility";
import { hashtagPath } from "../helper/textMatch";

type Tab = "all" | "people" | "posts" | "groups" | "events" | "hashtags";
const TABS: { key: Tab; label: string }[] = [
	{ key: "all", label: "All" },
	{ key: "people", label: "People" },
	{ key: "posts", label: "Posts" },
	{ key: "groups", label: "Groups" },
	{ key: "events", label: "Events" },
	{ key: "hashtags", label: "Hashtags" },
];
/** How many of each kind the "All" tab shows before "See all". */
const PREVIEW = 3;

function ResultRow({ to, media, title, subtitle }: { to: string; media: ReactNode; title: ReactNode; subtitle?: ReactNode }) {
	return (
		<ButtonBase component={RouterLink} to={to} sx={{ width: "100%", display: "flex", justifyContent: "flex-start", gap: 1.5, p: 1, borderRadius: 2, textAlign: "left", "&:hover": { bgcolor: "var(--app-surface-hover)" } }}>
			{media}
			<Box sx={{ minWidth: 0 }}>
				<Typography sx={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</Typography>
				{subtitle && <Typography variant="body2" color="text.secondary" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{subtitle}</Typography>}
			</Box>
		</ButtonBase>
	);
}

function Thumb({ url, children }: { url?: string; children?: ReactNode }) {
	return (
		<Box sx={{ width: 48, height: 48, borderRadius: 2, flexShrink: 0, display: "grid", placeItems: "center", color: "primary.main", bgcolor: "var(--app-primary-soft)", backgroundImage: url ? `url("${url}")` : "none", backgroundSize: "cover", backgroundPosition: "center" }}>
			{!url && children}
		</Box>
	);
}

/** Search across people, posts, groups, events and hashtags. The query lives in `?q=`. */
export default function Search() {
	const [params, setParams] = useSearchParams();
	const q = params.get("q") ?? "";
	const [tab, setTab] = useState<Tab>("all");
	const [draft, setDraft] = useState(q);
	const { user: viewer, uid } = useCurrentUser();
	const { urlFor } = useImageUrls();
	const [users, setUsers] = useState<User[]>([]);
	const [posts, setPosts] = useState<Post[]>([]);
	const [groups, setGroups] = useState<IGroup[]>([]);
	const [events, setEvents] = useState<EventPost[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => setDraft(q), [q]);

	useEffect(() => {
		const unsubscribers = [
			api.users.watch({}, setUsers),
			api.posts.watch({}, (list) => {
				setPosts(list);
				setLoading(false);
			}),
			api.groups.watch({}, setGroups),
			api.events.watch({}, setEvents),
		];
		return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
	}, []);

	const query = q.trim().toLowerCase().replace(/^#/, "");
	const results = useMemo(() => {
		if (!query) return { people: [], posts: [], groups: [], events: [], hashtags: [] as string[] };
		const has = (...texts: (string | undefined)[]) => texts.some((text) => (text ?? "").toLowerCase().includes(query));
		const visiblePosts = posts.filter((post) => canSeePost(post, viewer));
		return {
			people: users.filter((user) => has(`${user.firstName} ${user.lastName}`, user.username, user.faculty)),
			posts: visiblePosts.filter((post) => has(post.caption, post.hashTagTopic, post.location)),
			groups: groups.filter((group) => has(group.groupName, group.details) && (group.status === "Public" || group.hostId === uid || group.members.includes(uid ?? ""))),
			events: events.filter((event) => event.status !== "Private" && has(event.title, event.topic, event.location, event.details)),
			hashtags: Array.from(new Set(visiblePosts.map((post) => post.hashTagTopic).filter((tag) => tag && has(tag)))),
		};
	}, [query, users, posts, groups, events, viewer, uid]);

	const counts: Record<Tab, number> = {
		all: results.people.length + results.posts.length + results.groups.length + results.events.length + results.hashtags.length,
		people: results.people.length,
		posts: results.posts.length,
		groups: results.groups.length,
		events: results.events.length,
		hashtags: results.hashtags.length,
	};
	const limit = (n: number) => (tab === "all" ? Math.min(n, PREVIEW) : n);
	const show = (key: Tab) => (tab === "all" || tab === key) && counts[key] > 0;
	const seeAll = (key: Tab) =>
		tab === "all" && counts[key] > PREVIEW ? <Button size="small" onClick={() => setTab(key)}>See all</Button> : undefined;

	const submit = (event: FormEvent) => {
		event.preventDefault();
		const next = draft.trim();
		setParams(next ? { q: next } : {});
		setTab("all");
	};

	return (
		<Stack spacing={2}>
			<Paper component="form" role="search" onSubmit={submit} sx={{ p: 2 }}>
				<Typography variant="h1" sx={{ fontSize: 24, mb: 1.5 }}>Search</Typography>
				<TextField
					fullWidth
					autoFocus={!q}
					placeholder="Search people, posts, groups, events and hashtags"
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					inputProps={{ "aria-label": "Search", enterKeyHint: "search" }}
					InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
				/>
				{query && (
					<Stack direction="row" spacing={1} useFlexGap sx={{ mt: 1.5, flexWrap: "wrap" }} role="group" aria-label="Filter results">
						{TABS.map((item) => (
							<Chip
								key={item.key}
								label={item.key === "all" ? item.label : `${item.label} (${counts[item.key]})`}
								color={tab === item.key ? "primary" : "default"}
								variant={tab === item.key ? "filled" : "outlined"}
								onClick={() => setTab(item.key)}
								aria-pressed={tab === item.key}
							/>
						))}
					</Stack>
				)}
			</Paper>

			{!query ? (
				<Paper>
					<EmptyState icon={<SearchIcon />} title="Search CMU Explore" description="Find people, posts, groups, events and hashtags." />
				</Paper>
			) : loading ? (
				<Paper sx={{ p: 2 }}><ListSkeleton rows={4} /></Paper>
			) : (tab === "all" ? counts.all : counts[tab]) === 0 ? (
				<Paper>
					<EmptyState icon={<SearchIcon />} title={`No results for "${q.trim()}"`} description="Check the spelling or try a shorter word." />
				</Paper>
			) : (
				<>
					{show("people") && (
						<SectionCard title="People" action={seeAll("people")}>
							{results.people.slice(0, limit(results.people.length)).map((person) => {
								const name = `${person.firstName} ${person.lastName}`;
								const isFriend = viewer?.friendList?.some((friend) => friend.friendId === person.uid);
								return (
									<ResultRow
										key={person.uid}
										to={`/profileBlog/${person.uid}`}
										media={<UserAvatar name={name} photo={person.profilePhoto} size={48} />}
										title={name}
										subtitle={[person.uid === uid ? "You" : isFriend ? "Friend" : "", person.faculty].filter(Boolean).join(" · ")}
									/>
								);
							})}
						</SectionCard>
					)}
					{show("groups") && (
						<SectionCard title="Groups" action={seeAll("groups")}>
							{results.groups.slice(0, limit(results.groups.length)).map((group) => (
								<ResultRow
									key={group.gId}
									to={`/groupDetail/${group.gId}`}
									media={<Thumb url={urlFor(group.coverPhoto)} />}
									title={group.groupName}
									subtitle={`${group.status} group · ${group.members.length} ${group.members.length === 1 ? "member" : "members"}`}
								/>
							))}
						</SectionCard>
					)}
					{show("events") && (
						<SectionCard title="Events" action={seeAll("events")}>
							{results.events.slice(0, limit(results.events.length)).map((event) => (
								<ResultRow
									key={event.eventId}
									to={`/eventsDetail/${event.eventId}`}
									media={<Thumb url={urlFor(event.coverPhoto)} />}
									title={event.title}
									subtitle={[event.startDate, event.location].filter(Boolean).join(" · ")}
								/>
							))}
						</SectionCard>
					)}
					{show("hashtags") && (
						<SectionCard title="Hashtags" action={seeAll("hashtags")}>
							{results.hashtags.slice(0, limit(results.hashtags.length)).map((tag) => (
								<ResultRow
									key={tag}
									to={hashtagPath(tag)}
									media={<Thumb><TagIcon /></Thumb>}
									title={tag.startsWith("#") ? tag : `#${tag}`}
									subtitle={`${posts.filter((post) => post.hashTagTopic === tag && canSeePost(post, viewer)).length} posts`}
								/>
							))}
						</SectionCard>
					)}
					{show("posts") && (
						<Box component="section" aria-label="Posts">
							<Paper sx={{ px: 2, py: 1.5, mb: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
								<Typography variant="h2" sx={{ fontSize: 18 }}>Posts</Typography>
								{seeAll("posts")}
							</Paper>
							<Stack spacing={2}>
								{results.posts.slice(0, limit(results.posts.length)).map((post) => (
									<MContainer
										key={post.id}
										owner={post.owner}
										groupName={post.groupName}
										groupId={post.groupId}
										postId={post.id}
										caption={post.caption}
										hashTagTopic={post.hashTagTopic}
										status={post.status}
										createAt={post.createAt}
										dateCreated={post.dateCreated}
										emoji={post.emoji}
										photoPost={post.photoPost}
										likeNumber={post.likes.length}
										likes={post.likes}
										commentNumber={post.comments.length}
										shareUsers={post.shareUsers}
										userInfo={viewer ? [viewer] : []}
										location={post.location}
									/>
								))}
							</Stack>
						</Box>
					)}
				</>
			)}
		</Stack>
	);
}
