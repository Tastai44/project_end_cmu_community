import { useState, useEffect, MouseEvent } from "react";
import { Button, Divider, Menu, Typography, MenuItem, IconButton, Modal, Box, Paper, Tooltip, ListItemIcon, ListItemText } from "@mui/material";

import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import BookmarkIcon from "@mui/icons-material/Bookmark";

import LockIcon from "@mui/icons-material/Lock";
import GroupIcon from "@mui/icons-material/Group";
import PublicIcon from "@mui/icons-material/Public";
import emojiData from "emoji-datasource-facebook";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import Content from "./Content";
import EditPost from "./EditPost";
import PhotoGrid from "./PhotoGrid";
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
import { timeLabel } from "../../helper/time";
import { useImageUrls } from "../../hooks/useImageUrls";
import { UserAvatar } from "../ui";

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
    minHeight: 24,
    bgcolor: "transparent",
    color: "inherit",
    font: "inherit",
    cursor: "pointer",
    "&:hover": { textDecoration: "underline" },
};

/** Captions longer than this (or with more lines) are collapsed behind "See more". */
const CAPTION_CHARS = 300;
const CAPTION_LINES = 5;

interface Idata {
    caption: string;
    hashTagTopic: string;
    status: string;
    createAt?: string;
    /** ISO creation time; preferred over `createAt` for the time label. */
    dateCreated?: string;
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
    /** The signed-in user (as a one-item array). */
    userInfo: User[];
}

