import { useState, useEffect, ChangeEvent } from "react";
import { Box, Typography, Grid } from "@mui/material";
import MemberCard from "../components/Members/MemberCard";
import SearchBar from "../helper/SearchBar";
import { themeApp } from "../utils/Theme";
import { User } from "../interface/User";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import { CardGridSkeleton, EmptyState } from "../components/ui";
import { api } from "../data";
import { containsText } from "../helper/textMatch";

export default function Members() {
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [otherMembers, setOtherMembers] = useState<User[]>([]);
    const [user, setUser] = useState<User[]>([]);
    const [searchValue, setValue] = useState("");
    const [openLoading, setOpenLoading] = useState(true);

    useEffect(() => {
        setOpenLoading(true);
        const unsubscribe = api.users.watch({ excludeUid: userInfo.uid }, (queriedData) => {
                setOtherMembers(queriedData);
                setOpenLoading(false);
            });
        return () => {
            unsubscribe();
        };
    }, [userInfo.uid]);

    useEffect(() => {
        const unsubscribe = api.users.watchOne(userInfo.uid, (user) => setUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [userInfo.uid]);

    const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setValue(value);
    };

    // People who are not your friends yet, optionally filtered by name, faculty or year.
    const visibleMembers = otherMembers.filter(
        (f) =>
            !user.some((m) =>
                m.friendList?.some((s) => f.uid === s.friendId)
            ) &&
            (searchValue == "" ||
                containsText(f.firstName, searchValue) ||
                containsText(f.lastName, searchValue) ||
                containsText(f.faculty, searchValue) ||
                f.year == searchValue)
    );

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                width: "100%",
                color: "var(--app-text)",
                [themeApp.breakpoints.down("md")]: {
                    justifyContent: "center"
                },
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "end",
                    [themeApp.breakpoints.down("md")]: {
                        justifyContent: "center",
                    },
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                        [themeApp.breakpoints.down("md")]: {
                            textAlign: "center",
                            flexDirection: "column",

                        },
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: "30px",
                            color: "primary.main",
                            fontWeight: 500,
                            width: "50%"
                        }}
                    >
                        People who you may know
                    </Typography>
                    <Box sx={{
                        width: "20%",
                        [themeApp.breakpoints.down("md")]: {
                            width: "100%",
                        },
                    }}>
                        <SearchBar
                            searchValue={searchValue}
                            handleSearch={handleSearch}
                            backgroupColor={'var(--app-surface)'}
                        />
                    </Box>


                </Box>
            </Box>
            {openLoading ? (
                <CardGridSkeleton count={8} minWidth={200} />
            ) : visibleMembers.length === 0 ? (
                <EmptyState
                    icon={<PeopleOutlineIcon />}
                    title={searchValue ? "No matching people" : "No new people to show"}
                    description={searchValue ? "Try a different name, faculty or year." : "Everyone here is already your friend."}
                />
            ) : (
                <Grid sx={{
                    flexGrow: 1, gap: "30px", [themeApp.breakpoints.down("md")]: {
                        justifyContent: "center",
                    },
                }} container >
                    {visibleMembers.map((otherUser) => (
                        <MemberCard
                            key={otherUser.uid}
                            username={`${otherUser.firstName} ${otherUser.lastName}`}
                            profilePhoto={
                                otherUser.profilePhoto ? otherUser.profilePhoto : ""
                            }
                            uId={otherUser.uid}
                        />
                    ))}
                </Grid>
            )}
        </Box>
    );
}
