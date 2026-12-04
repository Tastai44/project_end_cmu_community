
import { Box, Paper } from '@mui/material';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { EventPost } from '../../interface/Event';
import { Post } from '../../interface/PostContent';
import { Item } from '../../App';
import { User } from '../../interface/User';
import MContainer from '../../components/MContainer/MContainer';
import ShareEvent from '../../components/Events/ShareEvent';
import Loading from '../../components/Loading';
import { api } from "../../data";

export default function Hashtag() {
    const { hashtag } = useParams();
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [postData, setPostData] = useState<Post[]>([]);
    const [eventData, setEventData] = useState<EventPost[]>([]);
    const [openLoading, setOpenLoading] = useState(false);

    useEffect(() => {
        setOpenLoading(true);
        const unsubscribe = api.posts.watch({ hashTagTopic: hashtag }, (queriedData) => {
                setPostData(queriedData);
            });
        const eventUnsubscribe = api.events.watch({ topic: hashtag }, (queriedData) => {
                const queriedEventData = queriedData;
                setEventData(queriedEventData);
                setOpenLoading(false);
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

    return (
        <>
            <Loading
                openLoading={openLoading}
            />
            <Box sx={{ display: "flex", flexDirection: "column" }}>
                <Box sx={{ justifyContent: "center" }}>
                    <Paper sx={{ p: 2, fontSize: "20px", textAlign: "center", borderRadius: "10px", mb: 1 }}>
                        {hashtag?.startsWith("#")
                            ? hashtag
                            : `#${hashtag}`}
                    </Paper>

                    <Item sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        {postData
                            .filter(
                                (post) =>
                                    (post.status == "Public" ||
                                        (post.status == "Friend" &&
                                            inFoUser.some((user) =>
                                                user.friendList?.some(
                                                    (friend) => friend.friendId == post.owner
                                                )
                                            )) ||
                                        post.owner === userInfo.uid) && post.hashTagTopic == hashtag
                            )
                            .map((m) => (
                                <Box key={m.id}>
                                    {(m.status === "Public" || m.status === "Friend") && (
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
                                    )}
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
                        {eventData.filter((event) => event.status !== "Private")
                            .map((m) => (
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
                </Box>
            </Box>
        </>
    );
}
