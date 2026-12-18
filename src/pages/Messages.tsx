import { useEffect, useMemo, useState } from "react";
import { Box, Button, ButtonBase, InputAdornment, Modal, Paper, TextField, Typography } from "@mui/material";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { api } from "../data";
import { GroupMessage, Message } from "../interface/Chat";
import { IGroup } from "../interface/Group";
import { IGroupMessageNoti, IMessageNoti } from "../interface/Notification";
import { User } from "../interface/User";
import { EmptyState, ListSkeleton, PageHeader, UserAvatar } from "../components/ui";
import ChatBox from "../components/Chat/ChatBox";
import GroupChatBox from "../components/GroupChat/GroupChatBox";
import ChatLists from "../components/TopBar/ChatLists";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useImageUrls } from "../hooks/useImageUrls";
import { timeLabel } from "../helper/time";

interface Row {
	key: string;
	kind: "direct" | "group";
	/** The other person's uid, or the group id. */
	targetId: string;
	name: string;
	photo?: string;
	preview: string;
	at: string;
	unreadIds: string[];
}

/** Inbox: every 1:1 and group conversation you're in, newest first, with unread markers. */
export default function Messages() {
	const { uid } = useCurrentUser();
	const { urlFor } = useImageUrls();
	const [direct, setDirect] = useState<Message[]>([]);
	const [groupChats, setGroupChats] = useState<GroupMessage[]>([]);
	const [groups, setGroups] = useState<IGroup[]>([]);
	const [people, setPeople] = useState<User[]>([]);
	const [directNoti, setDirectNoti] = useState<IMessageNoti[]>([]);
	const [groupNoti, setGroupNoti] = useState<IGroupMessageNoti[]>([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [chatUser, setChatUser] = useState<string | null>(null);
	const [chatGroup, setChatGroup] = useState<string | null>(null);
	const [openNew, setOpenNew] = useState(false);

	useEffect(() => {
		if (!uid) return;
		const unsubscribers = [
			api.messages.watch({ participant: uid }, (list) => {
				setDirect(list);
				setLoading(false);
			}),
			api.groupMessages.watch({ participant: uid }, setGroupChats),
			api.groups.watch({ member: uid }, setGroups),
			api.messageNotifications.watch({ receiverId: uid }, setDirectNoti),
			api.groupMessageNotifications.watch({ receiverId: uid }, setGroupNoti),
		];
		return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
	}, [uid]);

	const otherIds = useMemo(
		() => Array.from(new Set(direct.flatMap((message) => message.participants).filter((id) => id !== uid))).sort().join(","),
		[direct, uid]
	);
	useEffect(() => {
		if (!otherIds) {
			setPeople([]);
			return;
		}
		return api.users.watch({ uids: otherIds.split(",") }, setPeople);
	}, [otherIds]);

	const rows = useMemo<Row[]>(() => {
		const preview = (content: { message: string; photoMessage: string[]; senderId: string }[]) => {
			const last = content[content.length - 1];
			if (!last) return "";
			const text = last.message || (last.photoMessage.length > 0 ? "Sent a photo" : "Sent an emoji");
			return last.senderId === uid ? `You: ${text}` : text;
		};
		const directRows: Row[] = direct.map((message) => {
			const otherId = message.participants.find((id) => id !== uid) ?? "";
			const other = people.find((person) => person.uid === otherId);
			return {
				key: `d-${message.conversationId}`,
				kind: "direct",
				targetId: otherId,
				name: other ? `${other.firstName} ${other.lastName}` : "Unknown user",
				photo: other?.profilePhoto,
				preview: preview(message.content),
				at: message.createAt,
				unreadIds: directNoti.filter((noti) => !noti.isRead && noti.senderId !== uid && noti.conversationId === message.conversationId).map((noti) => noti.notiId),
			};
		});
		const groupRows: Row[] = groupChats.flatMap((message) => {
			const group = groups.find((item) => item.gId === message.receiverId);
			if (!group) return [];
			return [{
				key: `g-${message.conversationId}`,
				kind: "group" as const,
				targetId: group.gId,
				name: group.groupName,
				photo: group.coverPhoto,
				preview: preview(message.content),
				at: message.createAt,
				unreadIds: groupNoti.filter((noti) => !noti.isRead && noti.senderId !== uid && noti.groupId === group.gId).map((noti) => noti.notiId),
			}];
		});
		return [...directRows, ...groupRows].sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));
	}, [direct, groupChats, groups, people, directNoti, groupNoti, uid]);

	const query = search.trim().toLowerCase();
	const shown = rows.filter((row) => !query || row.name.toLowerCase().includes(query));

	const open = (row: Row) => {
		row.unreadIds.forEach((notiId) => {
			const update = row.kind === "direct" ? api.messageNotifications.update(notiId, { isRead: true }) : api.groupMessageNotifications.update(notiId, { isRead: true });
			update.catch((error) => console.error(error));
		});
		if (row.kind === "direct") setChatUser(row.targetId);
		else setChatGroup(row.targetId);
	};

	return (
		<Box>
			<Modal open={chatUser !== null} onClose={() => setChatUser(null)} aria-label="Chat">
				<Box>{chatUser && <ChatBox uId={chatUser} handleClose={() => setChatUser(null)} />}</Box>
			</Modal>
			<Modal open={chatGroup !== null} onClose={() => setChatGroup(null)} aria-label="Group chat">
				<Box>{chatGroup && <GroupChatBox groupId={chatGroup} handleClose={() => setChatGroup(null)} />}</Box>
			</Modal>
			<ChatLists openChatList={openNew} handleCloseChatList={() => setOpenNew(false)} />

			<PageHeader
				icon={<ChatBubbleOutlineIcon />}
				title="Messages"
				subtitle="Your chats with friends and groups"
				actions={
					<Button variant="contained" startIcon={<EditOutlinedIcon />} onClick={() => setOpenNew(true)}>
						New message
					</Button>
				}
			/>
			<Paper sx={{ p: { xs: 1, sm: 1.5 } }}>
				{rows.length > 0 && (
					<TextField
						fullWidth
						size="small"
						placeholder="Search chats"
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						inputProps={{ "aria-label": "Search chats" }}
						InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
						sx={{ mb: 1 }}
					/>
				)}
				{loading || !uid ? (
					<ListSkeleton rows={4} />
				) : rows.length === 0 ? (
					<EmptyState
						icon={<ChatBubbleOutlineIcon />}
						title="No conversations yet"
						description="Start a chat with a friend or one of your groups."
						action={<Button variant="contained" onClick={() => setOpenNew(true)}>New message</Button>}
					/>
				) : shown.length === 0 ? (
					<EmptyState compact icon={<SearchIcon />} title={`No chats match "${search.trim()}"`} />
				) : (
					<Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
						{shown.map((row) => {
							const time = timeLabel(row.at);
							const unread = row.unreadIds.length > 0;
							return (
								<li key={row.key}>
									<ButtonBase
										onClick={() => open(row)}
										aria-label={`${unread ? "Unread: " : ""}${row.kind === "group" ? "Group " : ""}${row.name}. ${row.preview}. ${time.full}`}
										sx={{ width: "100%", display: "flex", gap: 1.5, alignItems: "center", textAlign: "left", p: 1, borderRadius: 2, "&:hover": { bgcolor: "var(--app-surface-hover)" } }}
									>
										{row.kind === "group" ? (
											<Box sx={{ width: 56, height: 56, borderRadius: 2, flexShrink: 0, bgcolor: "var(--app-primary-soft)", backgroundImage: urlFor(row.photo) ? `url("${urlFor(row.photo)}")` : "none", backgroundSize: "cover", backgroundPosition: "center" }} />
										) : (
											<UserAvatar name={row.name} photo={row.photo} size={56} />
										)}
										<Box sx={{ flexGrow: 1, minWidth: 0 }}>
											<Typography sx={{ fontWeight: unread ? 700 : 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.name}</Typography>
											<Typography variant="body2" sx={{ color: unread ? "text.primary" : "text.secondary", fontWeight: unread ? 600 : 400, display: "flex", gap: 0.5, minWidth: 0 }}>
												<Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.preview}</Box>
												<Box component="span" aria-hidden="true">·</Box>
												<Box component="time" dateTime={row.at} title={time.full} sx={{ flexShrink: 0 }}>{time.short}</Box>
											</Typography>
										</Box>
										{unread && <Box aria-hidden="true" sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: "primary.main", flexShrink: 0 }} />}
									</ButtonBase>
								</li>
							);
						})}
					</Box>
				)}
			</Paper>
		</Box>
	);
}
