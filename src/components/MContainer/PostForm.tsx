import { useEffect, useState } from "react";
import { Avatar, Divider, Box, Button, Modal } from "@mui/material";
import InsertPhotoIcon from "@mui/icons-material/InsertPhoto";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import CreatePost from "./CreatePost";
import { User } from "../../interface/User";
import { api } from "../../data";

const composerActionSx = {
    flex: 1,
    color: "text.secondary",
    fontSize: 15,
    py: 1,
    "& .MuiButton-startIcon > *:nth-of-type(1)": { fontSize: 24 },
    "&:hover": { bgcolor: "var(--app-surface-hover)" },
};

interface IData {
    inFoUser: User[];
}

export default function PostForm({
    inFoUser,
}: IData) {
    const [openCreatePost, setOpenCreatePost] = useState(false);
    const [imageUrls, setImageUrls] = useState<string[]>([]);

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
    }, []);

    const handletOpenCratePost = () => setOpenCreatePost(true);
    const handleCloseCratePost = () => setOpenCreatePost(false);

    return (
        <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Modal
                open={openCreatePost}
                onClose={handleCloseCratePost}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box>
                    <CreatePost
                        handleCloseCratePost={handleCloseCratePost}
                    />
                </Box>
            </Modal>
            {inFoUser.map((u) => (
                <Box key={u.uid} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Avatar
                        alt={`${u.firstName} ${u.lastName}`}
                        src={imageUrls.find((item) => item.includes(u.profilePhoto ?? ""))}
                        sx={{ width: 40, height: 40 }}
                    />
                    <Box
                        component="button"
                        type="button"
                        onClick={handletOpenCratePost}
                        sx={{
                            flexGrow: 1,
                            height: 40,
                            px: 1.5,
                            border: 0,
                            borderRadius: "999px",
                            textAlign: "left",
                            font: "inherit",
                            fontSize: 17,
                            cursor: "pointer",
                            color: "text.secondary",
                            bgcolor: "var(--app-surface)",
                            "&:hover": { bgcolor: "var(--app-surface-strong)" },
                        }}
                    >
                        {`What's on your mind, ${u.firstName}?`}
                    </Box>
                </Box>
            ))}
            <Divider sx={{ mt: 1.5, mb: 1 }} />
            <Box sx={{ display: "flex", gap: 0.5 }}>
                <Button onClick={handletOpenCratePost} startIcon={<InsertPhotoIcon sx={{ color: "#45BD62" }} />} sx={composerActionSx}>
                    Photo
                </Button>
                <Button onClick={handletOpenCratePost} startIcon={<LocationOnIcon sx={{ color: "#F5533D" }} />} sx={composerActionSx}>
                    Location
                </Button>
                <Button onClick={handletOpenCratePost} startIcon={<EmojiEmotionsIcon sx={{ color: "#F7B928" }} />} sx={composerActionSx}>
                    Feeling
                </Button>
            </Box>
        </Box>
    );
}
