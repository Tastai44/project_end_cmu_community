import { useState, useEffect, ChangeEvent, MouseEvent } from "react";
import { styled } from "@mui/material/styles";
import Grid from "@mui/material/Grid";
import {
    ListItem,
    ListItemAvatar,
    Avatar,
    ListItemText,
    Typography,
    IconButton,
    Menu,
    MenuItem,
    CardContent,
    ImageList,
    ImageListItem,
    TextField,
    Button,
    CardActions,
    Modal,
    Box,
} from "@mui/material";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import CommentIcon from "@mui/icons-material/Comment";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import emojiData from "emoji-datasource-facebook";
import LockIcon from "@mui/icons-material/Lock";
import GroupIcon from "@mui/icons-material/Group";
import PublicIcon from "@mui/icons-material/Public";
import CancelIcon from "@mui/icons-material/Cancel";
import Divider from "@mui/material/Divider";
import CommentContent from "./CommentContent";

import { Post, Comment, Like } from "../../interface/PostContent";

import EditPost from "./EditPost";
import PopupAlert from "../PopupAlert";
import ReportCard from "../Report/ReportCard";
import { IFriendList, User } from "../../interface/User";
import { themeApp } from "../../utils/Theme";
import { NavLink } from "react-router-dom";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ShareCard from "./ShareCard";
import Loading from "../Loading";
import { createNoti } from "../Functions/NotificationFunction";
import { api } from "../../data";

