import { ChangeEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { Box, Button, ButtonBase, Divider, List, ListItem, Modal, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import UserCard from "./UserCard";
import { User } from "../../interface/User";
import { IGroup } from "../../interface/Group";
import { Post } from "../../interface/PostContent";
import { EventPost } from "../../interface/Event";
import ChatBox from "../Chat/ChatBox";
import GroupChatBox from "../GroupChat/GroupChatBox";
import SearchBar from "../../helper/SearchBar";
import { api } from "../../data";
import { containsText, hashtagPath } from "../../helper/textMatch";
import { handleAddFriend } from "../Functions/AddUnFriend";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { UserAvatar } from "../ui";

/** Local calendar date as YYYY-MM-DD (the format events store their dates in). */
function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function SidebarSection({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
    return (
        <Box component="section" aria-label={title} sx={{ pb: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 1, pt: 1.5, pb: 0.5 }}>
                <Typography variant="h6" component="h2" color="text.secondary">
                    {title}
                </Typography>
                {action}
            </Box>
            {children}
            <Divider sx={{ mt: 1, mx: 1 }} />
        </Box>
    );
}

function SeeAll({ to }: { to: string }) {
    return (
        <Button component={RouterLink} to={to} size="small" sx={{ minWidth: 0, px: 1 }}>
            See all
        </Button>
    );
}

/** Link row used by the widgets: picture, title, secondary line, optional trailing control. */
function WidgetRow({ to, picture, title, secondary, trailing }: { to: string; picture: ReactNode; title: string; secondary?: string; trailing?: ReactNode }) {
    return (
        <ListItem disablePadding sx={{ gap: 1, pr: 1 }}>
            <ButtonBase
                component={RouterLink}
                to={to}
                sx={{
                    flex: 1,
                    minWidth: 0,
                    justifyContent: "flex-start",
                    gap: 1.5,
                    px: 1,
                    py: 0.75,
                    borderRadius: 2,
                    textAlign: "left",
                    "&:hover": { bgcolor: "var(--app-surface-hover)" },
                }}
            >
                {picture}
                <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle1" noWrap>{title}</Typography>
                    {secondary && <Typography variant="body2" color="text.secondary" noWrap>{secondary}</Typography>}
                </Box>
            </ButtonBase>
            {trailing}
        </ListItem>
    );
}

const chipSx = (selected: boolean) => ({
    px: 1.5,
    minWidth: 0,
    borderRadius: "999px",
    color: selected ? "var(--app-primary-text)" : "text.secondary",
    bgcolor: selected ? "var(--app-primary-soft)" : "transparent",
    "&:hover": { bgcolor: selected ? "var(--app-primary-soft)" : "var(--app-surface-hover)" },
});

/**
 * Right column of the feed layout (md and up): upcoming events, people you may know, trending
 * communities, contacts (opens a chat), group chats and suggested groups. All built from real data.
 */
export default function RightContainer() {
    const { user: me, uid } = useCurrentUser();
    const [otherMembers, setOtherMembers] = useState<User[]>([]);
    const [groupData, setGroupData] = useState<IGroup[]>([]);
    const [posts, setPosts] = useState<Post[]>([]);
    const [events, setEvents] = useState<EventPost[]>([]);
    const [userId, setUserId] = useState("");
    const [groupId, setGroupId] = useState("");
    const [openChat, setOpenChat] = useState(false);
    const [openGroupChat, setOpenGroupChat] = useState(false);
    const [onlineOnly, setOnlineOnly] = useState(false);
    const [searchValue, setValue] = useState("");
    const [searchGroupValue, setGroupValue] = useState("");

    useEffect(() => {
        if (!uid) return;
        const unsubscribers = [
            api.users.watch({ excludeUid: uid, sortByFirstNameDesc: true }, setOtherMembers),
            api.groups.watch({}, setGroupData),
            api.posts.watch({}, setPosts),
            api.events.watch({ sort: "startDate" }, setEvents),
        ];
        return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
    }, [uid]);

    const friendIds = useMemo(() => new Set(me?.friendList?.map((friend) => friend.friendId) ?? []), [me]);

    const upcomingEvents = useMemo(() => {
        const today = todayIso();
        return events.filter((event) => event.status !== "Private" && (event.endDate || event.startDate) >= today).slice(0, 2);
    }, [events]);

    const peopleYouMayKnow = useMemo(
        () =>
            otherMembers
                .filter((member) => !friendIds.has(member.uid))
                .map((member) => ({
                    member,
                    mutual: member.friendList?.filter((friend) => friendIds.has(friend.friendId)).length ?? 0,
                }))
                .sort((a, b) => b.mutual - a.mutual)
                .slice(0, 3),
        [otherMembers, friendIds]
    );

    const trending = useMemo(() => {
        const counts = new Map<string, number>();
        posts
            .filter(
                (post) =>
                    post.hashTagTopic &&
                    (post.status === "Public" || (post.status === "Friend" && (friendIds.has(post.owner) || post.owner === uid)))
            )
            .forEach((post) => counts.set(post.hashTagTopic, (counts.get(post.hashTagTopic) ?? 0) + 1));
        return Array.from(counts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
    }, [posts, friendIds, uid]);

    const isMine = (group: IGroup) => group.hostId === uid || group.members.some((member) => member === uid);
    const myGroups = groupData.filter((group) => isMine(group) && (!searchGroupValue || containsText(group.groupName, searchGroupValue)));
    const suggestedGroups = groupData.filter((group) => group.status === "Public" && !isMine(group)).slice(0, 3);

    const contacts = otherMembers.filter(
        (other) =>
            friendIds.has(other.uid) &&
            (!onlineOnly || other.isActive) &&
            (!searchValue || containsText(`${other.firstName} ${other.lastName}`, searchValue))
    );

    const handleOpenChat = (id: string) => {
        setOpenChat(true);
        setUserId(id);
    };
    const handleCloseChat = () => setOpenChat(false);

    const handleOpenGroupChat = (id: string) => {
        setOpenGroupChat(true);
        setGroupId(id);
    };
    const handleCloseGroupChat = () => setOpenGroupChat(false);

    return (
        <Box sx={{ width: "100%" }}>
            <Modal open={openChat} onClose={handleCloseChat} aria-label="Chat">
                <Box>
                    <ChatBox uId={userId} handleClose={handleCloseChat} />
                </Box>
            </Modal>
            <Modal open={openGroupChat} onClose={handleCloseGroupChat} aria-label="Group chat">
                <Box>
                    <GroupChatBox groupId={groupId} handleClose={handleCloseGroupChat} />
                </Box>
            </Modal>

            {upcomingEvents.length > 0 && (
                <SidebarSection title="Upcoming events" action={<SeeAll to="/events" />}>
                    <List disablePadding>
                        {upcomingEvents.map((event) => {
                            const date = new Date(`${event.startDate}T00:00`);
                            const valid = !Number.isNaN(date.getTime());
                            return (
                                <WidgetRow
                                    key={event.eventId}
                                    to={`/eventsDetail/${event.eventId}`}
                                    title={event.title}
                                    secondary={[event.startDate, event.startTime].filter(Boolean).join(" · ")}
                                    picture={
                                        <Box
                                            aria-hidden
                                            sx={{
                                                width: 40,
                                                height: 40,
                                                flexShrink: 0,
                                                borderRadius: 2,
                                                bgcolor: "var(--app-primary-soft)",
                                                color: "var(--app-primary-text)",
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                lineHeight: 1,
                                            }}
                                        >
                                            <Typography sx={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>
                                                {valid ? date.toLocaleDateString("en-US", { month: "short" }) : ""}
                                            </Typography>
                                            <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{valid ? date.getDate() : "?"}</Typography>
                                        </Box>
                                    }
                                />
                            );
                        })}
                    </List>
                </SidebarSection>
            )}

            {peopleYouMayKnow.length > 0 && (
                <SidebarSection title="People you may know" action={<SeeAll to="/members" />}>
                    <List disablePadding>
                        {peopleYouMayKnow.map(({ member, mutual }) => {
                            const name = `${member.firstName} ${member.lastName}`;
                            return (
                                <WidgetRow
                                    key={member.uid}
                                    to={`/profileBlog/${member.uid}`}
                                    title={name}
                                    secondary={mutual > 0 ? `${mutual} mutual friend${mutual > 1 ? "s" : ""}` : member.faculty || undefined}
                                    picture={<UserAvatar name={name} photo={member.profilePhoto} size={40} />}
                                    trailing={
                                        <Button
                                            size="small"
                                            variant="contained"
                                            aria-label={`Add ${name} as a friend`}
                                            onClick={() => uid && handleAddFriend(member.uid, uid)}
                                            sx={{ flexShrink: 0 }}
                                        >
                                            Add
                                        </Button>
                                    }
                                />
                            );
                        })}
                    </List>
                </SidebarSection>
            )}

            {trending.length > 0 && (
                <SidebarSection title="Trending communities" action={<SeeAll to="/topics" />}>
                    <List disablePadding>
                        {trending.map(([tag, count]) => (
                            <WidgetRow
                                key={tag}
                                to={hashtagPath(tag)}
                                title={tag.startsWith("#") ? tag : `#${tag}`}
                                secondary={`${count} post${count > 1 ? "s" : ""}`}
                                picture={
                                    <Box
                                        aria-hidden
                                        sx={{
                                            width: 40,
                                            height: 40,
                                            flexShrink: 0,
                                            borderRadius: 2,
                                            bgcolor: "var(--app-surface-strong)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            fontWeight: 700,
                                            fontSize: 18,
                                        }}
                                    >
                                        #
                                    </Box>
                                }
                            />
                        ))}
                    </List>
                </SidebarSection>
            )}

            <SidebarSection title="Contacts">
                <Box sx={{ px: 0 }}>
                    <SearchBar label="Search contacts" searchValue={searchValue} handleSearch={(e: ChangeEvent<HTMLInputElement>) => setValue(e.target.value)} backgroupColor="var(--app-surface)" />
                </Box>
                <Box role="group" aria-label="Filter contacts" sx={{ display: "flex", gap: 1, px: 1, pb: 0.5 }}>
                    <Button size="small" aria-pressed={!onlineOnly} onClick={() => setOnlineOnly(false)} sx={chipSx(!onlineOnly)}>
                        All
                    </Button>
                    <Button size="small" aria-pressed={onlineOnly} onClick={() => setOnlineOnly(true)} sx={chipSx(onlineOnly)}>
                        Online
                    </Button>
                </Box>
                {contacts.length > 0 ? (
                    <Box sx={{ maxHeight: 280, overflow: "auto" }}>
                        {contacts.map((friend) => (
                            <ButtonBase
                                key={friend.uid}
                                onClick={() => handleOpenChat(friend.uid)}
                                aria-label={`Chat with ${friend.firstName} ${friend.lastName}`}
                                sx={{ display: "block", width: "100%", textAlign: "left", borderRadius: 2 }}
                            >
                                <UserCard userId={friend.uid} />
                            </ButtonBase>
                        ))}
                    </Box>
                ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ px: 1, py: 1 }}>
                        {friendIds.size === 0
                            ? "No friends yet. Find people in Members."
                            : searchValue || onlineOnly
                                ? "No matching contacts."
                                : "No contacts to show."}
                    </Typography>
                )}
            </SidebarSection>

            <SidebarSection title="Group chats">
                <SearchBar label="Search group chats" searchValue={searchGroupValue} handleSearch={(e: ChangeEvent<HTMLInputElement>) => setGroupValue(e.target.value)} backgroupColor="var(--app-surface)" />
                {myGroups.length > 0 ? (
                    <Box sx={{ maxHeight: 220, overflow: "auto" }}>
                        {myGroups.map((group) => (
                            <ButtonBase
                                key={group.gId}
                                onClick={() => handleOpenGroupChat(group.gId)}
                                aria-label={`Open ${group.groupName} chat`}
                                sx={{ display: "block", width: "100%", textAlign: "left", borderRadius: 2 }}
                            >
                                <UserCard username={group.groupName} profilePhoto={group.coverPhoto} members={group.members} />
                            </ButtonBase>
                        ))}
                    </Box>
                ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ px: 1, py: 1 }}>
                        {searchGroupValue ? "No matching groups." : "Join or create a group to chat with its members."}
                    </Typography>
                )}
            </SidebarSection>

            {suggestedGroups.length > 0 && (
                <SidebarSection title="Suggested groups" action={<SeeAll to="/groups" />}>
                    <List disablePadding>
                        {suggestedGroups.map((group) => (
                            <WidgetRow
                                key={group.gId}
                                to={`/groupDetail/${group.gId}`}
                                title={group.groupName}
                                secondary={`${group.members.length} member${group.members.length === 1 ? "" : "s"}`}
                                picture={<UserAvatar name={group.groupName} photo={group.coverPhoto} size={40} variant="rounded" />}
                            />
                        ))}
                    </List>
                </SidebarSection>
            )}
        </Box>
    );
}
