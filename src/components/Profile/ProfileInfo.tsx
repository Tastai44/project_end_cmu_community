import { ChangeEvent, useEffect, useMemo, useRef, useState, MouseEvent } from "react";
import { AvatarGroup, Box, Button, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Modal, Tooltip, Typography } from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import PersonRemoveIcon from "@mui/icons-material/PersonRemove";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import ChatBubbleIcon from "@mui/icons-material/ChatBubble";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import AddAPhotoIcon from "@mui/icons-material/AddAPhoto";
import { Link as RouterLink } from "react-router-dom";
import { User } from "../../interface/User";
import EditProfile from "./EditProfile";
import PopupAlert from "../PopupAlert";
import UploadProfile from "./UploadProfile";
import Loading from "../Loading";
import AskPopup from "../AskPopup";
import ChatBox from "../Chat/ChatBox";
import { resizeImage } from "../Functions/ResizeImage";
import { handleAddFriend } from "../Functions/AddUnFriend";
import { api } from "../../data";
import { UserAvatar } from "../ui";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { readImageFile, removeSpacesBetweenWords } from "./imageFile";

// Re-exported for the many components that import it from here.
// eslint-disable-next-line react-refresh/only-export-components
export { removeSpacesBetweenWords };

const secondaryButtonSx = {
    bgcolor: "var(--app-surface-strong)",
    color: "var(--app-text)",
    "&:hover": { bgcolor: "var(--app-divider)" },
};

