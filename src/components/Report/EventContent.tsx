import { useState, useEffect, MouseEvent } from "react";
import {
    Avatar,
    styled,
    Stack,
    Paper,
    Box,
    Button,
    CardActions,
    CardContent,
    Divider,
    ImageList,
    ImageListItem,
    ListItem,
    ListItemAvatar,
    ListItemText,
    Menu,
    Typography,
    MenuItem,
    IconButton,
} from "@mui/material";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import LockIcon from "@mui/icons-material/Lock";
import GroupIcon from "@mui/icons-material/Group";
import PublicIcon from "@mui/icons-material/Public";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";

import { User } from "../../interface/User";

import PopupAlert from "../PopupAlert";
import AddTaskIcon from "@mui/icons-material/AddTask";
import EventReasonContainer from "./EventReasonContainer";
import { EventPost, EventReport } from "../../interface/Event";
import { NavLink } from "react-router-dom";
import { themeApp } from "../../utils/Theme";
import { api } from "../../data";
import { clickableProps } from "../../helper/a11y";

export const Item = styled(Paper)(({ theme }) => ({
    backgroundColor: theme.palette.background.paper,
    ...theme.typography.body2,
    padding: theme.spacing(1),
    textAlign: "center",
    color: theme.palette.text.secondary,
}));

interface Idata {
    ownerId: string;
    details: string;
    status: string;
    eventId: string;
    title: string;
    topic: string;
    createAt: string;
    coverPhoto: string;
    reportNumber: number;
    reportEvent: EventReport[];
    imageUrls: string[];
}

