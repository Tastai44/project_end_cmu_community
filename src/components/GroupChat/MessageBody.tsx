import { useState, useEffect } from "react";
import { Box, Avatar, ImageList, ImageListItem, Typography } from "@mui/material";
import { GroupMessage } from "../../interface/Chat";
import { compareAsc } from "date-fns";
import { User } from "../../interface/User";
import { api } from "../../data";

interface IData {
    messages: GroupMessage[];
    groupId: string;
    members: string[];
    imageUrls: string[];
}

export default function MessageBody(props: IData) {
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [chatMessages, setChatMessage] = useState<GroupMessage[]>([]);

    useEffect(() => {
        if (props.members.length !== 0) {
            const chatMessages = props.messages.filter((message) =>
                message.participants.some((participant) => participant === userInfo.uid)
            );
            setChatMessage(chatMessages);
        }
    }, [props.members.length, props.messages, userInfo.uid]);

    useEffect(() => {
        if (props.members.length === 0) return;
        return api.users.watch({ uids: props.members }, setInFoUser);
    }, [props.members]);

    return (
        <div>
            {chatMessages
                .sort((a, b) =>
                    compareAsc(new Date(a.timestamp), new Date(b.timestamp))
                )
                .map((mess, index) => (
                    <Box key={index}>
                        {mess.content.map((chat, index) => (
                            <Box
                                key={index}
                                sx={{
                                    display: "flex",
                                    justifyContent:
                                        chat.senderId === userInfo.uid ? "end" : "start",
                                    mt: 1,
                                    ml: chat.senderId === userInfo.uid ? 0 : 1,
                                    mr: chat.senderId === userInfo.uid ? 1 : 0,
                                }}
                            >
                                {chat.message && (
                                    <Box sx={{ display: "flex", alignItems: "center" }}>
                                        {chat.senderId !== userInfo.uid && (
                                            <Avatar
                                                src={
                                                    props.imageUrls.find((item) => item.includes(inFoUser.find((user) => user.uid === chat.senderId)
                                                        ?.profilePhoto ?? ""))

                                                }
                                                sx={{ width: "25px", height: "25px", mr: 1 }}
                                            />
                                        )}
                                        <Box
                                            sx={{
                                                display: "flex",
                                                flexDirection: "column",
                                                color: "var(--app-text-secondary)",
                                            }}
                                        >
                                            {chat.senderId !== userInfo.uid && (
                                                <Typography sx={{ ml: 1.5, color: "text.secondary" }} fontSize={12}>
                                                    {inFoUser
                                                        .filter((user) => user.uid === chat.senderId)
                                                        .map(
                                                            (user) => `${user.firstName} ${user.lastName}`
                                                        )}
                                                </Typography>
                                            )}
                                            <Box
                        sx={{
                          px: 1.5,
                          py: 1,
                          borderRadius: "18px",
                          fontSize: 15,
                          maxWidth: 220,
                          whiteSpace: "pre-wrap",
                          wordWrap: "break-word",
                          bgcolor: chat.senderId === userInfo.uid ? "primary.main" : "var(--app-surface-strong)",
                          color: chat.senderId === userInfo.uid ? "primary.contrastText" : "text.primary",
                        }}
                      >
                        {chat.message}
                      </Box>
                                        </Box>
                                    </Box>
                                )}

                                {chat.emoji && (
                                    <Box sx={{ display: "flex", alignItems: "center" }}>
                                        {chat.senderId !== userInfo.uid && (
                                            <Avatar
                                                src={
                                                    props.imageUrls.find((item) => item.includes(inFoUser.find((user) => user.uid === chat.senderId)
                                                        ?.profilePhoto ?? ""))
                                                }
                                                sx={{ width: "25px", height: "25px", mr: 1 }}
                                            />
                                        )}
                                        <Box
                                            sx={{
                                                display: "flex",
                                                flexDirection: "column",
                                                color: "var(--app-text-secondary)",
                                            }}
                                        >
                                            {chat.senderId !== userInfo.uid && (
                                                <Typography sx={{ ml: 1.5, color: "text.secondary" }} fontSize={12}>
                                                    {inFoUser
                                                        .filter((user) => user.uid === chat.senderId)
                                                        .map(
                                                            (user) => `${user.firstName} ${user.lastName}`
                                                        )}
                                                </Typography>
                                            )}
                                            <Box sx={{ fontSize: 32, lineHeight: 1.2 }} role="img">
                        {String.fromCodePoint(parseInt(chat.emoji, 16))}
                      </Box>
                                        </Box>
                                    </Box>
                                )}

                                {chat.photoMessage.length !== 0 && (
                                    <Box
                                        sx={{
                                            display: "flex",
                                            flexDirection: "column",
                                            color: "var(--app-text-secondary)",
                                        }}
                                    >
                                        <Box sx={{ display: "flex", mb: -1.5 }}>
                                            {chat.senderId !== userInfo.uid && (
                                                <Avatar
                                                    src={
                                                        props.imageUrls.find((item) => item.includes(inFoUser.find((user) => user.uid === chat.senderId)
                                                            ?.profilePhoto ?? ""))
                                                    }
                                                    sx={{ width: "25px", height: "25px", mr: 1 }}
                                                />
                                            )}
                                        </Box>
                                        <Box
                                            sx={{
                                                color: "var(--app-text)",
                                                display: "flex",
                                                justifyContent:
                                                    chat.senderId === userInfo.uid ? "end" : "start",
                                            }}
                                        >
                                            <ImageList
                                                sx={{
                                                    width: "50%",
                                                    height: "auto",
                                                }}
                                                cols={1}
                                            >
                                                {chat.photoMessage.map((image, index) => (
                                                    <ImageListItem key={index}>
                                                        <img
                                                            src={props.imageUrls.find((item) => item.includes(image))}
                                                            alt={`Photo ${index + 1}`}
                                                            loading="lazy"
                                                            style={{ borderRadius: "10px" }}
                                                        />
                                                    </ImageListItem>
                                                ))}
                                            </ImageList>
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                        ))}
                    </Box>
                ))}
        </div>
    );
}
