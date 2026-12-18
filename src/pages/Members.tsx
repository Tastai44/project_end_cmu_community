import { useState, useEffect, useMemo } from "react";
import { Box, InputAdornment, Paper, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import MemberCard from "../components/Members/MemberCard";
import { User } from "../interface/User";
import { CardGridSkeleton, EmptyState, PageHeader } from "../components/ui";
import { api } from "../data";
import { containsText } from "../helper/textMatch";
import { useCurrentUser } from "../hooks/useCurrentUser";

export default function Members() {
    const { user, uid } = useCurrentUser();
    const [otherMembers, setOtherMembers] = useState<User[]>([]);
    const [searchValue, setValue] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!uid) return;
        setLoading(true);
        return api.users.watch({ excludeUid: uid }, (queriedData) => {
            setOtherMembers(queriedData);
            setLoading(false);
        });
    }, [uid]);

    const myFriends = useMemo(() => new Set(user?.friendList?.map((friend) => friend.friendId) ?? []), [user?.friendList]);
    const mutual = (member: User) => member.friendList?.filter((friend) => myFriends.has(friend.friendId)).length ?? 0;

    // People who are not your friends yet, optionally filtered by name, faculty or year; most mutual friends first.
    const query = searchValue.trim();
    const visibleMembers = otherMembers
        .filter((member) => !myFriends.has(member.uid))
        .filter(
            (member) =>
                query === "" ||
                containsText(`${member.firstName} ${member.lastName}`, query) ||
                containsText(member.faculty, query) ||
                member.year == query
        )
        .sort((a, b) => mutual(b) - mutual(a));

    return (
        <Box sx={{ width: "100%" }}>
            <PageHeader
                icon={<PeopleOutlineIcon />}
                title="People you may know"
                subtitle="Students at CMU you're not friends with yet"
                actions={
                    <TextField
                        size="small"
                        placeholder="Name, faculty or year"
                        value={searchValue}
                        onChange={(event) => setValue(event.target.value)}
                        inputProps={{ "aria-label": "Search people by name, faculty or year" }}
                        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
                        sx={{ width: { xs: "100%", sm: 280 } }}
                    />
                }
            />
            {loading ? (
                <CardGridSkeleton count={8} minWidth={180} />
            ) : visibleMembers.length === 0 ? (
                <Paper>
                    <EmptyState
                        icon={<PeopleOutlineIcon />}
                        title={query ? "No matching people" : "No new people to show"}
                        description={query ? "Try a different name, faculty or year." : "Everyone here is already your friend."}
                    />
                </Paper>
            ) : (
                <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 180px), 1fr))" }}>
                    {visibleMembers.map((member) => (
                        <MemberCard key={member.uid} member={member} mutualCount={mutual(member)} viewerId={uid} />
                    ))}
                </Box>
            )}
        </Box>
    );
}