export default function EventContent(props: Idata) {
    const [openReason, setOpenReason] = useState(false);
    const [iconStatus, setIconStatus] = useState("");
    const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(
        null
    );
    const [inFoUser, setInFoUser] = useState<User[]>([]);

    useEffect(() => {
        if (props.status === "Private") {
            setIconStatus("LockIcon");
        } else if (props.status === "Friend") {
            setIconStatus("GroupIcon");
        } else if (props.status === "Public") {
            setIconStatus("PublicIcon");
        }
    }, [iconStatus, props.status]);

    useEffect(() => {
        const unsubscribe = api.users.watchOne(props.ownerId, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [props.ownerId]);

    const handleOpenReason = () => {
        setOpenReason(true);
    };
    const handleCloseReason = () => {
        setOpenReason(false);
    };

    const handleOpenUserMenu = (event: MouseEvent<HTMLElement>) => {
        setAnchorElUser(event.currentTarget);
    };
    const handleCloseUserMenu = () => {
        setAnchorElUser(null);
    };

    const handleDeleteNoti = async (pId: string) => {
        try {
            await api.notifications.removeByContent(pId);
			console.log("Delete noti successfully");
        } catch (error) {
            console.error("Error handling delete notification: ", error);
        }
    };

    const handleDelete = (eId: string) => {
        api.events.get(eId);
        api.events.remove(eId)
            .then(() => {
                PopupAlert("Post deleted successfully", "success");
                handleDeleteNoti(eId);
            })
            .catch((error) => {
                PopupAlert("Error deleting post", error);
            });
    };

    const handleApprove = async (id: string) => {
        const IndexReport = props.reportEvent.findIndex(
            (index) => index.eventId === id
        );
        try {
            const doc = await api.events.get(id);
            if (doc) {
                const eventData = { ...doc } as EventPost;
                const updateReport = [...eventData.reportEvent];
                updateReport.splice(IndexReport, 1);
                const updatedData = { ...eventData, reportEvent: updateReport };
                await api.events.update(id, updatedData);
                PopupAlert("Report approved successfully", "success");
            } else {
                PopupAlert("No post found with the specified ID", "error");
            }
        } catch (error) {
            console.error("Error approving report:", error);
            PopupAlert("Couldn't update the report. Please try again.", "error");
        }
    };

    return (
        <Box sx={{ mb: 5, display: "flex", justifyContent: 'center', width: "100%" }}>
            <EventReasonContainer
                eventId={props.eventId}
                openReason={openReason}
                handleCloseReason={handleCloseReason}
                reportEvent={props.reportEvent}
                ownerId={props.ownerId}
                imageUrls={props.imageUrls}
            />
            {inFoUser.map((u) => (
                <Box key={u.uid} sx={{
                    width: "50%", [themeApp.breakpoints.down("lg")]: {
                        width: "100%"
                    }
                }}>
                    <Stack spacing={2}>
                        <Item sx={{ display: "flex", flexDirection: "column", borderRadius: "10px" }}>
                            <ListItem>
                                <ListItemAvatar>
                                    <Avatar
                                        src={props.imageUrls.find((item) => item.includes(u.profilePhoto ?? ""))}
                                        sx={{
                                            width: "60px",
                                            height: "60px",
                                            marginRight: "10px",
                                        }}
                                    />
                                </ListItemAvatar>
                                <ListItemText
                                    primary={
                                        <Box sx={{ fontSize: "16px" }}>
                                            <b>
                                                <NavLink
                                                    to={`/profileBlog/${props.ownerId}`}
                                                    style={{ color: "var(--app-text)", fontWeight: "bold" }}
                                                >
                                                    {`${u.firstName} ${u.lastName} `}
                                                </NavLink>
                                            </b>
                                            <NavLink
                                                to={`/eventsDetail/${props.eventId}`}
                                                style={{ color: "var(--app-primary)" }}
                                            >
                                                {`(${props.title})`}
                                            </NavLink>
                                        </Box>
                                    }
                                    secondary={
                                        <Typography
                                            sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                                        >
                                            {props.createAt}
                                            {iconStatus === "LockIcon" && <LockIcon />}
                                            {iconStatus === "GroupIcon" && <GroupIcon />}
                                            {iconStatus === "PublicIcon" && <PublicIcon />}
                                            {props.status}
                                        </Typography>
                                    }
                                />
                                <ListItemAvatar>
                                    <IconButton aria-label="More options" onClick={handleOpenUserMenu}>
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
                                        <MenuItem onClick={() => handleApprove(props.eventId)}>
                                            <Typography
                                                textAlign="center"
                                                sx={{
                                                    display: "flex",
                                                    gap: 1,
                                                    alignItems: "start",
                                                    fontSize: "18px",
                                                }}
                                            >
                                                <AddTaskIcon /> Approve
                                            </Typography>
                                        </MenuItem>
                                        <MenuItem onClick={() => handleDelete(props.eventId)}>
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
                                    </Menu>
                                </ListItemAvatar>
                            </ListItem>

                            <CardContent>
                                <Typography
                                    variant="body1"
                                    color="text.secondary"
                                    sx={{ textAlign: "justify" }}
                                >
                                    {props.details}
                                </Typography>
                                <Typography
                                    variant="body1"
                                    color="text.secondary"
                                    sx={{ textAlign: "justify" }}
                                >
                                    {props.topic.startsWith("#")
                                        ? props.topic
                                        : `#${props.topic}`}
                                </Typography>
                            </CardContent>
                            <ImageList
                                sx={{
                                    width: "100%",
                                    minHeight: "300px",
                                    maxHeight: "auto",
                                    justifyContent: "center",
                                    borderRadius: "10px",
                                    cursor: "pointer"
                                }}
                                cols={1}
                            >
                                <ImageListItem {...clickableProps(handleOpenReason, "Show report reasons")}>
                                    <img
                                        src={props.imageUrls.find((item) => item.includes(props.coverPhoto ?? ""))}
                                        alt="Cover photo"
                                        loading="lazy"
                                    />
                                </ImageListItem>
                            </ImageList>
                            <Divider style={{ background: "var(--app-divider)", marginBottom: 10 }} />

                            <CardActions
                                disableSpacing
                                sx={{ display: "flex", justifyContent: "space-between" }}
                            >
                                <Button aria-label="add to favorites" sx={{ color: "var(--app-text-secondary)" }}>
                                    <FlagOutlinedIcon />
                                </Button>
                                <Box>
                                    <Button
                                        onClick={handleOpenReason}
                                        aria-label="add to favorites"
                                        sx={{ color: "var(--app-text-secondary)" }}
                                    >
                                        {props.reportNumber} Reports
                                    </Button>
                                </Box>
                            </CardActions>
                            <Divider style={{ background: "var(--app-divider)", marginBottom: 10 }} />
                        </Item>
                    </Stack>
                </Box>
            ))}
        </Box>
    );
}
