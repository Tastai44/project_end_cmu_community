import { useState, useEffect, MouseEvent } from "react";
import { Avatar, Button, Divider, ImageList, ImageListItem, Menu, Typography, MenuItem, IconButton, Modal, Box, Paper, styled } from "@mui/material";

import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";

import LockIcon from "@mui/icons-material/Lock";
import GroupIcon from "@mui/icons-material/Group";
import PublicIcon from "@mui/icons-material/Public";
import emojiData from "emoji-datasource-facebook";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import Content from "./Content";
import EditPost from "./EditPost";
import LocationOnIcon from "@mui/icons-material/LocationOn";

import { Like, ShareUser } from "../../interface/PostContent";
import { styleBoxPop } from "../../utils/styleBox";
import { User } from "../../interface/User";
import { NavLink } from "react-router-dom";
import PopupAlert from "../PopupAlert";
import ReportCard from "../Report/ReportCard";
import ShareCard from "./ShareCard";
import { createNoti } from "../Functions/NotificationFunction";
import { api } from "../../data";
import AskPopup from "../AskPopup";
import { hashtagPath } from "../../helper/textMatch";

const actionSx = {
    flex: 1,
    color: "text.secondary",
    fontSize: 15,
    py: 0.75,
    "&:hover": { bgcolor: "var(--app-surface-hover)" },
};

const countLinkSx = {
    border: 0,
    p: 0,
    bgcolor: "transparent",
    color: "inherit",
    font: "inherit",
    cursor: "pointer",
    "&:hover": { textDecoration: "underline" },
};

export const Item = styled(Paper)(({ theme }) => ({
    backgroundColor: theme.palette.background.paper,
    ...theme.typography.body2,
    padding: theme.spacing(1),
    textAlign: "center",
    color: theme.palette.text.secondary,
}));

interface Idata {
    caption: string;
    hashTagTopic: string;
    status: string;
    createAt?: string;
    photoPost: string[];
    emoji?: string;
    likeNumber: number;
    postId: string;
    commentNumber: number;
    likes: Like[];
    shareUsers: ShareUser[];
    owner: string;
    groupName?: string;
    groupId?: string;
    location?: string;
    userInfo: User[];
}

