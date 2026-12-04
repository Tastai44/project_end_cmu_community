import { useState } from "react";
import {
    Box,
    Button,
    Card,
    CardMedia,
    Divider,
    IconButton,
    Modal,
} from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ShareIcon from "@mui/icons-material/Share";
import DateRangeIcon from "@mui/icons-material/DateRange";

import { EventPost, Interest } from "../../interface/Event";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import { NavLink, useNavigate } from "react-router-dom";
import EditEvent from "./EditEvent";
import PopupAlert from "../PopupAlert";
import { themeApp } from "../../utils/Theme";
import AskPopDeleteEvent from "./AskPopDeleteEvent";
import { api } from "../../data";
import { hashtagPath } from "../../helper/textMatch";

interface IData {
    eventId: string;
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    title: string;
    coverPhoto: string;
    topic: string;
    ageRage: number;
    interest: Interest[];
    owner: string;
    details: string;
    location: string;
    status: string;
}

interface IFunction {
    handleOpenShare: () => void;
    handleReFreshImage: () => void;
    imageUrls: string[];
}

export default function ProCoverImage(props: IData & IFunction) {
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const IsOwner = userInfo.uid === props.owner;
    const isInterest = props.interest.some((f) => f.interestBy === userInfo.uid);
    const [open, setOpen] = useState(false);
    const [openAskPop, setOpenAskPop] = useState(false);

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const navigate = useNavigate();
    const increaseInterest = async () => {
        const updateInterest = {
            interestBy: userInfo.uid,
            createdAt: new Date().toLocaleString(),
        };
        await api.events.addInterest(props.eventId, updateInterest);
    };

    const decreaseInterest = async (id: string) => {
        const IndexLike = props.interest.findIndex((f) => f.interestBy === userInfo.uid);
        try {
            const doc = await api.events.get(id);
            if (doc) {
                const eventData = { ...doc } as EventPost;
                const updatedLike = [...eventData.interest];
                updatedLike.splice(IndexLike, 1);
                const updatedData = { ...eventData, interest: updatedLike };
                await api.events.update(id, updatedData);
            } else {
                console.log("No event found with the specified ID");
            }
        } catch (error) {
            console.error("Error deleting interest:", error);
        }
    };

    const handleDelete = (eId: string) => {
        api.events.get(eId)
            .then((docSnap) => {
                if (docSnap && docSnap.owner === userInfo.uid) {
                    api.events.remove(eId)
                        .then(() => {
                            navigate("/events");
                            PopupAlert("Deleted an event successfully", "success");
                        })
                        .catch((error) => {
                            console.error("Error deleting Event: ", error);
                        });
                } else {
                    console.log("You don't have permission to delete this Event");
                }
            })
            .catch((error) => {
                console.error("Error fetching Event: ", error);
            });
    };

    return (
        <div>
            <Modal
                open={open}
                onClose={handleClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box>
                    <EditEvent
                        closeAdd={handleClose}
                        handleReFreshImage={props.handleReFreshImage}
                        eventId={props.eventId}
                        startDate={props.startDate}
                        startTime={props.startTime}
                        endDate={props.endDate}
                        endTime={props.endTime}
                        title={props.title}
                        coverPhoto={props.coverPhoto}
                        topic={props.topic}
                        ageRage={props.ageRage}
                        details={props.details}
                        status={props.status}
                        location={props.location}
                        imageUrls={props.imageUrls}
                    />
                </Box>
            </Modal>
            <Modal
                open={openAskPop}
            >
                <Box>
                    <AskPopDeleteEvent
                        handleCloseAsk={() => setOpenAskPop(false)}
                        handleDelete={() => handleDelete(props.eventId)}
                        eventId={props.eventId}
                    />
                </Box>
            </Modal>

            <Card sx={{
                maxWidth: "100%"
            }}>
                <CardMedia
                    sx={{ height: 300, borderRadius: "10px" }}
                    image={props.imageUrls.find((item) => item.includes(props.coverPhoto ?? ""))}
                    title="Event cover photo"
                />
            </Card>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    marginTop: "-50px"
                }}
            >
                <Card sx={{
                    borderRadius: "10px", width: "95%", backgroundColor: "var(--app-paper)", display: "flex", [themeApp.breakpoints.down("md")]: {
                        background: "linear-gradient(to bottom, rgba(0, 0, 0, 1), rgba(255, 255, 255, 1))",
                        width: "100%",
                    }
                }}>
                    <Box sx={{
                        display: "flex", flexDirection: "column", width: "100%",
                        [themeApp.breakpoints.down("lg")]: {
                            textAlign: "center"
                        }
                    }}>
                        <Box
                            sx={{
                                mt: 1,
                                ml: 1,
                                display: "flex",
                                justifyContent: "flex-start",
                                fontSize: "25px",
                                [themeApp.breakpoints.down("md")]: {
                                    justifyContent: "center",
                                    color: "white",
                                    fontWeight: "bold",
                                }
                            }}
                        >
                            {props.title}
                        </Box>
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                width: "100%",
                                [themeApp.breakpoints.down("md")]: {
                                    flexWrap: "wrap",
                                    justifyContent: "center",
                                }
                            }}
                        >
                            <Box sx={{ ml: 1 }}>
                                <NavLink
                                    to={`https://www.google.com/search?q=${props.location}`}
                                    target="_blank"
                                >
                                    <Button startIcon={<LocationOnIcon />}>
                                        {props.location}
                                    </Button>
                                </NavLink>
                            </Box>
                            <Box
                                sx={{ display: "flex", gap: 0.5, m: 1, alignItems: "center" }}
                            >
                                <IconButton size="large" onClick={props.handleOpenShare}>
                                    <ShareIcon />
                                </IconButton>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    sx={{
                                        fontSize: "16px",
                                        backgroundColor: isInterest
                                            ? "primary.main"
                                            : !isInterest
                                                ? "var(--app-paper)"
                                                : "var(--app-paper)",
                                        color: isInterest
                                            ? "white"
                                            : !isInterest
                                                ? "var(--app-text)"
                                                : "var(--app-text)",
                                        border: "1px solid var(--app-primary)",
                                        "&:hover": {
                                            color: "white",
                                            border: "1px solid",
                                            backgroundColor: "primary.main",
                                        },
                                    }}
                                    onClick={
                                        isInterest
                                            ? () => decreaseInterest(props.eventId)
                                            : () => increaseInterest()
                                    }
                                    startIcon={<FavoriteIcon sx={{ width: "16px" }} />}
                                >
                                    {isInterest ? "Interested" : "Interest"}
                                </Button>
                                {IsOwner ? (
                                    <>
                                        <Button
                                            onClick={handleOpen}
                                            size="small"
                                            variant="text"
                                            sx={{
                                                fontSize: "16px",
                                                backgroundColor: "primary.main",
                                                color: "white",
                                                "&:hover": {
                                                    color: "white",
                                                    backgroundColor: "var(--app-surface-strong)",
                                                },
                                            }}
                                            startIcon={
                                                <BorderColorOutlinedIcon sx={{ width: "16px" }} />
                                            }
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            onClick={() => setOpenAskPop(true)}
                                            size="small"
                                            variant="text"
                                            sx={{
                                                fontSize: "16px",
                                                backgroundColor: "var(--app-surface-strong)",
                                                color: "var(--app-text)",
                                                "&:hover": {
                                                    color: "var(--app-text)",
                                                    backgroundColor: "var(--app-surface)",
                                                },
                                            }}
                                            startIcon={
                                                <DeleteOutlineOutlinedIcon sx={{ width: "16px" }} />
                                            }
                                        >
                                            Delete
                                        </Button>
                                    </>
                                ) : null}
                            </Box>
                        </Box>
                        <Divider light sx={{ mb: 1 }} />
                        <Box sx={{
                            display: "flex", justifyContent: "space-between",
                            [themeApp.breakpoints.down("lg")]: {
                                flexWrap: "wrap"
                            }
                        }}>
                            <Box sx={{ display: "flex", gap: 1, m: 1, alignItems: "center" }}>
                                <DateRangeIcon />
                                <div>
                                    <b>Start:</b> {props.startDate}, {props.startTime} | <b>End:</b> {props.endDate}
                                    , {props.endTime}
                                </div>
                            </Box>

                            <Box sx={{ display: "flex", gap: 1, m: 1, alignItems: "center" }}>
                                {/* <TagIcon /> */}
                                <div>
                                    <NavLink to={hashtagPath(props.topic)}>
                                        {props.topic}
                                    </NavLink> | {props.ageRage}+ | {props.status}
                                </div>
                            </Box>

                        </Box>
                    </Box>
                </Card>
            </Box>
        </div>
    );
}
