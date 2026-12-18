import { useState, useEffect } from "react";
import { Box, Chip, Paper, Stack } from "@mui/material";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import { EmptyState } from "../../components/ui";
import Host from "../../components/Events/Host";
import Members from "../../components/Groups/Members";
import CoverPhoto from "../../components/Groups/CoverPhoto";
import MContainer from "../../components/MContainer/MContainer";
import AboutGroup from "../../components/Groups/AboutGroup";
import { useParams } from "react-router-dom";
import { IGroup } from "../../interface/Group";
import { User } from "../../interface/User";
import PostGroupForm from "../../components/Groups/PostGroupForm";
import { Post } from "../../interface/PostContent";
import Content from "../../components/Report/Content";
import ShareContent from "../Profile/ShareContent";
import { api } from "../../data";
import NotAvailable from "../../components/NotAvailable";

export default function GroupDetails() {
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const { groupId } = useParams();
    const [groupData, setGroupData] = useState<IGroup[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [type, setType] = useState("General");
    const [postData, setPostData] = useState<Post[]>([]);
    const [shareGroupPost, setShareGroupPost] = useState<Post[]>([]);
    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const [reFreshImage, setReFreshImage] = useState(0);

    useEffect(() => {
        const unsubscribe = api.groups.watchOne(groupId ?? "", (item) => {
			const queriedData = item ? [item] : [];
                
                setGroupData(queriedData);
                
                setLoaded(true);
            });
        return () => {
            unsubscribe();
        };
    }, [groupId]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const queriedData = await api.users.get(userInfo.uid);
				setInFoUser(queriedData ? [queriedData] : []);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };
        fetchData();
    }, [userInfo.uid]);

    useEffect(() => {
        const unsubscribe = api.posts.watch({ groupId: groupId }, (queriedData) => {
                setPostData(queriedData);
            });
        return () => {
            unsubscribe();
        };
    }, [groupId]);

    useEffect(() => {
        const unsubscribe = api.posts.watch({ participant: groupId }, (queriedData) => {
                setShareGroupPost(queriedData);
            });
        return () => {
            unsubscribe();
        };
    }, [groupId]);

    useEffect(() => {
        const fetchImages = async () => {
            try {
                const urls = await api.files.listUrls();
                setImageUrls(urls);
            } catch (error) {
                console.error('Error fetching images:', error);
            }
        };
        fetchImages();
    }, [reFreshImage]);


    const isHost = groupData.some((group) => group.hostId == userInfo.uid);

    if (loaded && groupData.length === 0) {
        return <NotAvailable kind="group" backTo="/groups" backLabel="Go to Groups" />;
    }

    return (
        <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 0, md: 2 }, pb: 3 }}>
            {groupData.map((g) => {
                const shared = shareGroupPost.filter((f) => f.shareUsers.some((share) => share.shareTo == g.gId && share.status == "Group"));
                const reported = postData.filter((item) => item.reportPost.length !== 0 && item.status == "Private" && isHost);
                const tabs = [
                    { key: "General", label: "Posts" },
                    { key: "Share", label: shared.length ? `Shared (${shared.length})` : "Shared" },
                    ...(isHost ? [{ key: "Report", label: reported.length ? `Reported (${reported.length})` : "Reported" }] : []),
                ];
                return (
                    <Box key={g.gId}>
                        <CoverPhoto
                            gId={g.gId}
                            host={g.hostId}
                            coverPhoto={g.coverPhoto}
                            createAt={g.createAt}
                            title={g.groupName}
                            members={g.members}
                            details={g.details}
                            status={g.status}
                            imageUrls={imageUrls}
                            handleReFreshImage={() => setReFreshImage(pre => pre + 1)}
                        />
                        <Box
                            sx={{
                                mt: 2,
                                px: { xs: 1, md: 0 },
                                display: "grid",
                                gap: 2,
                                alignItems: "start",
                                gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2fr) minmax(0, 3fr)" },
                            }}
                        >
                            <Stack spacing={2} sx={{ order: { xs: 2, md: 1 }, position: { md: "sticky" }, top: { md: 72 } }}>
                                <AboutGroup details={g.details} status={g.status} createAt={g.createAt} />
                                <Host hostId={g.hostId} />
                                <Members hostId={g.hostId} members={g.members} gId={g.gId} />
                            </Stack>
                            <Stack spacing={2} sx={{ order: { xs: 1, md: 2 }, minWidth: 0 }}>
                                <Paper sx={{ p: 1.5 }}>
                                    <PostGroupForm
                                        inFoUser={inFoUser}
                                        groupName={g.groupName}
                                        groupId={g.gId}
                                        groupStatus={g.status}
                                        imageUrls={imageUrls}
                                    />
                                </Paper>
                                <Paper sx={{ px: 2, py: 1.5, display: "flex", gap: 1, flexWrap: "wrap" }} role="group" aria-label="Show">
                                    {tabs.map((tab) => (
                                        <Chip
                                            key={tab.key}
                                            label={tab.label}
                                            color={type === tab.key ? "primary" : "default"}
                                            variant={type === tab.key ? "filled" : "outlined"}
                                            onClick={() => setType(tab.key)}
                                            aria-pressed={type === tab.key}
                                        />
                                    ))}
                                </Paper>
                                {type == "General" ? (
                                    postData.length === 0 ? (
                                        <Paper><EmptyState icon={<ArticleOutlinedIcon />} title="No posts yet" description="Start the conversation with the box above." /></Paper>
                                    ) : (
                                        postData.map((m) => (
                            <MContainer
                                key={m.id}
                                owner={m.owner}
                                postId={m.id}
                                caption={m.caption}
                                hashTagTopic={m.hashTagTopic}
                                status={m.status}
                                createAt={m.createAt}
                                dateCreated={m.dateCreated}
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
                                        ))
                                    )
                                ) : type == "Share" ? (
                                    shared.length === 0 ? (
                                        <Paper><EmptyState icon={<ShareOutlinedIcon />} title="Nothing shared here yet" description="Posts that members share to this group will show up here." /></Paper>
                                    ) : (
                                        shared.map((m) => (
                                            <Paper key={m.id} sx={{ overflow: "hidden" }}>
                                                <ShareContent
                                                    userId={g.gId}
                                                    postId={m.id}
                                                    shareUsers={m.shareUsers.filter((share) => share.status == "Group" && share.shareBy == m.shareUsers.find((item) => item.shareBy)?.shareBy)}
                                                />
                                                <Box sx={{ px: { xs: 0, sm: 1 }, pb: { xs: 0, sm: 1 }, "& > *": { boxShadow: "none" } }}>
                            <MContainer
                                owner={m.owner}
                                postId={m.id}
                                caption={m.caption}
                                hashTagTopic={m.hashTagTopic}
                                status={m.status}
                                createAt={m.createAt}
                                dateCreated={m.dateCreated}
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
                                            </Paper>
                                        ))
                                    )
                                ) : reported.length === 0 ? (
                                    <Paper><EmptyState icon={<FlagOutlinedIcon />} title="No reported posts" description="Posts members report in this group will show up here for you to review." /></Paper>
                                ) : (
                                    reported.map((post) => (
                                        <Content
                                            key={post.id}
                                            owner={post.owner}
                                            postId={post.id}
                                            caption={post.caption}
                                            hashTagTopic={post.hashTagTopic}
                                            status={post.status}
                                            createAt={post.createAt}
                                            emoji={post.emoji}
                                            photoPost={post.photoPost}
                                            groupName={post.groupName}
                                            groupId={post.groupId}
                                            reportNumber={post.reportPost.length}
                                            reFreshInfo={0}
                                            reportPost={post.reportPost}
                                            imageUrls={imageUrls}
                                        />
                                    ))
                                )}
                            </Stack>
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
}
