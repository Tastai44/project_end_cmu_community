import { useState, useEffect, ChangeEvent, MouseEvent } from "react";
import { Avatar, Typography, IconButton, Menu, MenuItem, ImageList, ImageListItem, TextField, Button, Modal, Box } from "@mui/material";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import emojiData from "emoji-datasource-facebook";
import LockIcon from "@mui/icons-material/Lock";
import GroupIcon from "@mui/icons-material/Group";
import PublicIcon from "@mui/icons-material/Public";
import Divider from "@mui/material/Divider";
import CommentContent from "./CommentContent";

import { Post, Comment, Like } from "../../interface/PostContent";

import EditPost from "./EditPost";
import PopupAlert from "../PopupAlert";
import ReportCard from "../Report/ReportCard";
import { IFriendList, User } from "../../interface/User";
import { NavLink } from "react-router-dom";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ShareCard from "./ShareCard";
import Loading from "../Loading";
import { createNoti } from "../Functions/NotificationFunction";
import { api } from "../../data";
import AskPopup from "../AskPopup";
import { timeLabel } from "../../helper/time";

const actionSx = {
    flex: 1,
    color: "text.secondary",
    fontSize: 15,
    py: 0.75,
    "&:hover": { bgcolor: "var(--app-surface-hover)" },
};

interface IData {
    postId: string;
    userId: string;
    owner?: string;
    location?: string;
    likes: Like[];
    friendList?: IFriendList[];
    caption?: string;

}
interface IFunction {
    handleClosePost: () => void;
    handleRefreshImage: () => void;
    imageUrls: string[];
}

