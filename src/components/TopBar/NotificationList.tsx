import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Menu,
    MenuItem,
    Divider,
    ListItem,
    ListItemAvatar,
    Avatar,
    ListItemText,
    Typography,
    Box,
    Modal,
    Paper,
} from "@mui/material";
import { INoti } from "../../interface/Notification";
import { User } from "../../interface/User";
import { styleBoxPop } from "../../utils/styleBox";
import Content from "../MContainer/Content";
import { Like, Post } from "../../interface/PostContent";
import { api } from "../../data";
// import PopupAlert from "../PopupAlert";

interface IData {
    mobileMoreAnchorEl: null | HTMLElement;
    mobileMenuId: string;
    isMobileMenuOpen: boolean;
    notifications: INoti[];
    imageUrls: string[];
    handleMobileMenuClose: () => void;
    handleRefreshImage: () => void;
}

export default function NotificationList(props: IData) {
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [openPost, setOpenPost] = useState(false);
    const [likes, setLikes] = useState<Like[]>([]);
    const [postOwner, setPostOwner] = useState("");
    const [postId, setPostId] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = api.users.watch({}, (queriedData) => {
                setInFoUser(queriedData);
            });
        return () => {
            unsubscribe();
        };
    }, [props.notifications]);

    const handleReaded = async (notiId: string) => {
        try {
            await api.notifications.update(notiId, {
                isRead: true,
            });
        } catch (error) {
            console.error(error);
        }
    };

    const handletOpenPost = (postId: string, notiId: string) => {
        try {
            const unsubscribeEvent = api.events.watchOne(postId, (item) => {
			const queriedData = item ? [item] : [];
                    const queriedEventData = queriedData;
                    if (queriedEventData.length !== 0) {
                        handleReaded(notiId);
                        navigate(`/eventsDetail/${postId}`);
                    }
                    // else {
                    //     PopupAlert("This event was deleted already!", "error");
                    // }
                });

            const unsubscribe = api.posts.watchOne(postId, (post) => {
                    const queriedData: Post[] = post ? [post] : [];
                    if (queriedData.length !== 0) {
                        setOpenPost(true);
                        setPostId(postId);
                        handleReaded(notiId);
                        setLikes(queriedData.flatMap((post) => post.likes));
                        setPostOwner(queriedData.flatMap((post) => post.owner)[0]);
                    }
                    // else {
                    //     PopupAlert("This post was deleted already!", "error");
                    // }
                });

            return () => {
                unsubscribe();
                unsubscribeEvent();
            };

        } catch (error) {
            console.error(error);
        }
    };

    const handleClosePost = () => {
        setOpenPost(false);
    };

    const visibleNotifications = props.notifications.filter((item) => item.status !== "Private" && item.actionBy != userInfo.uid);

    return (
        <>
            <Modal
                open={openPost}
                onClose={handleClosePost}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box>
                    <Paper sx={styleBoxPop}>
                        <Content
                            postId={postId}
                            userId={userInfo.uid}
                            likes={likes}
                            owner={postOwner}
                            handleClosePost={handleClosePost}
                            imageUrls={props.imageUrls}
                            handleRefreshImage={props.handleRefreshImage}
                        />
                    </Paper>
                </Box>
            </Modal>
            <Menu
                anchorEl={props.mobileMoreAnchorEl}
                id={props.mobileMenuId}
                open={props.isMobileMenuOpen}
                onClose={props.handleMobileMenuClose}
                onClick={props.handleMobileMenuClose}
                PaperProps={{
                    elevation: 0,
                    sx: {
                        overflow: "auto",
                        maxHeight: "500px",
                        filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
                        mt: 1.5,
                        "& .MuiAvatar-root": {
                            width: 32,
                            height: 32,
                            ml: -0.5,
                            mr: 1,
                        },
                        background: "var(--app-paper)",
                        color: "var(--app-text)",
                        width: 360,
                        maxWidth: "calc(100vw - 16px)",
                        "&:before": {
                            content: '""',
                            display: "block",
                            position: "absolute",
                            top: 0,
                            right: 14,
                            width: 10,
                            height: 10,
                            bgcolor: "background.paper",
                            transform: "translateY(-50%) rotate(45deg)",
                            zIndex: 0,
                        },
                    },
                }}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
            >
                <MenuItem
                    sx={{
                        fontSize: "20px",
                        padding: "5px",
                        fontWeight: "bold",
                        color: "var(--app-text)",
                        margin: 2,
                        width: "300px",
                        borderRadius: "10px",
                        "&:hover": {
                            color: "var(--app-text)",
                            backgroundColor: "transparent",
                        },
                    }}
                >
                    Notifications
                </MenuItem>
                <Divider style={{ background: "var(--app-divider)" }} />
                {visibleNotifications.length === 0 && (
                    <Box sx={{ p: 2, textAlign: "center", color: "text.secondary", fontSize: 15 }}>No notifications yet</Box>
                )}
                {visibleNotifications.length !== 0 && (
                    visibleNotifications
                        .map((noti) => (
                            <ListItem
                                key={noti.notiId}
                                alignItems="flex-start"
                                onClick={() => handletOpenPost(noti.contentId, noti.notiId)}
                                sx={{
                                    cursor: "pointer",
                                    mb: 0.5,
                                    backgroundColor: noti.isRead ? "" : "var(--app-primary-soft)",
                                    "&:hover": {
                                        backgroundColor: "var(--app-surface)",
                                    },
                                }}
                            >
                                <ListItemAvatar>
                                    {inFoUser.filter((item) => item.uid == noti.actionBy).map((user, index) => (
                                        <Avatar
                                            key={index}
                                            alt="CMU"
                                            src={props.imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))}
                                        />
                                    ))}
                                </ListItemAvatar>
                                <ListItemText
                                    primary={
                                        <>
                                            {inFoUser.filter((item) => item.uid == noti.actionBy).map((user, index) => (
                                                <Typography
                                                    key={index}
                                                    sx={{
                                                        display: "inline",
                                                    }}
                                                    component="span"
                                                    variant="body2"
                                                    color="text.primary"
                                                    fontWeight="bold"
                                                >
                                                    {`${user.firstName} ${user.lastName}`}
                                                </Typography>
                                            ))}
                                        </>
                                    }
                                    secondary={
                                        <>
                                            <Typography
                                                sx={{ display: "inline", fontSize: "16px" }}
                                                component="span"
                                                variant="body2"
                                                color="text.primary"
                                            >
                                                {noti.actionTo != "" ? (
                                                    inFoUser.filter((item) => item.uid == noti.actionTo).map((user, index) => (
                                                        <Box key={index} component="span" sx={{ display: "block", color: "var(--app-text)" }}>
                                                            {noti.actionMessage.substring(0, 30)}... <br />
                                                            to{" "}
                                                            <b>
                                                                {`${user.firstName} ${user.lastName}`}
                                                            </b>
                                                        </Box>
                                                    ))
                                                ) : (
                                                    noti.actionMessage.substring(0, 30) + "..."
                                                )}
                                                <br />
                                                <Typography component="span" display="block" color="text.secondary" fontSize={14}>
                                                    {noti.dateCreated}
                                                </Typography>
                                            </Typography>
                                        </>
                                    }
                                />
                            </ListItem>
                        )))}
            </Menu>

        </>
    );
}
