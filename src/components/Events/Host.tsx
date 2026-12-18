import { Box, Typography } from "@mui/material";
import { NavLink } from "react-router-dom";
import { SectionCard, UserAvatar } from "../ui";
import { useUser } from "../../hooks/useUser";

interface IData {
    hostId: string;
    /** Kept for callers; the avatar resolves its own URL. */
    imageUrls?: string[];
}

/** "Hosted by" card on the event page. */
export default function Host({ hostId }: IData) {
    const { user } = useUser(hostId);
    if (!user) return null;
    const name = `${user.firstName} ${user.lastName}`;
    return (
        <SectionCard title="Hosted by">
            <Box component={NavLink} to={`/profileBlog/${user.uid}`} sx={{ display: "flex", alignItems: "center", gap: 1.5, borderRadius: 2, "&:hover .host-name": { textDecoration: "underline" } }}>
                <UserAvatar name={name} photo={user.profilePhoto} size={48} />
                <Box sx={{ minWidth: 0 }}>
                    <Typography className="host-name" sx={{ fontWeight: 600 }} noWrap>{name}</Typography>
                    {user.faculty && <Typography variant="body2" color="text.secondary" noWrap>{user.faculty}</Typography>}
                </Box>
            </Box>
        </SectionCard>
    );
}
