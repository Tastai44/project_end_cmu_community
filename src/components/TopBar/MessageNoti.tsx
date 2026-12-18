import { useState } from "react";
import {
    Menu,
    Divider,
    Box,
    Modal,
} from "@mui/material";
import ChatBox from "../Chat/ChatBox";
import GroupChatBox from "../GroupChat/GroupChatBox";
import { IGroupMessageNoti, IMessageNoti } from "../../interface/Notification";
import NotiCard from "./NotiCard";
import GroupNotiCard from "./GroupNotiCard";
import TitleMessage from "./TitleMessage";
import { Button } from "@mui/material";
import { NavLink } from "react-router-dom";

interface IData {
    openMessageNoti: null | HTMLElement;
    messageNotiList: string;
    isMessageMenuOpen: boolean;
    messageNoti: IMessageNoti[];
    groupMessageNoti: IGroupMessageNoti[];
    imageUrls: string[];
    owner: string;
    handleCloseMessageNoti: () => void;
}

export default function MessageNoti(props: IData) {
    // Chats live outside the menu so closing the menu (Tab, Escape, click away) doesn't close them.
    const [chatUserId, setChatUserId] = useState<string | null>(null);
    const [chatGroupId, setChatGroupId] = useState<string | null>(null);
    const openChat = (userId: string) => {
        props.handleCloseMessageNoti();
        setChatUserId(userId);
    };
    const openGroupChat = (groupId: string) => {
        props.handleCloseMessageNoti();
        setChatGroupId(groupId);
    };
    const combinedNotifications = [...props.messageNoti, ...props.groupMessageNoti];
    combinedNotifications.sort((a, b) => {
        const dateA = new Date(a.dateCreated).getTime();
        const dateB = new Date(b.dateCreated).getTime();
        return dateB - dateA;
    });

    const visibleNotifications = combinedNotifications.filter((item) => item.senderId !== props.owner);

    return (
        <Box>
            <Modal open={chatUserId !== null} onClose={() => setChatUserId(null)}>
                <Box>
                    {chatUserId && <ChatBox uId={chatUserId} handleClose={() => setChatUserId(null)} />}
                </Box>
            </Modal>
            <Modal open={chatGroupId !== null} onClose={() => setChatGroupId(null)}>
                <Box>
                    {chatGroupId && <GroupChatBox groupId={chatGroupId} handleClose={() => setChatGroupId(null)} />}
                </Box>
            </Modal>
            <Menu
                anchorEl={props.openMessageNoti}
                id={props.messageNotiList}
                open={props.isMessageMenuOpen}
                onClose={props.handleCloseMessageNoti}
                // onClick={props.handleCloseMessageNoti}
                PaperProps={{
                    elevation: 0,
                    sx: {
                        overflow: "auto",
                        maxHeight: "500px",
                        filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
                        mt: 1.5,
                        "& .MuiAvatar-root": {
                            width: 32,
                            height: 32,
                            ml: -0.5,
                            mr: 1,
                        },
                        background: "var(--app-paper)",
                        color: "var(--app-text)",
                        width: 360,
                        maxWidth: "calc(100vw - 16px)",
                        "&:before": {
                            content: '""',
                            display: "block",
                            position: "absolute",
                            top: 0,
                            right: 14,
                            width: 10,
                            height: 10,
                            bgcolor: "background.paper",
                            transform: "translateY(-50%) rotate(45deg)",
                            zIndex: 0,
                        },
                    },
                }}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
            >
                <TitleMessage />
                <Divider style={{ background: "var(--app-divider)" }} />
                {visibleNotifications.length === 0 && (
                    <Box sx={{ p: 2, textAlign: "center", color: "text.secondary", fontSize: 15 }}>No messages yet</Box>
                )}
                {visibleNotifications.map((noti) => {
                    if ("groupId" in noti) {
                        return (
                            <GroupNotiCard
                                key={noti.notiId}
                                message={noti.message}
                                dateCreated={noti.dateCreated}
                                senderId={noti.senderId}
                                notiId={noti.notiId}
                                groupId={noti.groupId}
                                isRead={noti.isRead}
                                imageUrls={props.imageUrls}
                                onOpenGroupChat={openGroupChat}
                            />
                        );
                    } else {
                        return (
                            <NotiCard
                                key={noti.notiId}
                                message={noti.message}
                                dateCreated={noti.dateCreated}
                                senderId={noti.senderId}
                                notiId={noti.notiId}
                                isRead={noti.isRead}
                                imageUrls={props.imageUrls}
                                onOpenChat={openChat}
                            />
                        );
                    }
                })}
                <Divider style={{ background: "var(--app-divider)" }} />
                <Box sx={{ p: 1 }}>
                    <Button fullWidth component={NavLink} to="/messages" onClick={props.handleCloseMessageNoti}>
                        See all in Messages
                    </Button>
                </Box>
            </Menu>
        </Box>
    );
}