export default function MContainer(props: Idata) {
    const [openAskDelete, setOpenAskDelete] = useState(false);
    const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
    const [openPost, setOpenPost] = useState(false);
    const [openEditPost, setOpenEditPost] = useState(false);
    const [openReportPost, setOpenReportPost] = useState(false);
    const [captionExpanded, setCaptionExpanded] = useState(false);
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const isLike = props.likes.some((f) => f.likeBy === userInfo.uid);
    const isOwner = props.owner === userInfo.uid;
    const me = props.userInfo[0];
    const isSaved = me?.savedPosts?.some((saved) => saved.postId === props.postId) ?? false;
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [openShare, setOpenShare] = useState(false);
    // Image URLs stay current on their own (api.files.watchUrls), so child "refresh" callbacks are no-ops.
    const { urls: imageUrls } = useImageUrls();
    const refreshImages = () => undefined;

    useEffect(() => {
        const unsubscribe = api.users.watchOne(props.owner, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [props.owner]);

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

    const handleToggleSave = async () => {
        handleCloseUserMenu();
        try {
            if (isSaved) {
                await api.users.unsavePost(userInfo.uid, props.postId);
                PopupAlert("Removed from your saved posts", "info");
            } else {
                await api.users.savePost(userInfo.uid, props.postId);
                PopupAlert("Saved. Find it under Saved in the menu.", "success");
            }
        } catch (error) {
            console.error("Error saving post: ", error);
            PopupAlert("Couldn't update your saved posts. Please try again.", "error");
        }
    };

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
                            PopupAlert("Couldn't delete the post. Please try again.", "error");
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
                PopupAlert("Couldn't delete the post. Please try again.", "error");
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
            PopupAlert("Couldn't update your like. Please try again.", "error");
        }
    };

    const decreaseLike = async (id: string) => {
        try {
            await api.posts.removeLike(id, userInfo.uid);
        } catch (error) {
            console.error("Error dislike:", error);
            PopupAlert("Couldn't update your like. Please try again.", "error");
        }
    };

    const handleOpenShare = () => setOpenShare(true);
    const handleCloseShare = () => setOpenShare(false);

    const time = timeLabel(props.dateCreated, props.createAt);
    const caption = props.caption ?? "";
    const captionIsLong = caption.length > CAPTION_CHARS || caption.split("\n").length > CAPTION_LINES;
    const tag = props.hashTagTopic ? (props.hashTagTopic.startsWith("#") ? props.hashTagTopic : `#${props.hashTagTopic}`) : "";
    const likeSummary = isLike
        ? props.likeNumber > 1
            ? `You and ${props.likeNumber - 1} other${props.likeNumber - 1 > 1 ? "s" : ""}`
            : "You"
        : String(props.likeNumber);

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
            {inFoUser.map((u) => {
                const authorName = `${u.firstName} ${u.lastName}`;
                return (
                <Box key={u.uid}>
                    <Modal open={openPost} onClose={handleClosePost} aria-label={`Post by ${authorName}`}>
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
                                    handleRefreshImage={refreshImages}
                                />
                            </Paper>
                        </Box>
                    </Modal>

                    <Modal open={openEditPost} onClose={handleCloseEditPost} aria-label="Edit post">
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
                                handleRefreshImage={refreshImages}
                            />
                        </Box>
                    </Modal>

                    <Modal open={openReportPost} onClose={handleCloseReport} aria-label="Report post">
                        <Box>
                            <ReportCard
                                handleCloseReport={handleCloseReport}
                                postId={props.postId}
                            />
                        </Box>
                    </Modal>

                    <Paper component="article" aria-label={`Post by ${authorName}`} sx={{ width: "100%", pt: 1.5, overflow: "hidden" }}>
                        {/* Header */}
                        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, px: 2 }}>
                            <NavLink to={`/profileBlog/${u.uid}`} aria-label={authorName} style={{ borderRadius: "50%" }}>
                                <UserAvatar name={authorName} photo={u.profilePhoto} size={40} />
                            </NavLink>
                            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                <Box sx={{ fontSize: 15, color: "text.primary", lineHeight: 1.33 }}>
                                    <Box component={NavLink} to={`/profileBlog/${u.uid}`} sx={{ fontWeight: 600, "&:hover": { textDecoration: "underline" } }}>
                                        {authorName}
                                    </Box>
                                    {props.groupName && (
                                        <>
                                            {" "}
                                            <Box component="span" aria-label="in" sx={{ color: "text.secondary" }}>▸</Box>{" "}
                                            <Box component={NavLink} to={`/groupDetail/${props.groupId}`} sx={{ fontWeight: 600, "&:hover": { textDecoration: "underline" } }}>
                                                {props.groupName}
                                            </Box>
                                        </>
                                    )}
                                    {props.emoji && (
                                        <Box component="span" sx={{ color: "text.secondary" }}>
                                            {" "}
                                            is feeling{" "}
                                            {String.fromCodePoint(
                                                parseInt(props.emoji, 16)
                                            )}{" "}
                                            {convertEmojiCodeToName(
                                                props.emoji
                                            )?.toLocaleLowerCase()}
                                        </Box>
                                    )}
                                </Box>
                                <Typography
                                    component="div"
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        flexWrap: "wrap",
                                        gap: 0.5,
                                        "& svg": { fontSize: 14 },
                                    }}
                                >
                                    <Tooltip title={time.full}>
                                        <Box component="time" dateTime={props.dateCreated} sx={{ cursor: "default" }}>
                                            {time.short}
                                        </Box>
                                    </Tooltip>
                                    <span aria-hidden>·</span>
                                    {props.status === "Private" && <LockIcon titleAccess="Only me" />}
                                    {props.status === "Friend" && <GroupIcon titleAccess="Friends" />}
                                    {props.status === "Public" && <PublicIcon titleAccess="Public" />}
                                    {props.location && (
                                        <>
                                            <span aria-hidden>·</span>
                                            <LocationOnIcon sx={{ color: "error.main" }} />
                                            <Box
                                                component="a"
                                                href={`https://www.google.com/search?q=${encodeURIComponent(`${props.location} Chiang Mai University`)}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                sx={{ color: "inherit", display: "inline-flex", alignItems: "center", minHeight: 24, "&:hover": { textDecoration: "underline" } }}
                                            >
                                                {props.location}
                                            </Box>
                                        </>
                                    )}
                                </Typography>
                            </Box>
                            <Box>
                                <IconButton
                                    onClick={handleOpenUserMenu}
                                    aria-label="Post options"
                                    aria-haspopup="menu"
                                    aria-expanded={Boolean(anchorElUser)}
                                    sx={{ color: "text.secondary" }}
                                >
                                    <MoreHorizIcon />
                                </IconButton>
                                <Menu
                                    anchorEl={anchorElUser}
                                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                    transformOrigin={{ vertical: "top", horizontal: "right" }}
                                    open={Boolean(anchorElUser)}
                                    onClose={handleCloseUserMenu}
                                    PaperProps={{ sx: { minWidth: 220 } }}
                                >
                                    <MenuItem onClick={handleToggleSave}>
                                        <ListItemIcon>{isSaved ? <BookmarkIcon /> : <BookmarkBorderIcon />}</ListItemIcon>
                                        <ListItemText primary={isSaved ? "Unsave post" : "Save post"} secondary={isSaved ? undefined : "Add this to your saved posts"} />
                                    </MenuItem>
                                    {isOwner && <Divider />}
                                    {isOwner && (
                                        <MenuItem onClick={handletOpenEditPost}>
                                            <ListItemIcon><BorderColorOutlinedIcon /></ListItemIcon>
                                            <ListItemText primary="Edit post" />
                                        </MenuItem>
                                    )}
                                    {isOwner && (
                                        <MenuItem onClick={() => { handleCloseUserMenu(); setOpenAskDelete(true); }}>
                                            <ListItemIcon><DeleteOutlineOutlinedIcon /></ListItemIcon>
                                            <ListItemText primary="Delete post" />
                                        </MenuItem>
                                    )}
                                    {!isOwner && <Divider />}
                                    {!isOwner && (
                                        <MenuItem onClick={handletOpenReport}>
                                            <ListItemIcon><FlagOutlinedIcon /></ListItemIcon>
                                            <ListItemText primary="Report post" />
                                        </MenuItem>
                                    )}
                                </Menu>
                            </Box>
                        </Box>

                        {/* Caption */}
                        {(caption || tag) && (
                            <Box sx={{ px: 2, pt: 1, pb: 1.5 }}>
                                {caption && (
                                    <Typography
                                        sx={{
                                            fontSize: 15,
                                            color: "text.primary",
                                            whiteSpace: "pre-wrap",
                                            wordWrap: "break-word",
                                            ...(captionIsLong && !captionExpanded
                                                ? { display: "-webkit-box", WebkitLineClamp: CAPTION_LINES, WebkitBoxOrient: "vertical", overflow: "hidden" }
                                                : {}),
                                        }}
                                    >
                                        {caption}
                                    </Typography>
                                )}
                                {captionIsLong && (
                                    <Box
                                        component="button"
                                        type="button"
                                        onClick={() => setCaptionExpanded((value) => !value)}
                                        aria-expanded={captionExpanded}
                                        sx={{ ...countLinkSx, fontWeight: 600, fontSize: 15, color: "text.primary" }}
                                    >
                                        {captionExpanded ? "See less" : "See more"}
                                    </Box>
                                )}
                                {tag && (
                                    <Box
                                        component={NavLink}
                                        to={hashtagPath(props.hashTagTopic)}
                                        sx={{ display: "flex", alignItems: "center", minHeight: 24, width: "fit-content", fontSize: 15, fontWeight: 600, color: "primary.main", wordWrap: "break-word", "&:hover": { textDecoration: "underline" } }}
                                    >
                                        {tag}
                                    </Box>
                                )}
                            </Box>
                        )}

                        {/* Photos */}
                        <PhotoGrid photos={props.photoPost} onOpen={handletOpenPost} />

                        {/* Counts */}
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, px: 2, py: 1.25, fontSize: 15, color: "text.secondary" }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}>
                                {props.likeNumber > 0 && (
                                    <>
                                        <Box aria-hidden sx={{ width: 18, height: 18, flexShrink: 0, borderRadius: "50%", bgcolor: "primary.main", color: "primary.contrastText", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                            <ThumbUpIcon sx={{ fontSize: 11 }} />
                                        </Box>
                                        <Box component="span" sx={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} aria-label={`${props.likeNumber} like${props.likeNumber > 1 ? "s" : ""}`}>
                                            {likeSummary}
                                        </Box>
                                    </>
                                )}
                            </Box>
                            <Box sx={{ display: "flex", gap: 1.5, flexShrink: 0 }}>
                                {props.commentNumber > 0 && (
                                    <Box component="button" type="button" onClick={handletOpenPost} sx={countLinkSx}>
                                        {props.commentNumber} {props.commentNumber === 1 ? "comment" : "comments"}
                                    </Box>
                                )}
                                {props.shareUsers.length > 0 && (
                                    <Box component="span">
                                        {props.shareUsers.length} {props.shareUsers.length === 1 ? "share" : "shares"}
                                    </Box>
                                )}
                            </Box>
                        </Box>

                        {/* Actions */}
                        <Divider sx={{ mx: 2 }} />
                        <Box sx={{ display: "flex", gap: 0.5, px: 1, py: 0.5 }}>
                            <Button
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
                                <UserAvatar name={`${user.firstName} ${user.lastName}`} photo={user.profilePhoto} size={32} />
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
                );
            })}
        </Box>
    );
}
