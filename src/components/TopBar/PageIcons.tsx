import { Box, Tooltip } from "@mui/material";
import { NavLink } from "react-router-dom";
import { mainNavItems } from "../Layout/navItems";

interface IData {
    userId?: string;
    IsAdmin: boolean;
}

/** Facebook-style centered navigation tabs: icon only, underline on the active tab. Hidden below md. */
export default function PageIcons(props: IData) {
    const tabs = mainNavItems(props.userId, props.IsAdmin).filter((item) => !item.shortcutOnly);

    return (
        <Box component="nav" aria-label="Main" sx={{ display: { xs: "none", md: "flex" }, height: 56 }}>
            {tabs.map((tab) => (
                <Tooltip key={tab.key} title={tab.label}>
                    <NavLink to={tab.to} end={tab.end} aria-label={tab.label} style={{ display: "flex", borderRadius: 8 }}>
                        {({ isActive }) => {
                            const Icon = isActive ? tab.activeIcon : tab.icon;
                            return (
                                <Box
                                    sx={{
                                        position: "relative",
                                        width: { md: 72, lg: 104 },
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        color: isActive ? "primary.main" : "text.secondary",
                                        "&::after": isActive
                                            ? {
                                                content: '""',
                                                position: "absolute",
                                                left: 4,
                                                right: 4,
                                                bottom: 0,
                                                height: 3,
                                                borderRadius: "3px 3px 0 0",
                                                bgcolor: "primary.main",
                                            }
                                            : undefined,
                                    }}
                                >
                                    <Box
                                        sx={{
                                            width: "100%",
                                            height: 48,
                                            mx: 0.5,
                                            borderRadius: 2,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            "&:hover": isActive ? undefined : { bgcolor: "var(--app-surface-hover)" },
                                        }}
                                    >
                                        <Icon sx={{ fontSize: 28 }} />
                                    </Box>
                                </Box>
                            );
                        }}
                    </NavLink>
                </Tooltip>
            ))}
        </Box>
    );
}
