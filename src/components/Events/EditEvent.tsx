import { useState, ChangeEvent, useEffect, useRef } from "react";
import {
    Autocomplete,
    FormControl,
    IconButton,
    ImageList,
    ImageListItem,
    InputLabel,
    MenuItem,
} from "@mui/material";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import CancelIcon from "@mui/icons-material/Cancel";
import LockIcon from "@mui/icons-material/Lock";
import GroupIcon from "@mui/icons-material/Group";
import PublicIcon from "@mui/icons-material/Public";

import PopupAlert from "../PopupAlert";
import { locations } from "../../helper/CMULocations";
import { styleBox } from "../../utils/styleBox";
import AddAPhotoIcon from '@mui/icons-material/AddAPhoto';
import { heic2any } from "../../helper/heic";
import Loading from "../Loading";
import { removeSpacesBetweenWords } from "../Profile/ProfileInfo";
import { resizeImage } from "../Functions/ResizeImage";
import { validExtensions } from "../../helper/ImageLastName";
import { api } from "../../data";
import { FormActions, FormHeader } from "../ui";
import { localDateInput } from "../../helper/eventDate";

interface Ihandle {
    closeAdd: () => void;
    handleReFreshImage: () => void;
    imageUrls: string[];
}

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
    details: string;
    status: string;
    location: string;
}

