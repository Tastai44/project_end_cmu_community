import { useState } from "react";
import { Box, Button, Card, CardActionArea, Typography } from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { Link as RouterLink } from "react-router-dom";
import { handleAddFriend } from "../Functions/AddUnFriend";
import { User } from "../../interface/User";
import { UserAvatar } from "../ui";

interface MemberCardProps {
    member: User;
    mutualCount: number;
    viewerId?: string;
}

/** "People you may know" card: photo, name, faculty, mutual friends, Add friend. */
export default function MemberCard({ member, mutualCount, viewerId }: MemberCardProps) {
    const [adding, setAdding] = useState(false);
    const name = `${member.firstName} ${member.lastName}`;
    const details = [member.faculty, member.year ? `Year ${member.year}` : ""].filter(Boolean).join(" · ");

    const add = async () => {
        if (!viewerId) return;
        setAdding(true);
        await handleAddFriend(member.uid, viewerId);
        setAdding(false);
    };

    return (
        <Card sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <CardActionArea component={RouterLink} to={`/profileBlog/${member.uid}`} sx={{ flexGrow: 1, display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start" }}>
                <UserAvatar
                    name={name}
                    photo={member.profilePhoto}
                    size={200}
                    sx={{ width: "100%", height: "auto", aspectRatio: "1 / 1", borderRadius: 0, fontSize: 64 }}
                />
                <Box sx={{ p: 1.5, pb: 1 }}>
                    <Typography component="h3" sx={{ fontWeight: 700, fontSize: 16, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                        {mutualCount > 0 ? `${mutualCount} mutual ${mutualCount === 1 ? "friend" : "friends"}` : details || "\u00A0"}
                    </Typography>
                </Box>
            </CardActionArea>
            <Box sx={{ p: 1.5, pt: 0 }}>
                <Button fullWidth variant="contained" startIcon={<PersonAddIcon />} onClick={add} disabled={adding} aria-label={`Add ${name} as a friend`}>
                    Add friend
                </Button>
            </Box>
        </Card>
    );
}
