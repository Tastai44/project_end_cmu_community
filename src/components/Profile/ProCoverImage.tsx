import { useState, useRef, ChangeEvent } from "react";
import { Box, Button } from "@mui/material";
import AddAPhotoIcon from "@mui/icons-material/AddAPhoto";
import { User } from "../../interface/User";
import ProfileInfo from "./ProfileInfo";
import Loading from "../Loading";
import UploadProfile from "./UploadProfile";
import { resizeImage } from "../Functions/ResizeImage";
import PopupAlert from "../PopupAlert";
import { api } from "../../data";
import { readImageFile, removeSpacesBetweenWords } from "./imageFile";
import { useImageUrls } from "../../hooks/useImageUrls";

/** Profile header: cover photo (the owner can change it) above the avatar, name and actions. */
export default function ProCoverImage({ user }: { user: User }) {
    const [openPre, setOpenPre] = useState(false);
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [previewImages, setPreviewImages] = useState<string>('');
    const [openLoading, setLopenLoading] = useState(false);
    const [imageUpload, setImageUpload] = useState<File | null>(null);
    const { urlFor } = useImageUrls();
    const isOwner = userInfo?.uid === user.uid;
    const coverUrl = urlFor(user.coverPhoto);

    const handleUpload = async (): Promise<void> => {
        if (imageUpload == null) return;
        setLopenLoading(true);
        try {
            const resizedImage = await resizeImage(imageUpload, 800, 600);
            const fileName = `${user.uid}${removeSpacesBetweenWords(imageUpload.name)}`;
            await api.files.upload(fileName, resizedImage);
            await api.users.update(user.uid, { coverPhoto: fileName });
            handleClearImage();
            PopupAlert("Cover photo updated", "success");
        } catch (error) {
            console.error("Error updating cover photo: ", error);
            PopupAlert("Couldn't update your cover photo. Please try again.", "error");
        } finally {
            setLopenLoading(false);
        }
    };

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        setLopenLoading(true);
        try {
            const picked = await readImageFile(event.target);
            if (!picked) {
                PopupAlert("Please choose an image file (JPG, PNG, GIF, WebP or HEIC).", "warning");
                return;
            }
            setImageUpload(picked.file);
            setPreviewImages(picked.preview);
            setOpenPre(true);
        } catch (error) {
            console.error(error);
            PopupAlert("Couldn't read that image. Please try another one.", "error");
        } finally {
            setLopenLoading(false);
            event.target.value = "";
        }
    };

    const handleClosePre = () => setOpenPre(false);
    const handleClearImage = () => {
        setPreviewImages('');
        handleClosePre();
    };

    return (
        <>
            <Loading openLoading={openLoading} />
            <UploadProfile
                openPre={openPre}
                previewImages={previewImages}
                handleClearImage={handleClearImage}
                handleClosePre={handleClosePre}
                handleUpload={handleUpload}
            />
            <Box sx={{ position: "relative" }}>
                <Box
                    role={coverUrl ? "img" : undefined}
                    aria-label={coverUrl ? `${user.firstName} ${user.lastName}'s cover photo` : undefined}
                    sx={{
                        height: { xs: 180, sm: 260, md: 340 },
                        bgcolor: "var(--app-surface-strong)",
                        backgroundImage: coverUrl ? `url("${coverUrl}")` : "none",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        borderRadius: { xs: 0, md: "0 0 12px 12px" },
                    }}
                />
                {isOwner && (
                    <>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            hidden
                            accept="image/*,.heic"
                        />
                        <Button
                            onClick={() => fileInputRef.current?.click()}
                            startIcon={<AddAPhotoIcon />}
                            aria-label={user.coverPhoto ? "Edit cover photo" : "Add cover photo"}
                            sx={{
                                position: "absolute",
                                right: { xs: 12, md: 16 },
                                top: { xs: 12, md: "auto" },
                                bottom: { xs: "auto", md: 16 },
                                bgcolor: "var(--app-paper)",
                                color: "var(--app-text)",
                                boxShadow: "var(--app-shadow)",
                                "&:hover": { bgcolor: "var(--app-surface-hover)" },
                                "& .MuiButton-startIcon": { mr: { xs: 0, sm: 1 } },
                            }}
                        >
                            <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                                {user.coverPhoto ? "Edit cover photo" : "Add cover photo"}
                            </Box>
                        </Button>
                    </>
                )}
            </Box>
            <ProfileInfo user={user} />
        </>
    );
}
