
import { Box, Paper } from '@mui/material';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import TagIcon from '@mui/icons-material/Tag';
import { EventPost } from '../../interface/Event';
import { Post } from '../../interface/PostContent';
import { Item } from '../../App';
import { User } from '../../interface/User';
import MContainer from '../../components/MContainer/MContainer';
import ShareEvent from '../../components/Events/ShareEvent';
import { EmptyState, PostListSkeleton } from '../../components/ui';
import { api } from "../../data";

export default function Hashtag() {
    const { hashtag } = useParams();
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [postData, setPostData] = useState<Post[]>([]);
    const [eventData, setEventData] = useState<EventPost[]>([]);
    const [postsLoaded, setPostsLoaded] = useState(false);
    const [eventsLoaded, setEventsLoaded] = useState(false);

    useEffect(() => {
        setPostsLoaded(false);
        setEventsLoaded(false);
        const unsubscribe = api.posts.watch({ hashTagTopic: hashtag }, (queriedData) => {
                setPostData(queriedData);
                setPostsLoaded(true);
            });
        const eventUnsubscribe = api.events.watch({ topic: hashtag }, (queriedData) => {
                setEventData(queriedData);
                setEventsLoaded(true);
            });

        return () => {
            unsubscribe();
            eventUnsubscribe();
        };
    }, [hashtag]);

    useEffect(() => {
        const unsubscribe = api.users.watchOne(userInfo.uid, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [userInfo.uid]);

    const visiblePosts = postData.filter(
        (post) =>
            (post.status == "Public" ||
                (post.status == "Friend" &&
                    inFoUser.some((user) =>
                        user.friendList?.some(
                            (friend) => friend.friendId == post.owner
                        )
                    )) ||
                post.owner === userInfo.uid) &&
            post.hashTagTopic == hashtag &&
            (post.status === "Public" || post.status === "Friend")
    );
    const visibleEvents = eventData.filter((event) => event.status !== "Private");
    const loading = !postsLoaded || !eventsLoaded;
    const tag = hashtag?.startsWith("#") ? hashtag : `#${hashtag}`;

    return (
        <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Box sx={{ justifyContent: "center" }}>
                <Paper sx={{ p: 2, fontSize: "20px", textAlign: "center", mb: 1 }}>
                    {tag}
                </Paper>

                {loading ? (
                    <PostListSkeleton count={2} />
                ) : visiblePosts.length === 0 && visibleEvents.length === 0 ? (
                    <Paper>
                        <EmptyState
                            icon={<TagIcon />}
                            title={`Nothing tagged ${tag} yet`}
                            description="Posts and events that use this topic will show up here."
                        />
                    </Paper>
                ) : (
                    <>
                        <Item sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                            {visiblePosts.map((m) => (
                                <Box key={m.id}>
                                    <MContainer
                                        owner={m.owner}
                                        postId={m.id}
                                        caption={m.caption}
                                        hashTagTopic={m.hashTagTopic}
                                        status={m.status}
                                        createAt={m.createAt}
                                        emoji={m.emoji}
                                        photoPost={m.photoPost}
                                        likeNumber={m.likes.length}
                                        likes={m.likes}
                                        commentNumber={m.comments.length}
                                        groupName={m.groupName}
                                        groupId={m.groupId}
                                        shareUsers={m.shareUsers}
                                        userInfo={inFoUser}
                                        location={m.location}
                                    />
                                </Box>
                            ))}
                        </Item>

                        <Item
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 2,
                            }}
                        >
                            {visibleEvents.map((m) => (
                                <Box key={m.eventId}>
                                    <ShareEvent
                                        eventId={m.eventId}
                                        startDate={m.startDate}
                                        startTime={m.startTime}
                                        title={m.title}
                                        endDate={m.endDate}
                                        endTime={m.endTime}
                                        userId={m.owner}
                                        coverPhoto={m.coverPhoto}
                                    />
                                </Box>
                            ))}
                        </Item>
                    </>
                )}
            </Box>
        </Box>
    );
}
