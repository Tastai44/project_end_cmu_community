import { useEffect, useMemo, useState } from "react";
import { Box, Typography } from "@mui/material";
import { NavLink } from "react-router-dom";
import { Interest } from "../../interface/Event";
import { User } from "../../interface/User";
import { api } from "../../data";
import { SectionCard, UserAvatar } from "../ui";

interface IData {
    interestedPeople: Interest[];
}

/** People who marked the event as interesting (shown at every screen size). */
export default function InterestedContainer({ interestedPeople }: IData) {
    const [people, setPeople] = useState<User[]>([]);
    const ids = useMemo(() => Array.from(new Set(interestedPeople.map((item) => item.interestBy))).sort().join(","), [interestedPeople]);

    useEffect(() => {
        if (!ids) {
            setPeople([]);
            return;
        }
        return api.users.watch({ uids: ids.split(",") }, setPeople);
    }, [ids]);

    return (
        <SectionCard title={`Interested · ${people.length}`}>
            {people.length === 0 ? (
                <Typography color="text.secondary">No one yet. Be the first to mark this event as interested.</Typography>
            ) : (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1, maxHeight: 320, overflow: "auto" }}>
                    {people.map((person) => {
                        const name = `${person.firstName} ${person.lastName}`;
                        return (
                            <Box key={person.uid} component={NavLink} to={`/profileBlog/${person.uid}`} sx={{ display: "flex", alignItems: "center", gap: 1.25, p: 0.5, borderRadius: 2, "&:hover": { bgcolor: "var(--app-surface-hover)" } }}>
                                <UserAvatar name={name} photo={person.profilePhoto} size={36} />
                                <Typography sx={{ fontWeight: 500 }} noWrap>{name}</Typography>
                            </Box>
                        );
                    })}
                </Box>
            )}
        </SectionCard>
    );
}
