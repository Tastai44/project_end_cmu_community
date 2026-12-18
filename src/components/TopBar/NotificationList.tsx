import { Box, Button, Divider, Menu, Typography } from "@mui/material";
import { NavLink } from "react-router-dom";
import { INoti } from "../../interface/Notification";
import NotificationItems from "../Notifications/NotificationItems";
import { markAllNotificationsRead, visibleNotifications } from "../../helper/notifications";
import { useCurrentUser } from "../../hooks/useCurrentUser";

interface IData {
    mobileMoreAnchorEl: null | HTMLElement;
    mobileMenuId: string;
    isMobileMenuOpen: boolean;
    notifications: INoti[];
    /** Kept for the caller; rows resolve image URLs themselves. */
    imageUrls?: string[];
    handleMobileMenuClose: () => void;
    handleRefreshImage?: () => void;
}

const PREVIEW_COUNT = 8;

/** Bell dropdown: the newest notifications, "Mark all as read" and a link to the full page. */
export default function NotificationList(props: IData) {
    const { uid } = useCurrentUser();
    const visible = visibleNotifications(props.notifications, uid);
    const unread = visible.filter((noti) => !noti.isRead);

    return (
        <Menu
            anchorEl={props.mobileMoreAnchorEl}
            id={props.mobileMenuId}
            open={props.isMobileMenuOpen}
            onClose={props.handleMobileMenuClose}
            MenuListProps={{ "aria-label": "Notifications", sx: { py: 0 } }}
            PaperProps={{
                sx: {
                    mt: 1.5,
                    width: 380,
                    maxWidth: "calc(100vw - 16px)",
                    maxHeight: "min(560px, calc(100vh - 80px))",
                    boxShadow: "var(--app-shadow-menu)",
                },
            }}
            transformOrigin={{ horizontal: "right", vertical: "top" }}
            anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2, pt: 1.5, pb: 1 }}>
                <Typography variant="h2" sx={{ fontSize: 22 }}>Notifications</Typography>
                {unread.length > 0 && (
                    <Button size="small" onClick={() => markAllNotificationsRead(unread)}>
                        Mark all as read
                    </Button>
                )}
            </Box>
            {visible.length === 0 ? (
                <Box sx={{ p: 3, textAlign: "center", color: "text.secondary" }}>No notifications yet</Box>
            ) : (
                <Box sx={{ px: 0.5 }}>
                    <NotificationItems
                        dense
                        notifications={visible.slice(0, PREVIEW_COUNT)}
                        viewerId={uid ?? ""}
                        onNavigate={props.handleMobileMenuClose}
                    />
                </Box>
            )}
            <Divider />
            <Box sx={{ p: 1 }}>
                <Button fullWidth component={NavLink} to="/notifications" onClick={props.handleMobileMenuClose}>
                    See all notifications
                </Button>
            </Box>
        </Menu>
    );
}
