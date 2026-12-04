import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Avatar, Box, Button, Modal, Badge, IconButton, Typography } from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import PersonRemoveIcon from "@mui/icons-material/PersonRemove";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import { User } from "../../interface/User";
import EditProfile from "./EditProfile";
import AddAPhotoIcon from "@mui/icons-material/AddAPhoto";
import PopupAlert from "../PopupAlert";
import UploadProfile from "./UploadProfile";
import { useParams } from "react-router-dom";
import heic2any from "heic2any";
import Loading from "../Loading";
import { validExtensions } from "../../helper/ImageLastName";
import { resizeImage } from "../Functions/ResizeImage";
import { handleAddFriend } from "../Functions/AddUnFriend";
import { api } from "../../data";

interface IData {
    userId: string;
}

// eslint-disable-next-line react-refresh/only-export-components
export const removeSpacesBetweenWords = (inputString: string) => {
    return inputString.replace(/\s+/g, '');
};

export default function ProfileInfo(props: IData) {
    const [open, setOpen] = useState(false);
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [loginUser, setLoginUser] = useState<User[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [openPre, setOpenPre] = useState(false);
    const { userId } = useParams();
    const [previewImages, setPreviewImages] = useState<string>('');
    const [openLoading, setLopenLoading] = useState(false);
    const [imageUpload, setImageUpload] = useState<File | null>(null);
    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const [reFresh, setReFresh] = useState(0);

    useEffect(() => {
        const unsubscribe = api.users.watchOne(props.userId, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [props.userId, reFresh]);

    useEffect(() => {
        const unsubscribe = api.users.watchOne(userInfo.uid, (user) => setLoginUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [userInfo.uid, reFresh]);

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
    }, [reFresh]);

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const handleOpenPre = () => setOpenPre(true);
    const handleClosePre = () => setOpenPre(false);

    const unFriendOtherSide = async (id: string) => {
        const IndexFriend = loginUser.map((user) => user.friendList?.findIndex((index) => index.friendId === id)).flat();
        try {
            const doc = await api.users.get(props.userId);
            if (doc) {
                const friendData = { ...doc } as User;
                if (friendData.friendList !== undefined) {
                    const updateFriend = [...friendData.friendList];
                    IndexFriend.forEach((index) => {
                        updateFriend.splice(index ?? 0, 1);
                    });
                    const updatedData = { ...friendData, friendList: updateFriend };
                    await api.users.update(props.userId, updatedData);
                }
            } else {
                console.log("No post found with the specified ID");
            }
        } catch (error) {
            console.error("Error deleting friend:", error);
        }
    };

    const unFriend = async (id: string) => {
        const IndexFriend = inFoUser.map((user) => user.friendList?.findIndex((index) => index.friendId === id)).flat();
        try {
            const doc = await api.users.get(userInfo.uid);
            if (doc) {
                const friendData = { ...doc } as User;
                if (friendData.friendList !== undefined) {
                    const updateFriend = [...friendData.friendList];
                    IndexFriend.forEach((index) => {
                        updateFriend.splice(index ?? 0, 1);
                    });
                    const updatedData = { ...friendData, friendList: updateFriend };
                    await api.users.update(userInfo.uid, updatedData);
                }
                unFriendOtherSide(props.userId ? props.userId : "");
                PopupAlert("Unfriend successfully", "success");
            } else {
                console.log("No post found with the specified ID");
            }
        } catch (error) {
            console.error("Error deleting friend:", error);
        }
    };

    const handleUploadClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleUpload = async () => {
        setLopenLoading(true);
        if (imageUpload == null) return;
        const resizedImage = await resizeImage(imageUpload, 800, 600);
        const fileName = removeSpacesBetweenWords(imageUpload.name);
        api.files.upload(`${userId}${fileName}`, resizedImage).then(() => {
            handleEditPhotoProfile(`${userId}${imageUpload.name}`);
        });
    };

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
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
                    handleOpenPre();
                }
            } catch (error) {
                console.error(error);
            }
        } else if (isExtensionValid) {
            const selectedFile = event.target.files?.[0];
            if (selectedFile) {
                reader.onloadend = () => {
                    setPreviewImages(reader.result as string);
                };
                reader.readAsDataURL(selectedFile);
                handleOpenPre();
                setImageUpload(selectedFile);
            }
        } else {
            PopupAlert("Sorry, this website can only upload picture", "warning");
        }
    };

    const handleClearImage = () => {
        setPreviewImages('');
        handleClosePre();
    };

    const handleEditPhotoProfile = async (picPatch: string) => {
        try {
            const doc = await api.users.get(userId ?? "");

            if (doc) {
                await api.users.update(userId ?? "", {
                    profilePhoto: removeSpacesBetweenWords(picPatch),
                });
                handleClearImage();
                setReFresh(pre => pre + 1);
                PopupAlert("Upload photo successfully", "success");
                setLopenLoading(false);
            } else {
                console.log("Profile does not exist");
            }
        } catch (error) {
            console.error("Error updating profile: ", error);
        }
    };

    return (
        <>
            <Loading
                openLoading={openLoading}
            />
            <UploadProfile
                openPre={openPre}
                previewImages={previewImages}
                handleClearImage={handleClearImage}
                handleClosePre={handleClosePre}
                handleUpload={handleUpload}
            />
            {inFoUser.map((user) => (
                <Box
                    key={user.uid}
                    sx={{
                        px: { xs: 2, md: 4 },
                        pb: 2,
                        display: "flex",
                        flexDirection: { xs: "column", md: "row" },
                        alignItems: { xs: "center", md: "flex-end" },
                        gap: { xs: 1, md: 2 },
                    }}
                >
                    <Modal
                        open={open}
                        onClose={handleClose}
                        aria-labelledby="modal-modal-title"
                        aria-describedby="modal-modal-description"
                    >
                        <Box>
                            <EditProfile
                                closeEdit={handleClose}
                                userId={user.uid}
                                username={user.username}
                                firstName={user.firstName}
                                lastName={user.lastName}
                                email={user.email}
                                aboutMe={user.aboutMe}
                                faculty={user.faculty}
                                instagram={user.instagram}
                                statusDefault={user.status}
                                yearDefault={user.year}
                            />
                        </Box>
                    </Modal>
                    <Badge
                        overlap="circular"
                        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                        badgeContent={
                            <Box onClick={handleUploadClick}>
                                {user.uid == userInfo.uid && (
                                    <IconButton
                                        aria-label="Change profile picture"
                                        sx={{
                                            width: 36,
                                            height: 36,
                                            bgcolor: "var(--app-surface-strong)",
                                            color: "var(--app-text)",
                                            "&:hover": { bgcolor: "var(--app-divider)" },
                                        }}
                                    >
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                            multiple
                                            hidden
                                            accept="*"
                                        />
                                        <AddAPhotoIcon fontSize="small" />
                                    </IconButton>
                                )}
                            </Box>
                        }
                    >
                        <Avatar
                            src={imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))}
                            sx={{
                                width: { xs: 140, md: 168 },
                                height: { xs: 140, md: 168 },
                                mt: { xs: -9, md: -4 },
                                border: "4px solid var(--app-paper)",
                                fontSize: 56,
                            }}
                        />
                    </Badge>
                    <Box sx={{ flexGrow: 1, textAlign: { xs: "center", md: "left" }, pb: { md: 1 } }}>
                        <Typography sx={{ fontSize: { xs: 26, md: 32 }, fontWeight: 700, lineHeight: 1.2, color: "text.primary" }}>
                            {`${user.firstName} ${user.lastName}`}
                        </Typography>
                        <Typography sx={{ color: "text.secondary", fontWeight: 600, fontSize: 15 }}>
                            {`${user.friendList?.length ?? 0} friends`}
                            {user.username ? ` · @${user.username}` : ""}
                        </Typography>
                    </Box>
                    <Box sx={{ pb: { md: 1 } }}>
                        {userInfo.uid == user.uid ? (
                            <Button
                                startIcon={<BorderColorOutlinedIcon fontSize="small" />}
                                onClick={handleOpen}
                                sx={{
                                bgcolor: "var(--app-surface-strong)",
                                color: "var(--app-text)",
                                "&:hover": { bgcolor: "var(--app-divider)" },
                            }}
                            >
                                Edit profile
                            </Button>
                        ) : (user.friendList?.some((friend) => friend.friendId === userInfo.uid)) ? (
                            <Button
                                startIcon={<PersonRemoveIcon fontSize="small" />}
                                onClick={() => unFriend(props.userId ?? "")}
                                sx={{
                                bgcolor: "var(--app-surface-strong)",
                                color: "var(--app-text)",
                                "&:hover": { bgcolor: "var(--app-divider)" },
                            }}
                            >
                                Unfriend
                            </Button>
                        ) : (
                            <Button
                                variant="contained"
                                startIcon={<PersonAddIcon fontSize="small" />}
                                onClick={() => handleAddFriend(userId, userInfo.uid)}
                            >
                                Add friend
                            </Button>
                        )}
                    </Box>
                </Box>
            ))}
        </>
    );
}
