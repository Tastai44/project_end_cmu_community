import { Box, Button, Divider } from "@mui/material";
import UserAvatar from "../ui/UserAvatar";
import InsertPhotoIcon from "@mui/icons-material/InsertPhoto";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import { composerAccents } from "../../utils/accents";

interface ComposerBarProps {
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
    onOpen: () => void;
}

const actionSx = {
    flex: 1,
    color: "text.secondary",
    fontSize: 15,
    py: 1,
    "& .MuiButton-startIcon > *:nth-of-type(1)": { fontSize: 24 },
    "&:hover": { bgcolor: "var(--app-surface-hover)" },
};

/** Facebook-style "What's on your mind?" composer row with Photo / Location / Feeling shortcuts. */
export default function ComposerBar({ firstName, lastName, avatarUrl, onOpen }: ComposerBarProps) {
    return (
        <>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <UserAvatar name={`${firstName ?? ""} ${lastName ?? ""}`.trim()} src={avatarUrl} size={40} />
                <Box
                    component="button"
                    type="button"
                    onClick={onOpen}
                    sx={{
                        flexGrow: 1,
                        height: 40,
                        px: 1.5,
                        border: 0,
                        borderRadius: "999px",
                        textAlign: "left",
                        font: "inherit",
                        fontSize: { xs: 15, sm: 17 },
                        overflow: "hidden",
                        whiteSpace: "nowrap",
                        textOverflow: "ellipsis",
                        cursor: "pointer",
                        color: "text.secondary",
                        bgcolor: "var(--app-surface)",
                        "&:hover": { bgcolor: "var(--app-surface-strong)" },
                    }}
                >
                    {firstName ? `What's on your mind, ${firstName}?` : "What's on your mind?"}
                </Box>
            </Box>
            <Divider sx={{ mt: 1.5, mb: 1 }} />
            <Box sx={{ display: "flex", gap: 0.5 }}>
                <Button onClick={onOpen} startIcon={<InsertPhotoIcon sx={{ color: composerAccents.photo }} />} sx={actionSx}>
                    Photo
                </Button>
                <Button onClick={onOpen} startIcon={<LocationOnIcon sx={{ color: composerAccents.location }} />} sx={actionSx}>
                    Location
                </Button>
                <Button onClick={onOpen} startIcon={<EmojiEmotionsIcon sx={{ color: composerAccents.feeling }} />} sx={actionSx}>
                    Feeling
                </Button>
            </Box>
        </>
    );
}
