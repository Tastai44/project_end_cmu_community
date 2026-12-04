import { Fragment, useEffect, useState } from 'react';
import { ListItem, ListItemAvatar, Avatar, ListItemText, Typography, Box, Modal } from '@mui/material';

import { User } from '../../interface/User';
import GroupChatBox from '../GroupChat/GroupChatBox';
import { IGroup } from '../../interface/Group';
import { api } from "../../data";

interface IData {
    message: string;
    dateCreated: string;
    senderId: string;
    notiId: string;
    groupId: string;
    isRead: boolean;
    imageUrls: string[];
}

export default function GroupNotiCard(props: IData) {
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [inFoGroup, setInFoGroup] = useState<IGroup[]>([]);
    const [openChat, setOpenChat] = useState(false);
    const [senderId, setSenderId] = useState("");

    useEffect(() => {
        const unsubscribe = api.users.watchOne(props.senderId, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [props.senderId]);

    useEffect(() => {
        const unsubscribe = api.groups.watchOne(props.groupId, (item) => {
			const queriedData = item ? [item] : [];
                
                setInFoGroup(queriedData);
            });
        return () => {
            unsubscribe();
        };
    }, [props.groupId]);

    const handleReaded = async () => {
        try {
            await api.groupMessageNotifications.update(props.notiId, {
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
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box>
                    <GroupChatBox groupId={senderId} handleClose={handleCloseChat} />
                </Box>
            </Modal>
            <ListItem
                onClick={() => handleOpenChat(props.groupId)}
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
                        src={props.imageUrls.find((item) => item.includes(inFoUser.find((user) => user.profilePhoto)?.profilePhoto ?? ''))}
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
                                } (${inFoGroup.find((group) => group.groupName)?.groupName})`
                            }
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
