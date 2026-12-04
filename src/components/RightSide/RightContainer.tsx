import { ChangeEvent, useEffect, useState } from "react";
import { Button, Divider, Modal, Typography, Box } from "@mui/material";
import UserCard from "./UserCard";
import { User } from "../../interface/User";
import { IGroup } from "../../interface/Group";
import ChatBox from "../Chat/ChatBox";
import GroupChatBox from "../GroupChat/GroupChatBox";
import SearchBar from "../../helper/SearchBar";
import { api } from "../../data";
import { containsText } from "../../helper/textMatch";

export default function RightContainer() {
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [otherMembers, setOtherMembers] = useState<User[]>([]);
    const [userId, setUserId] = useState("");
    const [groupId, setGroupId] = useState("");
    const [groupData, setGroupData] = useState<IGroup[]>([]);
    const [openChat, setOpenChat] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [searchValue, setValue] = useState("");
    const [searchGroupValue, setGroupValue] = useState("");
    const [openGroupChat, setOpenGroupChat] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                api.users.watchOne(userInfo.uid, (item) => {
			const queriedData = item ? [item] : [];
                    
                    setInFoUser(queriedData);
                });
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        const fetchGroupData = async () => {
            try {
                api.groups.watch({}, (queriedData) => {
                    setGroupData(queriedData);
                });
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchGroupData();
        fetchData();
    }, [userInfo.uid]);

    useEffect(() => {
        const unsubscribeOther = api.users.watch({ excludeUid: userInfo.uid, sortByFirstNameDesc: true }, (queriedData) => {
                setOtherMembers(queriedData);
            });
        return () => {
            unsubscribeOther();
        };
    }, [userInfo.uid]);

    const handleIsActive = (value: boolean) => {
        setIsActive(value);
    };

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
        setValue(value);
    };
    const handleGroupSearch = (event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setGroupValue(value);
    };

    return (
        <Box sx={{ width: "100%", display: "flex" }}>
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
            <Box sx={{ width: "100%" }}>
                <Box sx={{ display: "flex", flexDirection: "column", mb: 1 }}>
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "start",
                            fontSize: "17px",
                            fontWeight: 600,
                            color: "text.secondary",
                            px: 1,
                            pt: 1,
                        }}
                    >
                        Friend
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "flex-start" }} >
                        <SearchBar
                            searchValue={searchValue}
                            handleSearch={handleSearch}
                            backgroupColor={'var(--app-surface)'}
                        />
                    </Box>
                    <Divider style={{ background: "var(--app-divider)", marginBottom: 5 }} />
                    <Box sx={{ display: "flex", gap: 1, px: 1, pb: 1 }}>
                        <Button
                            onClick={() => handleIsActive(true)}
                            sx={{
                                px: 1.5,
                                fontSize: "15px",
                                borderRadius: "999px",
                                color: isActive ? "primary.main" : "text.secondary",
                                bgcolor: isActive ? "var(--app-primary-soft)" : "transparent",
                                "&:hover": { bgcolor: isActive ? "var(--app-primary-soft)" : "var(--app-surface-hover)" },
                            }}
                            size="small"
                        >
                            Active
                        </Button>
                        <Button
                            onClick={() => handleIsActive(false)}
                            sx={{
                                px: 1.5,
                                fontSize: "15px",
                                borderRadius: "999px",
                                color: !isActive ? "primary.main" : "text.secondary",
                                bgcolor: !isActive ? "var(--app-primary-soft)" : "transparent",
                                "&:hover": { bgcolor: !isActive ? "var(--app-primary-soft)" : "var(--app-surface-hover)" },
                            }}
                            size="small"
                        >
                            General
                        </Button>
                    </Box>
                    <Divider style={{ background: "var(--app-divider)", marginBottom: 5 }} />
                    {isActive ? (
                        <Box>
                            {inFoUser.some((user) => user.friendList?.length !== 0) ? (
                                <Box sx={{ minHeight: "60px", maxHeight: "180px", overflow: "auto" }}>
                                    {inFoUser.map((user) =>
                                        user.friendList
                                            ?.filter((item) => (searchValue ?
                                                otherMembers.some(
                                                    (other) =>
                                                        other.uid == item.friendId && other.isActive && containsText(other.firstName, searchValue)
                                                ) : otherMembers.some(
                                                    (other) =>
                                                        other.uid == item.friendId && other.isActive
                                                ))
                                            )
                                            .map((friend) => (
                                                <Box
                                                    onClick={() => handleOpenChat(friend.friendId)}
                                                    sx={{ cursor: "pointer" }}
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
                    ) : (
                        <Box>
                            {inFoUser.some((user) => user.friendList?.length !== 0) ? (
                                <Box sx={{ minHeight: "60px", maxHeight: "180px", overflow: "auto" }} >
                                    {inFoUser.map((user) =>
                                        user.friendList?.filter((item) => searchValue ?
                                            otherMembers.some(
                                                (other) =>
                                                    other.uid == item.friendId && containsText(other.firstName, searchValue)
                                            ) : otherMembers.some(
                                                (other) =>
                                                    other.uid == item.friendId
                                            )).map((friend) => (
                                                <Box
                                                    onClick={() => handleOpenChat(friend.friendId)}
                                                    sx={{ cursor: "pointer" }}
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
                    )}
                </Box>

                <Box sx={{ display: "flex", flexDirection: "column" }}>
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "start",
                            fontSize: "17px",
                            fontWeight: 600,
                            color: "text.secondary",
                            px: 1,
                            pt: 1,
                        }}
                    >
                        Groups
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <SearchBar
                            searchValue={searchGroupValue}
                            handleSearch={handleGroupSearch}
                            backgroupColor={'var(--app-surface)'}
                        />
                    </Box>
                    <div style={{ display: "flex", justifyContent: "space-around" }}>
                        {/* <Button sx={{ color: "var(--app-text)" }}>Active</Button>
						<Button sx={{ color: "var(--app-text)" }}>General</Button> */}
                    </div>
                    <Divider style={{ background: "var(--app-divider)", marginBottom: 10 }} />
                    <Box>
                        {groupData.some(
                            (group) =>
                                group.members.some(
                                    (member) => member == userInfo.uid
                                ) || group.hostId == userInfo.uid
                        ) ? (
                            <Box sx={{ minHeight: "60px", maxHeight: "180px", overflow: "auto" }}>
                                {groupData
                                    .filter(
                                        (item) => searchGroupValue ?
                                            (item.members.some(
                                                (member) => member == userInfo.uid
                                            ) || item.hostId == userInfo.uid) && containsText(item.groupName, searchGroupValue) :
                                            item.members.some(
                                                (member) => member == userInfo.uid
                                            ) || item.hostId == userInfo.uid
                                    )
                                    .map((group) => (
                                        <Box
                                            onClick={() => handleOpenGroupChat(group.gId)}
                                            sx={{ cursor: "pointer" }}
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
            </Box>
        </Box>
    );
}
