import { Fragment, useEffect, useState } from 'react';
import { ListItem, ListItemAvatar, Avatar, ListItemText, Typography, Box, Modal } from '@mui/material';

import { User } from '../../interface/User';
import ChatBox from '../Chat/ChatBox';
import { api } from "../../data";

interface IData {
    message: string;
    dateCreated: string;
    senderId: string;
    notiId: string;
    imageUrls: string[];
    isRead: boolean;
}

export default function NotiCard(props: IData) {
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [openChat, setOpenChat] = useState(false);
    const [senderId, setSenderId] = useState("");

    useEffect(() => {
        const unsubscribe = api.users.watchOne(props.senderId, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [props.senderId]);

    const handleReaded = async () => {
        try {
            await api.messageNotifications.update(props.notiId, {
                isRead: true
            });
        } catch (error) {
            console.error(error);
        }
    };

    const handleOpenChat = (senderId: string) => {
        setSenderId(senderId);
        handleReaded();
        setOpenChat(true);
    };
    const handleCloseChat = () => setOpenChat(false);

    return (
        <>
            <Modal
                open={openChat}
                onClose={handleCloseChat}
            >
                <Box>
                    <ChatBox uId={senderId} handleClose={handleCloseChat} />
                </Box>
            </Modal>
            <ListItem
                onClick={() => handleOpenChat(props.senderId)}
                alignItems="flex-start"
                sx={{
                    cursor: "pointer",
                    backgroundColor: props.isRead ? "" : "var(--app-primary-soft)",
                    "&:hover": {
                        backgroundColor: "var(--app-surface)",
                    },
                }}
            >
                <ListItemAvatar>
                    <Avatar
                        alt="profile"
                        src={props.imageUrls.find((item) => item.includes(inFoUser.find((user) => user.profilePhoto)?.profilePhoto ?? ""))}
                    />
                </ListItemAvatar>
                <ListItemText
                    primary={
                        <Typography
                            sx={{
                                display: "inline",
                            }}
                            fontSize={16}
                            component="span"
                            variant="body2"
                            color="text.primary"
                            fontWeight="bold"
                        >
                            {`${inFoUser.find((user) => user.firstName)?.firstName} ${inFoUser.find((user) => user.lastName)?.lastName
                                }`}
                        </Typography>
                    }
                    secondary={
                        <Fragment>
                            <Typography
                                sx={{ display: "inline", fontSize: "16px" }}
                                component="span"
                                variant="body2"
                                color="text.primary"
                            >
                                <b> Message</b>: {props.message}
                            </Typography>
                            <br />
                            {props.dateCreated}
                        </Fragment>
                    }
                />
            </ListItem>
        </>
    );
}
