import { useState, MouseEvent } from "react";
import { Box, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Modal, Paper, Typography } from "@mui/material";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import PersonRemoveIcon from "@mui/icons-material/PersonRemove";
import { NavLink } from "react-router-dom";
import { User } from "../../interface/User";
import PopupAlert from "../PopupAlert";
import AskPopup from "../AskPopup";
import { api } from "../../data";
import { UserAvatar } from "../ui";

interface FriendCardProps {
    friend: User;
    /** Friends this person has in common with the viewer. */
    mutualCount: number;
    /** True when the viewer is looking at their own friend list (shows Unfriend). */
    canManage: boolean;
    viewerId?: string;
}

/** One friend in the profile Friends tab: avatar, name, mutual friends and (on your own list) an Unfriend menu. */
export default function FriendCard({ friend, mutualCount, canManage, viewerId }: FriendCardProps) {
    const [menu, setMenu] = useState<null | HTMLElement>(null);
    const [askUnfriend, setAskUnfriend] = useState(false);
    const name = `${friend.firstName} ${friend.lastName}`;
    const subtitle = [friend.faculty, mutualCount > 0 ? `${mutualCount} mutual ${mutualCount === 1 ? "friend" : "friends"}` : ""].filter(Boolean).join(" · ");

    const unFriend = async () => {
        if (!viewerId) return;
        try {
            // Removes the friendship on both sides, by id.
            await api.users.removeFriend(viewerId, friend.uid);
            PopupAlert("Unfriend successfully", "success");
        } catch (error) {
            console.error("Error deleting friend:", error);
            PopupAlert("Couldn't unfriend. Please try again.", "error");
        }
    };

    return (
        <Paper variant="outlined" sx={{ display: "flex", alignItems: "center", gap: 2, p: 1.5, bgcolor: "transparent", borderColor: "var(--app-divider)" }}>
            <NavLink to={`/profileBlog/${friend.uid}`} aria-label={name} style={{ display: "flex", flexShrink: 0 }}>
                <UserAvatar name={name} photo={friend.profilePhoto} size={72} sx={{ borderRadius: 2, fontSize: 28 }} />
            </NavLink>
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography
                    component={NavLink}
                    to={`/profileBlog/${friend.uid}`}
                    sx={{ display: "block", lineHeight: "24px", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", "&:hover": { textDecoration: "underline" } }}
                >
                    {name}
                </Typography>
                {subtitle && (
                    <Typography variant="body2" color="text.secondary" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {subtitle}
                    </Typography>
                )}
            </Box>
            {canManage && (
                <>
                    <IconButton
                        aria-label={`Options for ${name}`}
                        aria-haspopup="menu"
                        onClick={(event: MouseEvent<HTMLElement>) => setMenu(event.currentTarget)}
                    >
                        <MoreHorizIcon />
                    </IconButton>
                    <Menu anchorEl={menu} open={Boolean(menu)} onClose={() => setMenu(null)}>
                        <MenuItem
                            onClick={() => {
                                setMenu(null);
                                setAskUnfriend(true);
                            }}
                        >
                            <ListItemIcon><PersonRemoveIcon fontSize="small" /></ListItemIcon>
                            <ListItemText primary={`Unfriend ${friend.firstName}`} />
                        </MenuItem>
                    </Menu>
                    <Modal open={askUnfriend} onClose={() => setAskUnfriend(false)} aria-label={`Unfriend ${name}?`}>
                        <Box>
                            <AskPopup
                                handleCloseAsk={() => setAskUnfriend(false)}
                                handleDelete={() => {
                                    setAskUnfriend(false);
                                    unFriend();
                                }}
                            />
                        </Box>
                    </Modal>
                </>
            )}
        </Paper>
    );
}
