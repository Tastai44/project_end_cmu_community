import { useState, ChangeEvent, useEffect, useRef, FormEvent } from "react";
import { Box, Button, Divider, IconButton, Modal, Typography } from "@mui/material";
import SearchBar from "../../helper/SearchBar";
import { styleSearchBox } from "../../utils/styleBox";
import CancelIcon from "@mui/icons-material/Cancel";
import { Post } from "../../interface/PostContent";
import EachTopic from "../Topics/EachTopic";
import { User } from "../../interface/User";
import { IGroup } from "../../interface/Group";
import { NavLink, useNavigate } from "react-router-dom";
import EachGroup from "../Groups/EachGroup";
import { themeApp } from "../../utils/Theme";
import { api } from "../../data";
import { hashtagPath } from "../../helper/textMatch";

interface IData {
    openSearchBar: boolean;
    inFoUser: User[];
    handleCloseSearchBar: () => void;
}
export default function SearchContent(props: IData) {
    const [searchValue, setValue] = useState("");
    const navigate = useNavigate();
    const inputRef = useRef<HTMLInputElement | null>(null);

    // Put the cursor in the search box as soon as the dialog opens.
    useEffect(() => {
        if (!props.openSearchBar) return;
        const id = window.setTimeout(() => inputRef.current?.focus(), 50);
        return () => window.clearTimeout(id);
    }, [props.openSearchBar]);
    const [dataPost, setPosts] = useState<Post[]>([]);
    const [groupData, setGroupData] = useState<IGroup[]>([]);
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");

    useEffect(() => {
        const unsubscribe = api.posts.watch({}, (queriedData) => {
                setPosts(queriedData);
            });
        return () => {
            unsubscribe();
        };
    }, []);

    useEffect(() => {
        const unsubscribe = api.groups.watch({}, (queriedData) => {
                setGroupData(queriedData);
            });
        return () => {
            unsubscribe();
        };
    }, []);

    const query = searchValue.trim().toLowerCase();
    const matches = (text: string | undefined) => (text ?? "").toLowerCase().includes(query);

    const openFullSearch = (event?: FormEvent) => {
        event?.preventDefault();
        if (query === "") return;
        props.handleCloseSearchBar();
        navigate(`/search?q=${encodeURIComponent(searchValue.trim())}`);
    };

    const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setValue(value);
    };
    return (
        <Box>
            <Modal
                open={props.openSearchBar}
                onClose={props.handleCloseSearchBar}
            >
                <Box sx={styleSearchBox}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }} >
                        <Typography sx={{
                            fontSize: "25px", fontWeight: "bold", [themeApp.breakpoints.down("lg")]: {
                                fontSize: "18px"
                            }
                        }}>Search</Typography>
                        <IconButton onClick={props.handleCloseSearchBar} aria-label="Close search">
                            <CancelIcon />
                        </IconButton>
                    </Box>

                    <Box component="form" role="search" onSubmit={openFullSearch}>
                        <SearchBar
                            searchValue={searchValue}
                            handleSearch={handleSearch}
                            label="Search people, groups and topics"
                            backgroupColor={'var(--app-surface)'}
                            inputRef={inputRef}
                        />
                    </Box>

                    <Divider style={{ background: "var(--app-divider)", marginBottom: 10 }} />
                    {query !== "" && (
                        <Box sx={{ overflow: "auto", height: "200px" }}>
                            {props.inFoUser.length > 0 && (
                                dataPost
                                    .filter((search) => matches(search.caption) || matches(search.hashTagTopic))
                                    .filter((item) =>
                                        item.owner === userInfo.uid ||
                                        item.status === "Public" ||
                                        (item.status == "Friend" &&
                                            props.inFoUser.some(
                                                (user) =>
                                                    user.uid === item.owner ||
                                                    user.friendList?.some(
                                                        (friend) => friend.friendId == item.owner
                                                    )
                                            ))
                                    )
                                    // One result per hashtag, even if several posts share it.
                                    .filter((post, index, all) => all.findIndex((other) => other.hashTagTopic === post.hashTagTopic) === index)
                                    .map((posts) => (
                                        <Box
                                            key={posts.id}
                                            onClick={props.handleCloseSearchBar}
                                        >
                                            <NavLink to={hashtagPath(posts.hashTagTopic)}>
                                                <EachTopic hashTag={posts.hashTagTopic} />
                                            </NavLink>
                                        </Box>
                                    ))
                            )}
                            {groupData
                                .filter(
                                    (item) =>
                                        matches(item.groupName) &&
                                        (item.status === "Public" ||
                                            item.hostId === userInfo.uid ||
                                            item.members.includes(userInfo.uid))
                                )
                                .map((g) => (
                                    <Box
                                        key={g.gId}
                                        onClick={props.handleCloseSearchBar}
                                    >
                                        <NavLink to={`/groupDetail/${g.gId}`}>
                                            <EachGroup title={g.groupName} />
                                        </NavLink>
                                    </Box>

                                ))}
                        </Box>
                    )}
                    {query !== "" && (
                        <Button fullWidth variant="contained" onClick={() => openFullSearch()} sx={{ mt: 1 }}>
                            See all results for "{searchValue.trim()}"
                        </Button>
                    )}
                </Box>
            </Modal>
        </Box>
    );
}
