import { Box, SvgIconProps, Tooltip } from "@mui/material";
import { NavLink } from "react-router-dom";
import { ComponentType } from "react";
import HomeIcon from "@mui/icons-material/Home";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import GroupsIcon from "@mui/icons-material/Groups";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import EventIcon from "@mui/icons-material/Event";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import TagIcon from "@mui/icons-material/Tag";
import Diversity3Icon from "@mui/icons-material/Diversity3";
import Diversity3OutlinedIcon from "@mui/icons-material/Diversity3Outlined";
import FlagIcon from "@mui/icons-material/Flag";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";

interface IData {
    userId?: string;
    IsAdmin: boolean;
}

interface Tab {
    to: string;
    label: string;
    icon: ComponentType<SvgIconProps>;
    activeIcon: ComponentType<SvgIconProps>;
}

/** Facebook-style centered navigation tabs: icon only, underline on the active tab. Hidden below md. */
export default function PageIcons(props: IData) {
    const tabs: Tab[] = [
        { to: "/", label: "Home", icon: HomeOutlinedIcon, activeIcon: HomeIcon },
        { to: `/friends/${props.userId}`, label: "Friends", icon: PeopleAltOutlinedIcon, activeIcon: PeopleAltIcon },
        { to: "/members", label: "Members", icon: GroupsOutlinedIcon, activeIcon: GroupsIcon },
        { to: "/events", label: "Events", icon: EventOutlinedIcon, activeIcon: EventIcon },
        { to: "/topics", label: "Topics", icon: TagIcon, activeIcon: TagIcon },
        { to: "/groups", label: "Groups", icon: Diversity3OutlinedIcon, activeIcon: Diversity3Icon },
        ...(props.IsAdmin ? [{ to: "/report", label: "Report", icon: FlagOutlinedIcon, activeIcon: FlagIcon }] : []),
    ];

    return (
        <Box component="nav" aria-label="Main" sx={{ display: { xs: "none", md: "flex" }, height: 56 }}>
            {tabs.map((tab) => (
                <Tooltip key={tab.label} title={tab.label}>
                    <NavLink to={tab.to} end={tab.to === "/"} aria-label={tab.label} style={{ display: "flex" }}>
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
