import { Box, Drawer, IconButton, List, Paper, Switch, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LogoutIcon from '@mui/icons-material/Logout';
import { NavLink } from 'react-router-dom';
import { User } from '../../interface/User';
import { useColorMode } from '../../utils/ColorModeContext';
import { mainNavItems } from '../Layout/navItems';
import { NavRow, UserAvatar } from '../ui';

interface IData {
    openMenu: boolean;
    inFoUser: User[];
    userId: string;
    IsAdmin: boolean;
    /** Toggles the menu (used to close it). */
    handleOpenMenu: () => void;
    handleLogout: () => void;
}

/** Mobile "Menu" drawer (opened from the bottom bar): profile, every destination, dark mode and log out. */
export default function SmallMenu(props: IData) {
    const { mode, toggleColorMode } = useColorMode();
    const user = props.inFoUser[0];
    const fullName = user ? `${user.firstName} ${user.lastName}` : "";
    const close = props.handleOpenMenu;

    return (
        <Drawer
            anchor="right"
            open={props.openMenu}
            onClose={close}
            PaperProps={{ sx: { width: { xs: "100%", sm: 400 }, bgcolor: "background.default", borderRadius: 0 } }}
        >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2, py: 1.5 }}>
                <Typography variant="h2" component="h1">Menu</Typography>
                <IconButton onClick={close} aria-label="Close menu" sx={{ bgcolor: "var(--app-surface-strong)" }}>
                    <CloseIcon />
                </IconButton>
            </Box>

            <Box sx={{ px: 2, pb: 3, display: "flex", flexDirection: "column", gap: 2 }}>
                {user && (
                    <Paper sx={{ p: 0.5 }}>
                        <List disablePadding>
                            <NavRow
                                to={`/profileBlog/${props.userId}`}
                                onClick={close}
                                label={fullName}
                                secondary="See your profile"
                                rawIcon
                                icon={<UserAvatar name={fullName} photo={user.profilePhoto} size={40} />}
                            />
                        </List>
                    </Paper>
                )}

                <Box component="nav" aria-label="All pages" sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                    {mainNavItems(props.userId, props.IsAdmin).map((item) => (
                        <Paper
                            key={item.key}
                            component={NavLink}
                            to={item.to}
                            end={item.end}
                            onClick={close}
                            sx={{
                                p: 1.5,
                                minHeight: 76,
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between",
                                gap: 1,
                                color: "text.primary",
                                "&:hover": { bgcolor: "var(--app-surface-hover)" },
                                "&.active": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
                            }}
                        >
                            <item.activeIcon sx={{ color: item.color }} />
                            <Typography variant="subtitle1">{item.label}</Typography>
                        </Paper>
                    ))}
                </Box>

                <Paper sx={{ p: 0.5 }}>
                    <List disablePadding>
                        <NavRow
                            onClick={toggleColorMode}
                            label="Dark mode"
                            icon={<DarkModeIcon fontSize="small" />}
                            trailing={<Switch edge="end" checked={mode === "dark"} tabIndex={-1} inputProps={{ "aria-label": "Dark mode" }} />}
                        />
                        <NavRow
                            onClick={() => {
                                close();
                                props.handleLogout();
                            }}
                            label="Log out"
                            icon={<LogoutIcon fontSize="small" />}
                        />
                    </List>
                </Paper>
            </Box>
        </Drawer>
    );
}