export default function Content(props: IData & IFunction) {
    const [openAskDelete, setOpenAskDelete] = useState(false);
    const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(
        null
    );
    const initialState = {
        id: "",
        text: "",
        createdAt: "",
        author: "",
    };
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [openShare, setOpenShare] = useState(false);
    const [openEditPost, setOpenEditPost] = useState(false);
    const [comment, setComment] = useState<Comment>(initialState);
    const [postData, setPostData] = useState<Post[]>([]);
    const [isLike, setIsLike] = useState(false);
    const [openReportPost, setOpenReportPost] = useState(false);
    const [userOwner, setUserOwner] = useState<User[]>([]);
    const [openLoading, setOpenLoading] = useState(false);
    // Openers outside the feed (notifications, topics, collections) don't pass these; fall back to the loaded post/user.
    const postCaption = props.caption ?? postData[0]?.caption ?? "";
    const postLocation = props.location || postData[0]?.location || "";
    const shareFriendList = props.friendList ?? inFoUser[0]?.friendList ?? [];

    useEffect(() => {
        setOpenLoading(true);
        const unsubscribe = api.posts.watchOne(props.postId, (item) => {
			const queriedData = item ? [item] : [];
                
                setPostData(queriedData);
            });
        setOpenLoading(false);

        return () => {
            unsubscribe();
        };
    }, [props.postId]);

    useEffect(() => {
        setIsLike(
            postData.some(
                (d) =>
                    d.id === props.postId &&
                    d.likes.some((l) => l.likeBy === props.userId)
            )
        );
    }, [postData, props.postId, props.userId]);

    useEffect(() => {
        const unsubscribe = api.users.watchOne(props.owner ?? "", (user) => setUserOwner(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [props.owner]);

    useEffect(() => {
        const unsubscribe = api.users.watchOne(userInfo.uid, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [userInfo.uid]);

    const convertEmojiCodeToName = (emojiCode: string): string | undefined => {
        const emoji = emojiData.find((data) => data.unified === emojiCode);
        return emoji ? emoji.name : undefined;
    };

    const handleOpenShare = () => setOpenShare(true);
    const handleCloseShare = () => setOpenShare(false);

    const handleOpenUserMenu = (event: MouseEvent<HTMLElement>) => {
        setAnchorElUser(event.currentTarget);
    };
    const handleCloseUserMenu = () => {
        setAnchorElUser(null);
    };

    const clearState = () => {
        setComment({ ...initialState });
    };
    const handleChangeComment = (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = event.target;
        setComment((prevComment) => ({
            ...prevComment,
            [name]: value,
        }));
    };

    const postComment = () => {
        const newComment = {
            text: comment.text,
            author: props.userId,
            createdAt: new Date().toLocaleString(),
        };
        api.posts.addComment(props.postId, newComment)
            .then(() => {
                clearState();
                createNoti(
                    props.postId, `commented ${postCaption}`, userInfo.uid, postData.find((item) => item)?.status ?? "",
                    [
                        props.owner ?? ""
                    ]
                );
            })
            .catch((error) => {
                console.error("Error adding comment: ", error);
                PopupAlert("Couldn't post your comment. Please try again.", "error");
            });
    };

    const increaseLike = async () => {
        const updateLike = {
            likeBy: props.userId,
            createdAt: new Date().toLocaleString(),
        };
        await api.posts.addLike(props.postId, updateLike);
        createNoti(
            props.postId, `liked ${postCaption}`, userInfo.uid, postData.find((item) => item)?.status ?? "",
            [
                props.owner ?? ""
            ]
        );
    };
    const decreaseLike = async (id: string) => {
        try {
            await api.posts.removeLike(id, props.userId);
        } catch (error) {
            console.error("Error deleting like:", error);
            PopupAlert("Couldn't update your like. Please try again.", "error");
        }
    };

    const handletOpenEditPost = () => {
        setOpenEditPost(true);
        handleCloseUserMenu();
    };
    const handleCloseEditPost = () => setOpenEditPost(false);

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
                if (docSnap && docSnap.owner === props.userId) {
                    api.posts.remove(pId)
                        .then(() => {
                            props.handleClosePost();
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

    const handletOpenReport = () => {
        setOpenReportPost(true);
        handleCloseUserMenu();
    };
    const handleCloseReport = () => setOpenReportPost(false);

    return (
        <Box sx={{ height: "100%" }}>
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
            <Loading
                openLoading={openLoading}
            />
            <ShareCard
                openShare={openShare}
                handleCloseShare={handleCloseShare}
                friendList={shareFriendList}
                postId={props.postId}
                postCaption={postCaption}
                imageUrls={props.imageUrls}
                owner={props.owner ?? ""}
            />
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
            {postData.map((m) => {
                const hasPhotos = m.photoPost.length !== 0;
                return (
                <Box key={m.id} sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, minHeight: "100%", height: { md: "100%" } }}>
                    <Modal
                        open={openEditPost}
                        onClose={handleCloseEditPost}
                        aria-labelledby="modal-modal-title"
                        aria-describedby="modal-modal-description"
                    >
                        <Box>
                            <EditPost
                                handleCloseEditPost={handleCloseEditPost}
                                oldStatus={m.status}
                                caption={m.caption}
                                hashTagTopic={m.hashTagTopic}
                                oldPhoto={m.photoPost}
                                oldEmoji={m.emoji !== undefined ? m.emoji : ""}
                                postId={props.postId}
                                location={postLocation}
                                imageUrls={props.imageUrls}
                                handleRefreshImage={props.handleRefreshImage}
                            />
                        </Box>
                    </Modal>
                    {/* Photo stage */}
                    {hasPhotos && (
                        <Box
                            sx={{
                                position: "relative",
                                flex: 1,
                                minHeight: { xs: 300, md: "auto" },
                                bgcolor: "#000",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                overflow: "auto",
                            }}
                        >
                            <ImageList variant="masonry" cols={m.photoPost.length === 1 ? 1 : 2} gap={4} sx={{ m: 0, maxWidth: "100%", maxHeight: "100%" }}>
                                {m.photoPost.map((image, index) => (
                                    <ImageListItem key={index}>
                                        <img
                                            src={props.imageUrls.find((item) => item.includes(image))}
                                            alt={`Photo ${index + 1}`}
                                            loading="lazy"
                                            style={{ objectFit: "contain", maxHeight: "100vh" }}
                                        />
                                    </ImageListItem>
                                ))}
                            </ImageList>
                        </Box>
                    )}

                    {/* Post panel */}
                    <Box
                        sx={{
                            width: { xs: "100%", md: hasPhotos ? 400 : 680 },
                            mx: hasPhotos ? 0 : "auto",
                            flexShrink: 0,
                            display: "flex",
                            flexDirection: "column",
                            bgcolor: "background.paper",
                            borderLeft: { md: hasPhotos ? "1px solid var(--app-divider)" : 0 },
                            overflowY: { md: "auto" },
                        }}
                    >
                        <Box sx={{ display: "flex", justifyContent: "flex-end", p: 1 }}>
                            <IconButton
                                onClick={props.handleClosePost}
                                aria-label="Close"
                                sx={{ bgcolor: "var(--app-surface-strong)", "&:hover": { bgcolor: "var(--app-divider)" } }}
                            >
                                <CloseIcon />
                            </IconButton>
                        </Box>
                        {userOwner.map((user) => (
                            <Box key={user.uid} sx={{ display: "flex", alignItems: "flex-start", gap: 1, px: 2 }}>
                                <Avatar
                                    src={props.imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))}
                                    sx={{ width: 40, height: 40 }}
                                />
                                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                    <Box sx={{ fontSize: 15, color: "text.primary" }}>
                                        <b>{user.firstName} {user.lastName}</b>
                                        {m.groupName && (
                                            <>
                                                {" "}▸{" "}
                                                <NavLink to={`/groupDetail/${m.groupId}`} style={{ fontWeight: 600 }}>
                                                    {m.groupName}
                                                </NavLink>
                                            </>
                                        )}
                                        {m.emoji && (
                                            <>
                                                {" "}is feeling{" "}
                                                {String.fromCodePoint(
                                                    parseInt(m.emoji, 16)
                                                )}{" "}
                                                {convertEmojiCodeToName(
                                                    m.emoji
                                                )?.toLocaleLowerCase()}
                                            </>
                                        )}
                                    </Box>
                                    <Typography
                                        component="div"
                                        sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 0.5, fontSize: 13, color: "text.secondary", "& svg": { fontSize: 14 } }}
                                    >
                                        <Box component="time" dateTime={m.dateCreated} title={timeLabel(m.dateCreated, m.createAt).full}>
                                            {timeLabel(m.dateCreated, m.createAt).short}
                                        </Box>
                                        <span aria-hidden>·</span>
                                        {m.status === "Private" && <LockIcon titleAccess="Private" />}
                                        {m.status === "Friend" && <GroupIcon titleAccess="Friends" />}
                                        {m.status === "Public" && <PublicIcon titleAccess="Public" />}
                                        {postLocation && (
                                            <>
                                                <span aria-hidden>·</span>
                                                <LocationOnIcon sx={{ color: "error.main" }} />
                                                <NavLink
                                                    to={`https://www.google.com/search?q=${postLocation}`}
                                                    target="_blank"
                                                    style={{ color: "inherit" }}
                                                >
                                                    {postLocation}
                                                </NavLink>
                                            </>
                                        )}
                                    </Typography>
                                </Box>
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
                                        onClick={handletOpenEditPost}
                                        disabled={props.owner !== props.userId}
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
                                        onClick={() => { handleCloseUserMenu(); setOpenAskDelete(true); }}
                                        disabled={props.owner !== props.userId}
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
                        ))}

                        <Box sx={{ px: 2, pt: 1, pb: 1.5 }}>
                            <Typography sx={{ fontSize: 15, color: "text.primary", whiteSpace: "pre-wrap", wordWrap: "break-word" }}>
                                {m.caption}
                            </Typography>
                            <Typography sx={{ fontSize: 15, fontWeight: 600, color: "primary.main", wordWrap: "break-word" }}>
                                {m.hashTagTopic.startsWith("#")
                                    ? m.hashTagTopic
                                    : `#${m.hashTagTopic}`}
                            </Typography>
                        </Box>

                        <Box sx={{ display: "flex", justifyContent: "space-between", px: 2, pb: 1.25, fontSize: 15, color: "text.secondary" }}>
                            <span>{m.likes.length} {m.likes.length === 1 ? "like" : "likes"}</span>
                            <span>
                                {m.comments.length} {m.comments.length === 1 ? "comment" : "comments"} · {m.shareUsers.length} {m.shareUsers.length === 1 ? "share" : "shares"}
                            </span>
                        </Box>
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
                            <Button startIcon={<ChatBubbleOutlineIcon />} sx={actionSx}>
                                Comment
                            </Button>
                            <Button startIcon={<ShareOutlinedIcon />} sx={actionSx} onClick={handleOpenShare}>
                                Share
                            </Button>
                        </Box>
                        <Divider sx={{ mx: 2 }} />

                        {/* Comments */}
                        <Box sx={{ flexGrow: 1, overflowY: { md: "auto" }, px: 2, py: 1 }}>
                            {m.comments.length !== 0 ? (
                                m.comments.map((comment, index) => (
                                    <CommentContent
                                        key={index}
                                        text={comment.text}
                                        createAt={comment.createdAt}
                                        updatedAt={comment.updateAt}
                                        commentIndex={index}
                                        postId={m.id}
                                        author={comment.author}
                                        userId={props.userId}
                                        imageUrls={props.imageUrls}
                                    />
                                ))
                            ) : (
                                <Typography sx={{ color: "text.secondary", fontSize: 15, textAlign: "center", py: 2 }}>
                                    No comments yet. Be the first to comment.
                                </Typography>
                            )}
                        </Box>

                        {/* Comment composer */}
                        <Box sx={{ display: "flex", alignItems: "flex-end", gap: 1, px: 2, py: 1.5, borderTop: "1px solid var(--app-divider)" }}>
                            <Avatar
                                alt="You"
                                src={props.imageUrls.find((item) => item.includes(inFoUser.find((user) => user.profilePhoto)?.profilePhoto ?? ""))}
                                sx={{ width: 32, height: 32 }}
                            />
                                <TextField
                                    name="text"
                                    size="small"
                                    placeholder="Write a comment…"
                                    inputProps={{ "aria-label": "Write a comment" }}
                                    hiddenLabel
                                    variant="outlined"
                                    multiline
                                    maxRows={4}
                                    fullWidth
                                    sx={{
                                        "& .MuiOutlinedInput-root": { borderRadius: "18px", bgcolor: "var(--app-surface)", fontSize: 15 },
                                        "& fieldset": { border: 0 },
                                    }}
                                    value={comment.text}
                                    onChange={handleChangeComment}
                                />
                            <IconButton
                                color="primary"
                                aria-label="Post comment"
                                onClick={postComment}
                                disabled={!comment.text?.trim()}
                            >
                                <SendIcon />
                            </IconButton>
                        </Box>
                    </Box>
                </Box>
                );
            })}
        </Box>
    );
}
