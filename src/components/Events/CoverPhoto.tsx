import { useState } from "react";
import {
    Box,
    Button,
    Chip,
    Divider,
    Link,
    Modal,
    Paper,
    Typography,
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
import { eventDate } from "../../helper/eventDate";
import { useImageUrls } from "../../hooks/useImageUrls";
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
    const { urlFor } = useImageUrls();
    const cover = urlFor(props.coverPhoto);
    const start = eventDate(props.startDate);
    const end = eventDate(props.endDate);
    const day = (date: Date) => date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    const when = start
        ? `${day(start)}${props.startTime ? `, ${props.startTime}` : ""} – ${end && end.toDateString() !== start.toDateString() ? `${day(end)}, ` : ""}${props.endTime ?? ""}`
        : `${props.startDate} ${props.startTime}`;
    const secondarySx = { bgcolor: "var(--app-surface-strong)", color: "var(--app-text)", "&:hover": { bgcolor: "var(--app-divider)" } };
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
            PopupAlert("Couldn't update your interest. Please try again.", "error");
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
                            PopupAlert("Couldn't delete the event. Please try again.", "error");
                        });
                } else {
                    console.log("You don't have permission to delete this Event");
                }
            })
            .catch((error) => {
                console.error("Error fetching Event: ", error);
                PopupAlert("Couldn't delete the event. Please try again.", "error");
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

            <Box
                role={cover ? "img" : undefined}
                aria-label={cover ? `Cover photo of ${props.title}` : undefined}
                sx={{
                    height: { xs: 180, sm: 240, md: 300 },
                    borderRadius: { xs: 0, md: "0 0 12px 12px" },
                    bgcolor: "var(--app-primary-soft)",
                    backgroundImage: cover ? `url("${cover}")` : "none",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}
            />
            <Paper sx={{ mx: { xs: 1, md: 3 }, mt: { xs: -4, md: -6 }, position: "relative", p: { xs: 2, md: 2.5 } }}>
                <Typography sx={{ color: "error.main", fontWeight: 700, fontSize: 15, display: "flex", alignItems: "center", gap: 0.75 }}>
                    <DateRangeIcon sx={{ fontSize: 18 }} aria-hidden />
                    {when}
                </Typography>
                <Typography variant="h1" sx={{ fontSize: { xs: 22, md: 28 }, mt: 0.5, overflowWrap: "anywhere" }}>
                    {props.title}
                </Typography>
                {props.location && (
                    <Link
                        href={`https://www.google.com/search?q=${encodeURIComponent(props.location)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                        sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, mt: 0.5, minHeight: 24, fontWeight: 600 }}
                    >
                        <LocationOnIcon sx={{ fontSize: 18 }} aria-hidden />
                        {props.location}
                    </Link>
                )}
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1.5 }}>
                    {props.topic && <Chip size="small" label={props.topic} component={NavLink} to={hashtagPath(props.topic)} clickable />}
                    {!!props.ageRage && <Chip size="small" label={`Ages ${props.ageRage}+`} />}
                    {props.status && <Chip size="small" label={props.status} />}
                    <Chip size="small" label={`${props.interest.length} interested`} />
                </Box>
                <Divider sx={{ my: 1.5 }} />
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    <Button
                        variant={isInterest ? "contained" : "outlined"}
                        startIcon={<FavoriteIcon />}
                        aria-pressed={isInterest}
                        onClick={isInterest ? () => decreaseInterest(props.eventId) : () => increaseInterest()}
                    >
                        {isInterest ? "Interested" : "Interested?"}
                    </Button>
                    <Button startIcon={<ShareIcon />} onClick={props.handleOpenShare} sx={secondarySx}>
                        Share
                    </Button>
                    {IsOwner && (
                        <>
                            <Button startIcon={<BorderColorOutlinedIcon />} onClick={handleOpen} sx={secondarySx}>
                                Edit
                            </Button>
                            <Button startIcon={<DeleteOutlineOutlinedIcon />} onClick={() => setOpenAskPop(true)} sx={secondarySx}>
                                Delete
                            </Button>
                        </>
                    )}
                </Box>
            </Paper>
        </div>
    );
}
