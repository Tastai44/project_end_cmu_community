import { useState, useEffect, ChangeEvent } from "react";
import { Box, Typography, Grid } from "@mui/material";
import MemberCard from "../components/Members/MemberCard";
import SearchBar from "../helper/SearchBar";
import { themeApp } from "../utils/Theme";
import { User } from "../interface/User";
import Loading from "../components/Loading";
import { api } from "../data";
import { containsText } from "../helper/textMatch";

export default function Members() {
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [otherMembers, setOtherMembers] = useState<User[]>([]);
    const [user, setUser] = useState<User[]>([]);
    const [searchValue, setValue] = useState("");
    const [openLoading, setOpenLoading] = useState(false);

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
            <Loading
                openLoading={openLoading}
            />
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
            {searchValue == "" ? (
                <Grid sx={{
                    flexGrow: 1, gap: "30px", [themeApp.breakpoints.down("md")]: {
                        justifyContent: "center",
                    },
                }} container >
                    {otherMembers
                        .filter(
                            (member) =>
                                !user.some((u) =>
                                    u.friendList?.some((s) => member.uid == s.friendId)
                                )
                        )
                        .map((otherUser) => (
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
            ) : (
                <Grid sx={{ flexGrow: 1, gap: "30px" }} container>
                    {otherMembers
                        .filter(
                            (f) =>
                                !user.some((m) =>
                                    m.friendList?.some((s) => f.uid === s.friendId)
                                ) &&
                                (containsText(f.firstName, searchValue) ||
                                    containsText(f.lastName, searchValue) ||
                                    containsText(f.faculty, searchValue)
                                    || f.year == searchValue
                                )
                        )
                        .map((otherUser) => (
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