/** Avatar, name, friend summary and the actions for this profile (edit / add friend / friends menu / message). */
export default function ProfileInfo({ user }: { user: User }) {
    const { user: viewer, uid: viewerId } = useCurrentUser();
    const [openEdit, setOpenEdit] = useState(false);
    const [openChat, setOpenChat] = useState(false);
    const [openAskUnfriend, setOpenAskUnfriend] = useState(false);
    const [friendsMenu, setFriendsMenu] = useState<null | HTMLElement>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [openPre, setOpenPre] = useState(false);
    const [previewImages, setPreviewImages] = useState<string>('');
    const [openLoading, setLopenLoading] = useState(false);
    const [imageUpload, setImageUpload] = useState<File | null>(null);
    const [friends, setFriends] = useState<User[]>([]);

    const isOwner = viewerId === user.uid;
    const isFriend = user.friendList?.some((friend) => friend.friendId === viewerId) ?? false;
    const fullName = `${user.firstName} ${user.lastName}`;
    const friendIds = useMemo(() => user.friendList?.map((friend) => friend.friendId) ?? [], [user.friendList]);
    const mutualCount = isOwner ? 0 : friendIds.filter((id) => viewer?.friendList?.some((friend) => friend.friendId === id)).length;

    useEffect(() => {
        if (friendIds.length === 0) {
            setFriends([]);
            return;
        }
        return api.users.watch({ uids: friendIds }, setFriends);
    }, [friendIds]);

    const unFriend = async () => {
        if (!viewerId) return;
        try {
            // Removes the friendship on both sides, by id.
            await api.users.removeFriend(viewerId, user.uid);
            PopupAlert("Unfriend successfully", "success");
        } catch (error) {
            console.error("Error deleting friend:", error);
            PopupAlert("Couldn't unfriend. Please try again.", "error");
        }
    };

    const handleUpload = async () => {
        if (imageUpload == null) return;
        setLopenLoading(true);
        try {
            const resizedImage = await resizeImage(imageUpload, 800, 600);
            const fileName = `${user.uid}${removeSpacesBetweenWords(imageUpload.name)}`;
            await api.files.upload(fileName, resizedImage);
            await api.users.update(user.uid, { profilePhoto: fileName });
            handleClearImage();
            PopupAlert("Profile picture updated", "success");
        } catch (error) {
            console.error("Error updating profile: ", error);
            PopupAlert("Couldn't update your profile picture. Please try again.", "error");
        } finally {
            setLopenLoading(false);
        }
    };

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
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
            event.target.value = "";
        }
    };

    const handleClearImage = () => {
        setPreviewImages('');
        setOpenPre(false);
    };

    const details = [user.faculty, user.year ? `Year ${user.year}` : ""].filter(Boolean).join(" · ");

    return (
        <>
            <Loading openLoading={openLoading} />
            <UploadProfile
                openPre={openPre}
                previewImages={previewImages}
                handleClearImage={handleClearImage}
                handleClosePre={() => setOpenPre(false)}
                handleUpload={handleUpload}
            />
            <EditProfile open={openEdit} onClose={() => setOpenEdit(false)} user={user} />
            <Modal open={openChat} onClose={() => setOpenChat(false)} aria-label={`Chat with ${fullName}`}>
                <Box>
                    <ChatBox uId={user.uid} handleClose={() => setOpenChat(false)} />
                </Box>
            </Modal>
            <Modal open={openAskUnfriend} onClose={() => setOpenAskUnfriend(false)} aria-label={`Unfriend ${fullName}?`}>
                <Box>
                    <AskPopup
                        handleCloseAsk={() => setOpenAskUnfriend(false)}
                        handleDelete={() => {
                            setOpenAskUnfriend(false);
                            unFriend();
                        }}
                    />
                </Box>
            </Modal>

            <Box
                sx={{
                    px: { xs: 2, md: 4 },
                    pb: 2,
                    display: "flex",
                    flexDirection: { xs: "column", md: "row" },
                    alignItems: { xs: "center", md: "flex-end" },
                    gap: { xs: 1, md: 2 },
                }}
            >
                <Box sx={{ position: "relative", mt: { xs: -9, md: -4 }, flexShrink: 0 }}>
                    <UserAvatar
                        name={fullName}
                        photo={user.profilePhoto}
                        size={168}
                        sx={{ width: { xs: 140, md: 168 }, height: { xs: 140, md: 168 }, border: "4px solid var(--app-paper)", fontSize: 56 }}
                    />
                    {isOwner && (
                        <>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} hidden accept="image/*,.heic" />
                            <Tooltip title="Change profile picture">
                                <IconButton
                                    onClick={() => fileInputRef.current?.click()}
                                    aria-label="Change profile picture"
                                    sx={{ position: "absolute", right: 8, bottom: 8, width: 36, height: 36, ...secondaryButtonSx }}
                                >
                                    <AddAPhotoIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </>
                    )}
                </Box>

                <Box sx={{ flexGrow: 1, minWidth: 0, textAlign: { xs: "center", md: "left" }, pb: { md: 1 } }}>
                    <Typography variant="h1" sx={{ fontSize: { xs: 26, md: 32 } }}>
                        {fullName}
                    </Typography>
                    <Typography variant="subtitle1" color="text.secondary" component="div">
                        <Box component={RouterLink} to={`/friends/${user.uid}`} sx={{ "&:hover": { textDecoration: "underline" } }}>
                            {friendIds.length} {friendIds.length === 1 ? "friend" : "friends"}
                        </Box>
                        {mutualCount > 0 && ` · ${mutualCount} mutual`}
                        {user.username ? ` · @${user.username}` : ""}
                    </Typography>
                    {details && (
                        <Typography variant="body2" color="text.secondary">
                            {details}
                        </Typography>
                    )}
                    {friends.length > 0 && (
                        <AvatarGroup
                            max={8}
                            total={friends.length}
                            sx={{ justifyContent: { xs: "center", md: "flex-end" }, flexDirection: "row-reverse", mt: 1, "& .MuiAvatar-root": { width: 32, height: 32, fontSize: 13, border: "2px solid var(--app-paper)" } }}
                        >
                            {friends.slice(0, 8).map((friend) => (
                                <Tooltip key={friend.uid} title={`${friend.firstName} ${friend.lastName}`}>
                                    <Box component={RouterLink} to={`/profileBlog/${friend.uid}`} sx={{ display: "flex", borderRadius: "50%", ml: -1 }}>
                                        <UserAvatar name={`${friend.firstName} ${friend.lastName}`} photo={friend.profilePhoto} size={32} />
                                    </Box>
                                </Tooltip>
                            ))}
                        </AvatarGroup>
                    )}
                </Box>

                <Box sx={{ pb: { md: 1 }, display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "center" }}>
                    {isOwner ? (
                        <Button startIcon={<BorderColorOutlinedIcon fontSize="small" />} onClick={() => setOpenEdit(true)} sx={secondaryButtonSx}>
                            Edit profile
                        </Button>
                    ) : (
                        <>
                            {isFriend ? (
                                <>
                                    <Button
                                        startIcon={<HowToRegIcon fontSize="small" />}
                                        endIcon={<ExpandMoreIcon fontSize="small" />}
                                        onClick={(event: MouseEvent<HTMLElement>) => setFriendsMenu(event.currentTarget)}
                                        aria-haspopup="menu"
                                        aria-expanded={Boolean(friendsMenu)}
                                        sx={secondaryButtonSx}
                                    >
                                        Friends
                                    </Button>
                                    <Menu anchorEl={friendsMenu} open={Boolean(friendsMenu)} onClose={() => setFriendsMenu(null)}>
                                        <MenuItem
                                            onClick={() => {
                                                setFriendsMenu(null);
                                                setOpenAskUnfriend(true);
                                            }}
                                        >
                                            <ListItemIcon><PersonRemoveIcon fontSize="small" /></ListItemIcon>
                                            <ListItemText primary="Unfriend" />
                                        </MenuItem>
                                    </Menu>
                                </>
                            ) : (
                                <Button variant="contained" startIcon={<PersonAddIcon fontSize="small" />} onClick={() => viewerId && handleAddFriend(user.uid, viewerId)}>
                                    Add friend
                                </Button>
                            )}
                            <Button
                                startIcon={<ChatBubbleIcon fontSize="small" />}
                                onClick={() => setOpenChat(true)}
                                variant={isFriend ? "contained" : "text"}
                                sx={isFriend ? undefined : secondaryButtonSx}
                            >
                                Message
                            </Button>
                        </>
                    )}
                </Box>
            </Box>
        </>
    );
}
