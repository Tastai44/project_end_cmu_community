import { useState, SyntheticEvent, ChangeEvent, useEffect } from "react";
import { Box, Modal, IconButton, Typography, TextField } from "@mui/material";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import CancelIcon from "@mui/icons-material/Cancel";
import SearchIcon from "@mui/icons-material/Search";
import { styleChatList } from "../../utils/styleBox";
import { User } from "../../interface/User";
import { IGroup } from "../../interface/Group";
import UserCard from "../RightSide/UserCard";
import { themeApp } from "../../utils/Theme";
import ChatBox from "../Chat/ChatBox";
import GroupChatBox from "../GroupChat/GroupChatBox";
import { api } from "../../data";
import { containsText } from "../../helper/textMatch";
import { clickableProps } from "../../helper/a11y";

interface IData {
    openChatList: boolean;
    handleCloseChatList: () => void;
}

export default function ChatLists(props: IData) {
    const [value, setValue] = useState("1");
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [otherMembers, setOtherMembers] = useState<User[]>([]);
    const [userId, setUserId] = useState("");
    const [groupId, setGroupId] = useState("");
    const [groupData, setGroupData] = useState<IGroup[]>([]);
    const [openChat, setOpenChat] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const [openGroupChat, setOpenGroupChat] = useState(false);

    useEffect(() => {
        const unsubscribeUser = api.users.watchOne(userInfo.uid, (item) => setInFoUser(item ? [item] : []));
        const unsubscribeGroups = api.groups.watch({}, setGroupData);
        return () => {
            unsubscribeUser();
            unsubscribeGroups();
        };
    }, [userInfo.uid]);

    useEffect(() => {
        const unsubscribeOther = api.users.watch({ excludeUid: userInfo.uid, sortByFirstNameDesc: true }, (queriedData) => {
                setOtherMembers(queriedData);
            });
        return () => {
            unsubscribeOther();
        };
    }, [userInfo.uid]);

    const handleOpenChat = (id: string) => {
        setOpenChat(true);
        setUserId(id);
    };
    const handleCloseChat = () => setOpenChat(false);

    const handleOpenGroupChat = (id: string) => {
        setOpenGroupChat(true);
        setGroupId(id);
    };
    const handleCloseGroupChat = () => setOpenGroupChat(false);

    const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setSearchValue(value);
    };

    const handleChange = (_event: SyntheticEvent, newValue: string) => {
        setValue(newValue);
    };
    return (
        <>
            <Modal
                open={openChat}
                onClose={handleCloseChat}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box>
                    <ChatBox uId={userId} handleClose={handleCloseChat} />
                </Box>
            </Modal>
            <Modal
                open={openGroupChat}
                onClose={handleCloseGroupChat}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box>
                    <GroupChatBox groupId={groupId} handleClose={handleCloseGroupChat} />
                </Box>
            </Modal>
            <Modal open={props.openChatList} onClose={props.handleCloseChatList}>
                <Box sx={styleChatList}>
                    <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                        <IconButton aria-label="Close" onClick={props.handleCloseChatList}>
                            <CancelIcon />
                        </IconButton>
                    </Box>

                    <>
                        <Box
                            sx={{
                                borderBottom: 1,
                                borderColor: "divider",
                                justifyContent: "space-between",
                                display: "flex",
                                alignItems: "center",
                                [themeApp.breakpoints.down("md")]: {
                                    flexDirection: "column",
                                },
                            }}
                        >
                            <Tabs value={value} onChange={handleChange} aria-label="Chat list tabs">
                                <Tab
                                    label="Friends"
                                    value="1"
                                    sx={{
                                        fontSize: "20px",
                                    }}
                                />
                                <Tab
                                    label="Groups"
                                    value="2"
                                    sx={{
                                        fontSize: "20px",
                                    }}
                                />
                            </Tabs>
                            <Box sx={{
                                display: "flex", justifyContent: "center"
                            }}>
                                <TextField
                                    id="outlined-size-small"
                                    size="small"
                                    sx={{
                                        m: 1, width: "25vh", [themeApp.breakpoints.down("md")]: {
                                            width: "90%",
                                        },
                                    }}
                                    InputProps={{
                                        startAdornment: <SearchIcon />,
                                    }}
                                    placeholder="Search chats"
                                    inputProps={{ "aria-label": "Search chats" }}
                                    onChange={handleSearch}
                                    value={searchValue}
                                />
                            </Box>
                        </Box>
                        {value === "1" && (
                        <Box role="tabpanel" sx={{ p: 3 }}>
                            <Box sx={{ minheight: "200px", maxHeight: "400px", overflow: "auto" }}>
                                {inFoUser.some((user) => user.friendList?.length !== 0) ? (
                                    <Box>
                                        {inFoUser.map((user) =>
                                            user.friendList
                                                ?.filter((item) =>
                                                    searchValue
                                                        ? otherMembers.some(
                                                            (other) =>
                                                                other.uid == item.friendId &&
                                                                containsText(other.firstName, searchValue)
                                                        )
                                                        : otherMembers.some(
                                                            (other) => other.uid == item.friendId
                                                        )
                                                )
                                                .map((friend) => (
                                                    <Box
                                                        {...clickableProps(() => handleOpenChat(friend.friendId))}
                                                        sx={{ cursor: "pointer", borderRadius: 2 }}
                                                        key={friend.friendId}
                                                    >
                                                        <UserCard userId={friend.friendId} />
                                                    </Box>
                                                ))
                                        )}
                                    </Box>
                                ) : (
                                    <Typography sx={{ p: 1 }}>You have no friend</Typography>
                                )}
                            </Box>
                        </Box>
                        )}
                        {value === "2" && (
                        <Box role="tabpanel" sx={{ p: 3 }}>
                            <Box sx={{ minheight: "200px", maxHeight: "400px", overflow: "auto" }}>
                                {groupData.some(
                                    (group) =>
                                        group.members.some((member) => member == userInfo.uid) ||
                                        group.hostId == userInfo.uid
                                ) ? (
                                    <Box>
                                        {groupData
                                            .filter((item) =>
                                                searchValue
                                                    ? (item.members.some(
                                                        (member) => member == userInfo.uid
                                                    ) ||
                                                        item.hostId == userInfo.uid) &&
                                                    containsText(item.groupName, searchValue)
                                                    : item.members.some(
                                                        (member) => member == userInfo.uid
                                                    ) || item.hostId == userInfo.uid
                                            )
                                            .map((group) => (
                                                <Box
                                                    {...clickableProps(() => handleOpenGroupChat(group.gId), `Open ${group.groupName} chat`)}
                                                    sx={{ cursor: "pointer", borderRadius: 2 }}
                                                    key={group.gId}
                                                >
                                                    <UserCard
                                                        username={group.groupName}
                                                        profilePhoto={group.coverPhoto}
                                                        members={group.members}
                                                    />
                                                </Box>
                                            ))}
                                    </Box>
                                ) : (
                                    <Typography sx={{ p: 1 }}>You have no group</Typography>
                                )}
                            </Box>
                        </Box>
                        )}
                    </>
                </Box>
            </Modal>
        </>

    );
}