const Item = styled(Box)(({ theme }) => ({
    backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "#fff",
    ...theme.typography.body2,
    padding: theme.spacing(1),
    color: theme.palette.text.secondary,
}));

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
                    props.postId, `commented ${props.caption}`, userInfo.uid, postData.find((item) => item)?.status ?? "",
                    [
                        props.owner ?? ""
                    ]
                );
            })
            .catch((error) => {
                console.error("Error adding comment: ", error);
            });
    };

    const increaseLike = async () => {
        const updateLike = {
            likeBy: props.userId,
            createdAt: new Date().toLocaleString(),
        };
        await api.posts.addLike(props.postId, updateLike);
        createNoti(
            props.postId, `liked ${props.caption}`, userInfo.uid, postData.find((item) => item)?.status ?? "",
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

    const handletOpenReport = () => {
        setOpenReportPost(true);
        handleCloseUserMenu();
    };
    const handleCloseReport = () => setOpenReportPost(false);

    return (
        <Box>
            <Loading
                openLoading={openLoading}
            />
            <ShareCard
                openShare={openShare}
                handleCloseShare={handleCloseShare}
                friendList={props.friendList ?? []}
                postId={props.postId}
                postCaption={props.caption ?? ""}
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
            <IconButton onClick={props.handleClosePost} sx={{ mb: -5 }}>
                <CancelIcon />
            </IconButton>
            {postData.map((m) => (
                <Box key={m.id} sx={{
                    flexGrow: 1, p: 1
                }}>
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
                                location={props.location}
                                imageUrls={props.imageUrls}
                                handleRefreshImage={props.handleRefreshImage}
                            />
                        </Box>
                    </Modal>
                    <Grid container>
                        <Grid item lg={6} md={12}>
                            <Item>
                                <Box sx={{ height: "auto", maxWidth: "lg", minWidth: "sm" }}>
                                    {m.photoPost.length == 1 ? (
                                        <>
                                            <ImageList variant="masonry" cols={1} sx={{ borderRadius: '20px' }}>
                                                {m.photoPost.map((image, index) => (
                                                    <ImageListItem key={index}>
                                                        <img
                                                            src={props.imageUrls.find((item) => item.includes(image))}
                                                            alt={`${index}`}
                                                            loading="lazy"
                                                            style={{ borderRadius: '20px' }}
                                                        />
                                                    </ImageListItem>
                                                ))}
                                            </ImageList>
                                        </>
                                    ) : (<>
                                        <ImageList variant="masonry" cols={2} gap={10} sx={{ borderRadius: '20px' }}>
                                            {m.photoPost.map((image, index) => (
                                                <ImageListItem key={index}>
                                                    <img
                                                        src={props.imageUrls.find((item) => item.includes(image))}
                                                        alt={`Preview ${index}`}
                                                        loading="lazy"
                                                        style={{ borderRadius: '20px' }}
                                                    />
                                                </ImageListItem>
                                            ))}
                                        </ImageList>
                                    </>
                                    )}
                                </Box>
                            </Item>
                        </Grid>
                        <Grid item lg={m.photoPost.length !== 0 ? 6 : 12} md={12}>
                            <Item>
                                <Box sx={{ display: "flex", flexDirection: "column" }}>
                                    <Box>
                                        {userOwner.map((user) => (
                                            <ListItem key={user.uid}>
                                                <ListItemAvatar>
                                                    <Avatar
                                                        src={props.imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))}
                                                        sx={{
                                                            width: "60px",
                                                            height: "60px",
                                                            marginRight: "10px",
                                                        }}
                                                    />
                                                </ListItemAvatar>
                                                <ListItemText
                                                    primary={
                                                        <Typography sx={{ fontSize: "16px" }}>
                                                            <b>
                                                                {user.firstName} {user.lastName}
                                                                <NavLink
                                                                    to={`/groupDetail/${m.groupId}`}
                                                                    style={{
                                                                        color: themeApp.palette.primary.main,
                                                                    }}
                                                                >
                                                                    {m.groupName ? ` (${m.groupName}) ` : ""}
                                                                </NavLink>
                                                            </b>
                                                            {m.emoji && (
                                                                <>
                                                                    is feeling
                                                                    {String.fromCodePoint(
                                                                        parseInt(m.emoji, 16)
                                                                    )}{" "}
                                                                    {convertEmojiCodeToName(
                                                                        m.emoji
                                                                    )?.toLocaleLowerCase()}
                                                                </>
                                                            )}
                                                        </Typography>
                                                    }
                                                    secondary={
                                                        <Typography
                                                            sx={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: 0.5,
                                                                [themeApp.breakpoints.down("xl")]: {
                                                                    flexWrap: "wrap",
                                                                },
                                                            }}
                                                        >
                                                            {m.createAt}
                                                            {m.status === "Private" && <LockIcon />}
                                                            {m.status === "Friend" && <GroupIcon />}
                                                            {m.status === "Public" && <PublicIcon />}
                                                            {m.status}
                                                            <LocationOnIcon color="error" />
                                                            <NavLink
                                                                to={`https://www.google.com/search?q=${props.location}`}
                                                                target="_blank"
                                                            >
                                                                {props.location}
                                                            </NavLink>
                                                        </Typography>
                                                    }
                                                />
                                                <ListItemAvatar>
                                                    <IconButton onClick={handleOpenUserMenu}>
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
                                                                    fontSize: "18px",
                                                                }}
                                                            >
                                                                <BorderColorOutlinedIcon /> Edit
                                                            </Typography>
                                                        </MenuItem>
                                                        <MenuItem
                                                            onClick={() => handleDelete(props.postId)}
                                                            disabled={props.owner !== props.userId}
                                                        >
                                                            <Typography
                                                                textAlign="center"
                                                                sx={{
                                                                    display: "flex",
                                                                    gap: 1,
                                                                    alignItems: "start",
                                                                    fontSize: "18px",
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
                                                                    fontSize: "18px",
                                                                }}
                                                            >
                                                                <FlagOutlinedIcon /> Report
                                                            </Typography>
                                                        </MenuItem>
                                                    </Menu>
                                                </ListItemAvatar>
                                            </ListItem>
                                        ))}

                                        <CardContent>
                                            <Typography
                                                color="text.secondary"
                                                sx={{
                                                    textAlign: "justify",
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "pre-wrap",
                                                    wordWrap: "break-word",
                                                }}
                                            >
                                                {m.caption}
                                            </Typography>
                                            <Typography
                                                sx={{
                                                    textAlign: "justify",
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "pre-wrap",
                                                    wordWrap: "break-word",
                                                }}
                                            >
                                                {m.hashTagTopic.startsWith("#")
                                                    ? m.hashTagTopic
                                                    : `#${m.hashTagTopic}`}
                                            </Typography>
                                        </CardContent>
                                    </Box>
                                    <Divider />
                                    <CardActions
                                        disableSpacing
                                        sx={{ display: "flex", justifyContent: "space-between" }}
                                    >
                                        <Button
                                            aria-label="add to favorites"
                                            sx={{
                                                color: isLike ? "purple" : !isLike ? "black" : "black",
                                            }}
                                            onClick={
                                                isLike
                                                    ? () => decreaseLike(props.postId)
                                                    : () => increaseLike()
                                            }
                                        >
                                            <ThumbUpIcon sx={{ marginRight: 1 }} />
                                            Like
                                        </Button>
                                        <Button
                                            aria-label="add to favorites"
                                            sx={{ color: "black" }}
                                        >
                                            <CommentIcon sx={{ marginRight: 1 }} /> Comment
                                        </Button>
                                        <Button aria-label="share" sx={{ color: "black" }} onClick={handleOpenShare}>
                                            <ScreenShareIcon sx={{ marginRight: 1 }} /> Share
                                        </Button>
                                    </CardActions>
                                    <Divider />
                                    <Box
                                        sx={{
                                            p: 1,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                        }}
                                    >
                                        <Typography>{m.likes.length} likes</Typography>
                                        <Typography>{m.comments.length} comments</Typography>
                                        <Typography>{m.shareUsers.length} shares</Typography>
                                    </Box>
                                    <Divider />
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "start",
                                            justifyContent: "space-evenly",
                                            mt: 2,
                                            gap: "10px",
                                        }}
                                    >
                                        <Avatar
                                            alt="User"
                                            src={props.imageUrls.find((item) => item.includes(inFoUser.find((user) => user.profilePhoto)?.profilePhoto ?? ""))}
                                            sx={{ width: "45px", height: "45px" }}
                                        />
                                        <Box sx={{ width: "98%", display: "flex", gap: 2 }}>
                                            <TextField
                                                name="text"
                                                size="small"
                                                id="outlined-basic"
                                                label="Comment something..."
                                                variant="outlined"
                                                multiline
                                                maxRows={4}
                                                sx={{
                                                    width: "99%", '& fieldset': {
                                                        borderRadius: '20px',
                                                    },
                                                }}
                                                value={comment.text}
                                                onChange={handleChangeComment}
                                            />
                                            <Button
                                                size="small"
                                                variant="contained"
                                                onClick={postComment}
                                                sx={{
                                                    backgroundColor: "#8E51E2",
                                                    color: "white",
                                                    "&:hover": {
                                                        color: "black",
                                                        backgroundColor: "#E1E1E1",
                                                    },
                                                    maxHeight: "40px",
                                                }}
                                                type="submit"
                                            >
                                                Comment
                                            </Button>
                                        </Box>
                                    </Box>
                                    <Box
                                        sx={{
                                            mt: 2,
                                            mb: 2,
                                            height: "380px",
                                            maxHeight: "500px",
                                            overflowY: "auto",
                                        }}
                                    >
                                        {m.comments.length !== 0 ? (
                                            <>
                                                {m.comments.map((comment, index) => (
                                                    <Box key={index}>
                                                        <CommentContent
                                                            text={comment.text}
                                                            createAt={comment.createdAt}
                                                            commentIndex={index}
                                                            postId={m.id}
                                                            author={comment.author}
                                                            userId={props.userId}
                                                            imageUrls={props.imageUrls}
                                                        />
                                                    </Box>
                                                ))}
                                            </>
                                        ) : (
                                            <Box>There are comment!</Box>
                                        )}
                                    </Box>
                                </Box>
                            </Item>
                        </Grid>
                    </Grid>
                </Box>
            ))}
        </Box>
    );
}
