import { Box, Divider } from '@mui/material';
import { NavLink } from 'react-router-dom';

interface IData {
    userId: string;
}

/** Facebook-style profile tabs (Posts / About / Friends / Collections) shown under the profile header. */
export default function TabLink(props: IData) {
    const tabs = [
        { to: `/profileBlog/${props.userId}`, label: "Posts" },
        { to: `/aboutMe/${props.userId}`, label: "About" },
        { to: `/friends/${props.userId}`, label: "Friends" },
        { to: `/collections/${props.userId}`, label: "Collections" },
    ];
    return (
        <>
            <Divider sx={{ mx: { xs: 2, md: 2 } }} />
            <Box component="nav" aria-label="Profile sections" sx={{ display: "flex", px: { xs: 1, md: 2 }, overflowX: "auto" }}>
                {tabs.map((tab) => (
                    <NavLink key={tab.to} to={tab.to} style={{ display: "flex" }}>
                        {({ isActive }) => (
                            <Box
                                sx={{
                                    position: "relative",
                                    py: 0.5,
                                    color: isActive ? "primary.main" : "text.secondary",
                                    fontWeight: 600,
                                    fontSize: 15,
                                    whiteSpace: "nowrap",
                                    "&::after": isActive
                                        ? { content: '""', position: "absolute", left: 0, right: 0, bottom: 0, height: 3, bgcolor: "primary.main", borderRadius: "3px 3px 0 0" }
                                        : undefined,
                                }}
                            >
                                <Box sx={{ px: 2, py: 1.5, borderRadius: 2, "&:hover": isActive ? undefined : { bgcolor: "var(--app-surface-hover)" } }}>
                                    {tab.label}
                                </Box>
                            </Box>
                        )}
                    </NavLink>
                ))}
            </Box>
        </>
    );
}