export default function EditEvent(props: IData & Ihandle) {
    const [userId, setUserId] = useState("");
    const [location, setLocation] = useState(props.location);
    const [status, setStatus] = useState(`${props.status}`);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [previewImages, setPreviewImages] = useState<string>('');
    const [oldPicture, setOldPicture] = useState<string>(props.coverPhoto);
    const [openLoading, setLopenLoading] = useState(false);
    const [imageUpload, setImageUpload] = useState<File | null>(null);

    const initialState = {
        eventId: "",
        title: props.title,
        startDate: props.startDate,
        startTime: props.startTime,
        endDate: props.endDate,
        endTime: props.endTime,
        topic: props.topic,
        ageRage: props.ageRage,
        details: props.details,
        status: props.status,
        location: props.location,
        coverPhoto: props.coverPhoto,
    };
    const [event, setEvent] = useState<IData>(initialState);

    useEffect(() => {
        const getUerInfo = localStorage.getItem("user");
        const tmp = JSON.parse(getUerInfo ? getUerInfo : "");
        setUserId(tmp.uid);
    }, []);

    const handleChangeLocation = (
        _event: ChangeEvent<unknown>,
        newValue: string | null
    ) => {
        if (newValue) {
            setLocation(newValue);
        }
    };

    const handleChange = (event: SelectChangeEvent) => {
        setStatus(event.target.value as string);
    };

    const handleClearImage = () => {
        setPreviewImages('');
        setOldPicture('NoPhoto');
    };
    const handleUploadClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };
    const handleUpload = async () => {
        if (imageUpload == null) return;
        const resizedImage = await resizeImage(imageUpload, 800, 600);
        const fileName = removeSpacesBetweenWords(imageUpload.name);
        api.files.upload(`event_${userId}${fileName}`, resizedImage).then(() => {
            props.handleReFreshImage();
        });
    };

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        setLopenLoading(true);
        setPreviewImages('');
        const fileInput = event.target;
        const fileName = fileInput.value;
        const fileNameExt = fileName.substr(fileName.lastIndexOf('.') + 1);
        const reader = new FileReader();
        const isExtensionValid = validExtensions.includes(fileNameExt.toLowerCase());

        if (fileNameExt === 'heic' || fileNameExt === 'HEIC') {
            const blob = fileInput.files?.[0];
            try {
                if (blob) {
                    const resultBlob = await heic2any({ blob, toType: 'image/jpg' }) as BlobPart;
                    const file = new File([resultBlob], `${event.target.files?.[0].name.split('.')[0]}.jpg`, {
                        type: 'image/jpeg',
                        lastModified: new Date().getTime(),
                    });
                    setImageUpload(file);
                    reader.onloadend = () => {
                        setPreviewImages(reader.result as string);
                    };
                    reader.readAsDataURL(file);
                }
            } catch (error) {
                console.error(error);
                PopupAlert("Couldn't read that photo. Try a JPG or PNG.", "error");
            }
        } else if (isExtensionValid) {
            const selectedFile = event.target.files?.[0];
            if (selectedFile) {
                reader.onloadend = () => {
                    setPreviewImages(reader.result as string);
                };
                reader.readAsDataURL(selectedFile);
                setImageUpload(selectedFile);
            }
        } else {
            PopupAlert("Sorry, this website can only upload picture", "warning");
        }
        setLopenLoading(false);
    };

    const clearState = () => {
        setEvent({ ...initialState });
        handleClearImage();
    };
    const handleChangeEvent = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = event.target;
        setEvent((prevEvent) => ({
            ...prevEvent,
            [name]: value,
        }));
    };

    const handleEditEvent = () => {
        setLopenLoading(true);
        const updatedEvent = {
            title: event.title,
            startDate: event.startDate
                ? event.startDate
                : localDateInput(),
            startTime: event.startTime
                ? event.startTime
                : new Date().toLocaleTimeString("en-US", {
                    hour12: false,
                    hour: "2-digit",
                    minute: "2-digit",
                }),
            endDate: event.endDate
                ? event.endDate
                : localDateInput(),
            endTime: event.endTime
                ? event.endTime
                : new Date().toLocaleTimeString("en-US", {
                    hour12: false,
                    hour: "2-digit",
                    minute: "2-digit",
                }),
            topic: event.topic,
            ageRage: event.ageRage,
            details: event.details,
            // Same name handleUpload stores the file under.
            coverPhoto: imageUpload !== null ? `event_${userId}${removeSpacesBetweenWords(imageUpload.name)}` : props.coverPhoto,
            status: status,
            location: location,
            updateAt: new Date().toLocaleString(),
        };

        if (imageUpload) {
            handleUpload();
        }

        try {
            api.events.get(props.eventId)
                .then(async (docSnap) => {
                    if (docSnap && docSnap.owner === userId) {
                        await api.events.update(props.eventId, updatedEvent);
                        clearState();
                        props.closeAdd();
                        PopupAlert("Event has edited successfully", "success");
                        setLopenLoading(false);
                    } else {
                        PopupAlert("Only the event host can edit this event", "warning");
                        setLopenLoading(false);
                    }
                })
                .catch((error) => {
                    console.error("Error fetching post: ", error);
                    PopupAlert("Couldn't save the event. Please try again.", "error");
                    setLopenLoading(false);
                });
        } catch (error) {
            console.error("Error updating post: ", error);
        }
    };

    const nowTime = new Date().toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" });
    const today = localDateInput();
    const endsAfterStart = `${event.endDate || today}T${event.endTime || nowTime}` >= `${event.startDate || today}T${event.startTime || nowTime}`;

    return (
        <Box sx={{ color: "var(--app-text)" }}>
            <Loading
                openLoading={openLoading}
            />
            <Box sx={styleBox} role="dialog" aria-labelledby="edit-event-title">
                <FormHeader id="edit-event-title" title="Edit event" onClose={props.closeAdd} />
                <Box sx={{ mt: 1 }}>
                    <TextField
                        name="title"
                        sx={{ width: "100%" }}
                        label="Title"
                        required
                        variant="outlined"
                        onChange={handleChangeEvent}
                        value={event.title}
                    />

                    <Box sx={{ display: "flex", gap: 1, mt: 1, mb: 1 }}>
                        <TextField
                            label="Start date"
                            InputLabelProps={{ shrink: true }}
                            name="startDate"
                            sx={{ width: "100%" }}
                            variant="outlined"
                            type="date"
                            onChange={handleChangeEvent}
                            value={event.startDate || localDateInput()}
                        />
                        <TextField
                            label="Start time"
                            InputLabelProps={{ shrink: true }}
                            name="startTime"
                            sx={{ width: "100%" }}
                            variant="outlined"
                            type="time"
                            onChange={handleChangeEvent}
                            value={
                                event.startTime ||
                                new Date().toLocaleTimeString("en-US", {
                                    hour12: false,
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })
                            }
                        />
                    </Box>

                    <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
                        <TextField
                            label="End date"
                            InputLabelProps={{ shrink: true }}
                            error={!endsAfterStart}
                            name="endDate"
                            sx={{ width: "100%" }}
                            variant="outlined"
                            type="date"
                            onChange={handleChangeEvent}
                            value={event.endDate || localDateInput()}
                        />
                        <TextField
                            label="End time"
                            InputLabelProps={{ shrink: true }}
                            error={!endsAfterStart}
                            name="endTime"
                            sx={{ width: "100%" }}
                            variant="outlined"
                            type="time"
                            onChange={handleChangeEvent}
                            value={
                                event.endTime ||
                                new Date().toLocaleTimeString("en-US", {
                                    hour12: false,
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })
                            }
                        />
                    </Box>

                    <Autocomplete
                        disablePortal
                        options={locations}
                        value={location || null}
                        onChange={handleChangeLocation}
                        isOptionEqualToValue={(option, value) => option === value}
                        sx={{ width: "100%", mb: 1 }}
                        renderInput={(params) => <TextField {...params} label="Location" />}
                    />
                    <TextField
                        name="topic"
                        sx={{ width: "100%", mb: 1 }}
                        label="Topic (hashtag)"
                        variant="outlined"
                        multiline
                        onChange={handleChangeEvent}
                        value={event.topic}
                    />
                    <Box sx={{ display: "flex", gap: 1 }}>
                        <FormControl sx={{ width: "50%" }}>
                            <InputLabel id="demo-simple-select">Status</InputLabel>
                            <Select
                                label="Status"
                                labelId="demo-simple-select-label"
                                id="demo-simple-select"
                                value={status}
                                onChange={handleChange}
                            >
                                <MenuItem value={"Private"}>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignContent: "end",
                                            gap: 0.5,
                                        }}
                                    >
                                        <LockIcon /> Private
                                    </Box>
                                </MenuItem>
                                <MenuItem value={"Friend"}>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignContent: "end",
                                            gap: 0.5,
                                        }}
                                    >
                                        <GroupIcon /> Friend
                                    </Box>
                                </MenuItem>
                                <MenuItem value={"Public"}>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignContent: "end",
                                            gap: 0.5,
                                        }}
                                    >
                                        <PublicIcon /> Public
                                    </Box>
                                </MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            name="ageRage"
                            sx={{ width: "50%", mb: 1 }}
                            label="Minimum age"
                            type="number"
                            variant="outlined"
                            multiline
                            onChange={handleChangeEvent}
                            value={event.ageRage}
                        />
                    </Box>
                    <TextField
                        name="details"
                        sx={{ width: "100%", mb: 1 }}
                        label="Details"
                        variant="outlined"
                        multiline
                        onChange={handleChangeEvent}
                        value={event.details}
                    />
                    <FormControl
                        sx={{ width: "100%", mb: 1 }}
                        variant="outlined"
                        onClick={handleUploadClick}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            multiple
                            hidden
                            accept="*"
                        />

                        <Box sx={{
                            p: 1, display: "flex", justifyContent: "center", textAlign: "center",
                            cursor: "pointer", "&:hover": { backgroundColor: "var(--app-surface)" },
                            border: "1px solid var(--app-divider)", borderRadius: "5px"
                        }}>
                            <Box sx={{ flexDirection: "column" }}>
                                <Box>
                                    <AddAPhotoIcon />
                                </Box>
                                <Box>
                                    Add cover photo
                                </Box>
                            </Box>

                        </Box>
                    </FormControl>
                </Box>
                {previewImages == "" ? (
                    <Box>
                        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                            <IconButton aria-label="Remove photo" onClick={handleClearImage}>
                                <CancelIcon />
                            </IconButton>
                        </Box>
                        <ImageList
                            sx={{ width: "100%", height: "auto", maxHeight: "400px" }}
                            cols={1}
                            rowHeight={160}
                        >
                            <ImageListItem>
                                <img src={props.imageUrls.find((item) => item.includes(oldPicture))} alt="Cover photo" loading="lazy" />
                            </ImageListItem>
                        </ImageList>
                    </Box>
                ) : (
                    <Box>
                        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                            <IconButton aria-label="Remove photo" onClick={handleClearImage}>
                                <CancelIcon />
                            </IconButton>
                        </Box>
                        <ImageList
                            sx={{ width: "100%", height: "auto", maxHeight: "400px" }}
                            cols={1}
                            rowHeight={160}
                        >
                            <ImageListItem>
                                <img src={previewImages} alt="Cover photo" loading="lazy" />
                            </ImageListItem>
                        </ImageList>
                    </Box>
                )}
                <FormActions
                    onCancel={props.closeAdd}
                    onSubmit={handleEditEvent}
                    submitLabel="Save"
                    busy={openLoading}
                    missing={[
                        ...(event.title.trim() ? [] : ["a title"]),
                        ...(endsAfterStart ? [] : ["an end time after the start"]),
                        ...(location ? [] : ["a location"]),
                    ]}
                />
            </Box>
        </Box>
    );
}