export default function MContainer(props: Idata) {
    const [openAskDelete, setOpenAskDelete] = useState(false);
    const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
    const [openPost, setOpenPost] = useState(false);
    const [openEditPost, setOpenEditPost] = useState(false);
    const [openReportPost, setOpenReportPost] = useState(false);
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const isLike = props.likes.some((f) => f.likeBy === userInfo.uid);
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [openShare, setOpenShare] = useState(false);
    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const [refreshImage, setRefreshImage] = useState(0);

    useEffect(() => {
        const unsubscribe = api.users.watchOne(props.owner, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [props.owner]);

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
    }, [refreshImage]);

    const convertEmojiCodeToName = (emojiCode: string): string | undefined => {
        const emoji = emojiData.find((data) => data.unified === emojiCode);
        return emoji ? emoji.name : undefined;
    };

    const handleOpenUserMenu = (event: MouseEvent<HTMLElement>) => {
        setAnchorElUser(event.currentTarget);
    };
    const handleCloseUserMenu = () => {
        setAnchorElUser(null);
    };

    const handletOpenPost = () => setOpenPost(true);
    const handleClosePost = () => {
        setOpenPost(false);
    };

    const handletOpenEditPost = () => {
        setOpenEditPost(true);
        handleCloseUserMenu();
    };
    const handleCloseEditPost = () => setOpenEditPost(false);

    const handletOpenReport = () => {
        setOpenReportPost(true);
        handleCloseUserMenu();
    };
    const handleCloseReport = () => setOpenReportPost(false);

    const handleDeleteNoti = async (pId: string) => {
        try {
            await api.notifications.removeByContent(pId);
			console.log("Delete noti successfully");
        } catch (error) {
            console.error("Error handling delete notification: ", error);
        }
    };

    const handleDelete = (pId: string) => {
        api.posts.get(pId)
            .then((docSnap) => {
                if (docSnap && docSnap.owner === userInfo.uid) {
                    api.posts.remove(pId)
                        .then(() => {
                            PopupAlert("Post deleted successfully", "success");
                            handleDeleteNoti(pId);
                        })
                        .catch((error) => {
                            console.error("Error deleting post: ", error);
                        });
                } else {
                    PopupAlert(
                        "You don't have permission to delete this post",
                        "warning"
                    );
                    console.log("You don't have permission to delete this post");
                }
            })
            .catch((error) => {
                console.error("Error fetching post: ", error);
            });
    };

    const increaseLike = async () => {
        const updateLike = {
            likeBy: userInfo.uid,
            createdAt: new Date().toLocaleString(),
        };
        try {
            await api.posts.addLike(props.postId, updateLike);
            createNoti(
                props.postId, `liked ${props.caption}`, userInfo.uid, props.status,
                [
                    props.owner
                ]
            );
        } catch (err) {
            console.error("Like error: ", err);
        }
    };

    const decreaseLike = async (id: string) => {
        try {
            await api.posts.removeLike(id, userInfo.uid);
        } catch (error) {
            console.error("Error dislike:", error);
        }
    };

    const handleOpenShare = () => setOpenShare(true);
    const handleCloseShare = () => setOpenShare(false);

    return (
        <Box>
            <Modal open={openAskDelete} onClose={() => setOpenAskDelete(false)}>
                <Box>
                    <AskPopup
                        handleCloseAsk={() => setOpenAskDelete(false)}
                        handleDelete={() => {
                            setOpenAskDelete(false);
                            handleDelete(props.postId);
                        }}
                    />
                </Box>
            </Modal>
            {inFoUser.map((u) => (
                <Box key={u.uid}>
                    <Modal
                        open={openPost}
                        onClose={handleClosePost}
                        aria-labelledby="modal-modal-title"
                        aria-describedby="modal-modal-description"
                    >
                        <Box>
                            <Paper sx={styleBoxPop}>
                                <Content
                                    postId={props.postId}
                                    userId={userInfo.uid}
                                    handleClosePost={handleClosePost}
                                    likes={props.likes}
                                    owner={props.owner}
                                    location={props.location}
                                    friendList={u.friendList}
                                    caption={props.caption}
                                    imageUrls={imageUrls}
                                    handleRefreshImage={() => setRefreshImage(pre => pre + 1)}
                                />
                            </Paper>
                        </Box>
                    </Modal>

                    <Modal
                        open={openEditPost}
                        onClose={handleCloseEditPost}
                        aria-labelledby="modal-modal-title"
                        aria-describedby="modal-modal-description"
                    >
                        <Box>
                            <EditPost
                                handleCloseEditPost={handleCloseEditPost}
                                oldStatus={props.status}
                                caption={props.caption}
                                hashTagTopic={props.hashTagTopic}
                                oldPhoto={props.photoPost}
                                oldEmoji={props.emoji !== undefined ? props.emoji : ""}
                                postId={props.postId}
                                location={props.location}
                                imageUrls={imageUrls}
                                handleRefreshImage={() => setRefreshImage(pre => pre + 1)}
                            />
                        </Box>
                    </Modal>

                    <Modal
                        open={openReportPost}
                        onClose={handleCloseReport}
                        aria-labelledby="modal-modal-title"
                        aria-describedby="modal-modal-description"
                    >
                        <Box>
                            <ReportCard
                                handleCloseReport={handleCloseReport}
                                postId={props.postId}
                            />
                        </Box>
                    </Modal>

                    <Paper sx={{ width: "100%", pt: 1.5, overflow: "hidden" }}>
                        {/* Header */}
                        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, px: 2 }}>
                            <NavLink to={`/profileBlog/${u.uid}`}>
                                <Avatar
                                    src={imageUrls.find(item => item.includes(u.profilePhoto ?? ""))}
                                    sx={{ width: 40, height: 40 }}
                                />
                            </NavLink>
                            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                <Box sx={{ fontSize: 15, color: "text.primary", lineHeight: 1.33 }}>
                                    <NavLink to={`/profileBlog/${u.uid}`} style={{ fontWeight: 600 }}>
                                        {`${u.firstName} ${u.lastName}`}
                                    </NavLink>
                                    {props.groupName && (
                                        <>
                                            {" "}
                                            <Box component="span" sx={{ color: "text.secondary" }}>▸</Box>{" "}
                                            <NavLink to={`/groupDetail/${props.groupId}`} style={{ fontWeight: 600 }}>
                                                {props.groupName}
                                            </NavLink>
                                        </>
                                    )}
                                    {props.emoji && (
                                        <>
                                            {" "}
                                            is feeling{" "}
                                            {String.fromCodePoint(
                                                parseInt(props.emoji, 16)
                                            )}{" "}
                                            {convertEmojiCodeToName(
                                                props.emoji
                                            )?.toLocaleLowerCase()}
                                        </>
                                    )}
                                </Box>
                                <Typography
                                    component="div"
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        flexWrap: "wrap",
                                        gap: 0.5,
                                        fontSize: 13,
                                        color: "text.secondary",
                                        "& svg": { fontSize: 14 },
                                    }}
                                >
                                    {props.createAt}
                                    <span aria-hidden>·</span>
                                    {props.status === "Private" && <LockIcon titleAccess="Private" />}
                                    {props.status === "Friend" && <GroupIcon titleAccess="Friends" />}
                                    {props.status === "Public" && <PublicIcon titleAccess="Public" />}
                                    {props.location && (
                                        <>
                                            <span aria-hidden>·</span>
                                            <LocationOnIcon sx={{ color: "error.main" }} />
                                            <NavLink
                                                to={`https://www.google.com/search?q=${props.location} Chiang Mai University`}
                                                target="_blank"
                                                style={{ color: "inherit" }}
                                            >
                                                {props.location}
                                            </NavLink>
                                        </>
                                    )}
                                </Typography>
                            </Box>
                            <Box>
                                <IconButton onClick={handleOpenUserMenu} aria-label="Post options" sx={{ color: "text.secondary" }}>
                                    <MoreHorizIcon />
                                </IconButton>
                                        <Menu
                                            sx={{ mt: "30px" }}
                                            id="menu-appbar"
                                            anchorEl={anchorElUser}
                                            anchorOrigin={{
                                                vertical: "top",
                                                horizontal: "right",
                                            }}
                                            keepMounted
                                            transformOrigin={{
                                                vertical: "top",
                                                horizontal: "right",
                                            }}
                                            open={Boolean(anchorElUser)}
                                            onClose={handleCloseUserMenu}
                                        >
                                            <MenuItem
                                                disabled={props.owner !== userInfo.uid}
                                                onClick={handletOpenEditPost}
                                            >
                                                <Typography
                                                    textAlign="center"
                                                    sx={{
                                                        display: "flex",
                                                        gap: 1,
                                                        alignItems: "start",
                                                        fontSize: "15px",
                                                    }}
                                                >
                                                    <BorderColorOutlinedIcon /> Edit
                                                </Typography>
                                            </MenuItem>
                                            <MenuItem
                                                disabled={props.owner !== userInfo.uid}
                                                onClick={() => { handleCloseUserMenu(); setOpenAskDelete(true); }}
                                            >
                                                <Typography
                                                    textAlign="center"
                                                    sx={{
                                                        display: "flex",
                                                        gap: 1,
                                                        alignItems: "start",
                                                        fontSize: "15px",
                                                    }}
                                                >
                                                    <DeleteOutlineOutlinedIcon /> Delete
                                                </Typography>
                                            </MenuItem>

                                            <MenuItem onClick={handletOpenReport}>
                                                <Typography
                                                    textAlign="center"
                                                    sx={{
                                                        display: "flex",
                                                        gap: 1,
                                                        alignItems: "start",
                                                        fontSize: "15px",
                                                    }}
                                                >
                                                    <FlagOutlinedIcon /> Report
                                                </Typography>
                                            </MenuItem>
                                        </Menu>
                            </Box>
                        </Box>

                        {/* Caption */}
                        <Box sx={{ px: 2, pt: 1, pb: 1.5 }}>
                            <Typography
                                sx={{
                                    fontSize: 15,
                                    color: "text.primary",
                                    whiteSpace: "pre-wrap",
                                    wordWrap: "break-word",
                                }}
                            >
                                {props.caption}
                            </Typography>
                            <NavLink to={hashtagPath(props.hashTagTopic)}>
                                <Typography sx={{ fontSize: 15, fontWeight: 600, color: "primary.main", wordWrap: "break-word" }}>
                                    {props.hashTagTopic.startsWith("#")
                                        ? props.hashTagTopic
                                        : `#${props.hashTagTopic}`}
                                </Typography>
                            </NavLink>
                        </Box>

                        {/* Photos */}
                        {props.photoPost.length == 1 ? (
                            <Box onClick={handletOpenPost} sx={{ cursor: "pointer", bgcolor: "var(--app-surface)" }}>
                                <img
                                    src={imageUrls.find((item) => item.includes(props.photoPost[0]))}
                                    alt="Post photo"
                                    loading="lazy"
                                    style={{ display: "block", width: "100%", maxHeight: 600, objectFit: "cover" }}
                                />
                            </Box>
                        ) : props.photoPost.length > 1 && (
                            <ImageList
                                variant="masonry"
                                cols={2}
                                gap={2}
                                onClick={handletOpenPost}
                                sx={{ m: 0 }}
                            >
                                {props.photoPost.map((image, index) => (
                                    <ImageListItem key={index} sx={{ cursor: "pointer" }}>
                                        <img
                                            src={imageUrls.find((item) => item.includes(image))}
                                            alt={`Post photo ${index + 1}`}
                                            loading="lazy"
                                        />
                                    </ImageListItem>
                                ))}
                            </ImageList>
                        )}

                        {/* Counts */}
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2, py: 1.25, fontSize: 15, color: "text.secondary" }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                                {props.likeNumber > 0 && (
                                    <Box sx={{ width: 18, height: 18, borderRadius: "50%", bgcolor: "primary.main", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <ThumbUpIcon sx={{ fontSize: 11 }} />
                                    </Box>
                                )}
                                {props.likeNumber > 0 ? props.likeNumber : ""}
                            </Box>
                            <Box sx={{ display: "flex", gap: 1.5 }}>
                                <Box component="button" type="button" onClick={handletOpenPost} sx={countLinkSx}>
                                    {props.commentNumber} {props.commentNumber === 1 ? "comment" : "comments"}
                                </Box>
                                <Box component="span">
                                    {props.shareUsers.length} {props.shareUsers.length === 1 ? "share" : "shares"}
                                </Box>
                            </Box>
                        </Box>

                        {/* Actions */}
                        <Divider sx={{ mx: 2 }} />
                        <Box sx={{ display: "flex", gap: 0.5, px: 1, py: 0.5 }}>
                            <Button
                                aria-label="Like"
                                aria-pressed={isLike}
                                startIcon={isLike ? <ThumbUpIcon /> : <ThumbUpOutlinedIcon />}
                                sx={{ ...actionSx, color: isLike ? "primary.main" : "text.secondary" }}
                                onClick={
                                    isLike
                                        ? () => decreaseLike(props.postId)
                                        : () => increaseLike()
                                }
                            >
                                Like
                            </Button>
                            <Button onClick={handletOpenPost} startIcon={<ChatBubbleOutlineIcon />} sx={actionSx}>
                                Comment
                            </Button>
                            <Button onClick={handleOpenShare} startIcon={<ShareOutlinedIcon />} sx={actionSx}>
                                Share
                            </Button>
                        </Box>
                        <Divider sx={{ mx: 2 }} />

                        {/* Comment shortcut */}
                        {props.userInfo.map((user) => (
                            <Box key={user.uid} sx={{ display: "flex", alignItems: "center", gap: 1, px: 2, py: 1 }}>
                                <ShareCard
                                    openShare={openShare}
                                    handleCloseShare={handleCloseShare}
                                    friendList={user.friendList ?? []}
                                    postId={props.postId}
                                    postCaption={props.caption ?? ""}
                                    imageUrls={imageUrls}
                                    owner={props.owner}
                                />
                                <Avatar
                                    alt="User"
                                    src={imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))}
                                    sx={{ width: 32, height: 32 }}
                                />
                                <Box
                                    component="button"
                                    type="button"
                                    onClick={handletOpenPost}
                                    sx={{
                                        flexGrow: 1,
                                        height: 36,
                                        px: 1.5,
                                        border: 0,
                                        borderRadius: "999px",
                                        textAlign: "left",
                                        font: "inherit",
                                        fontSize: 15,
                                        cursor: "pointer",
                                        color: "text.secondary",
                                        bgcolor: "var(--app-surface)",
                                        "&:hover": { bgcolor: "var(--app-surface-strong)" },
                                    }}
                                >
                                    Write a comment…
                                </Box>
                            </Box>
                        ))}
                    </Paper>
                </Box>
            ))}
        </Box>
    );
}
