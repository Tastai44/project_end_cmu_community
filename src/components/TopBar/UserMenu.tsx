import { ReactNode } from 'react';
import { Logout } from '@mui/icons-material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import { Menu, MenuItem, Avatar, Typography, Divider, Box, Paper, Switch } from '@mui/material';
import { NavLink } from 'react-router-dom';
import { User } from '../../interface/User';
import { useColorMode } from '../../utils/ColorModeContext';

interface IData {
    anchorEl: null | HTMLElement;
    menuId: string;
    isMenuOpen: boolean;
    inFoUser: User[];
    userId: string;
    imageUrls: string[];
    handleMenuClose: () => void;
    handleLogout: () => void;
}

function RoundIcon({ children }: { children: ReactNode }) {
    return (
        <Box
            sx={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                bgcolor: "var(--app-surface-strong)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
            }}
        >
            {children}
        </Box>
    );
}

const rowSx = { gap: 1.5, py: 1, px: 1, mx: 1, borderRadius: 2, fontSize: 15, fontWeight: 500 };

/** Account menu: profile shortcut, dark mode switch and logout. */
export default function UserMenu(props: IData) {
    const { mode, toggleColorMode } = useColorMode();

    return (
        <Menu
            anchorEl={props.anchorEl}
            id={props.menuId}
            open={props.isMenuOpen}
            onClose={props.handleMenuClose}
            PaperProps={{ sx: { mt: 1, width: 340, maxWidth: "calc(100vw - 16px)", py: 1 } }}
            MenuListProps={{ sx: { py: 0 } }}
            transformOrigin={{ horizontal: "right", vertical: "top" }}
            anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        >
            <Paper sx={{ mx: 1.5, mb: 1.5, p: 0.5, boxShadow: "0 2px 12px rgba(0, 0, 0, 0.15)" }}>
                {props.inFoUser.map((m) => (
                    <MenuItem
                        key={m.uid}
                        component={NavLink}
                        to={`/profileBlog/${props.userId}`}
                        onClick={props.handleMenuClose}
                        sx={{ gap: 1.5, borderRadius: 2, py: 1 }}
                    >
                        <Avatar src={props.imageUrls.find((item) => item.includes(m.profilePhoto ?? ""))} />
                        <Box>
                            <Typography sx={{ fontWeight: 600, fontSize: 17 }}>{`${m.firstName} ${m.lastName}`}</Typography>
                            <Typography sx={{ fontSize: 13, color: "text.secondary" }}>See your profile</Typography>
                        </Box>
                    </MenuItem>
                ))}
            </Paper>
            <MenuItem onClick={toggleColorMode} sx={rowSx}>
                <RoundIcon>
                    <DarkModeIcon fontSize="small" />
                </RoundIcon>
                <Box sx={{ flexGrow: 1 }}>Dark mode</Box>
                <Switch
                    edge="end"
                    checked={mode === "dark"}
                    inputProps={{ "aria-label": "Dark mode" }}
                    tabIndex={-1}
                />
            </MenuItem>
            <Divider sx={{ my: 1, mx: 2 }} />
            <MenuItem
                onClick={() => {
                    props.handleMenuClose();
                    props.handleLogout();
                }}
                sx={rowSx}
            >
                <RoundIcon>
                    <Logout fontSize="small" />
                </RoundIcon>
                Log out
            </MenuItem>
        </Menu>
    );
}
