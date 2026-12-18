import { Fragment, useEffect, useState } from 'react';
import { ListItem, ListItemAvatar, Avatar, ListItemText, Typography } from '@mui/material';

import { User } from '../../interface/User';
import { api } from "../../data";
import { clickableProps } from "../../helper/a11y";

interface IData {
    message: string;
    dateCreated: string;
    senderId: string;
    notiId: string;
    imageUrls: string[];
    isRead: boolean;
    /** Opens the 1:1 chat (rendered by the parent, outside the menu). */
    onOpenChat: (senderId: string) => void;
}

export default function NotiCard(props: IData) {
    const [inFoUser, setInFoUser] = useState<User[]>([]);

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
        handleReaded();
        props.onOpenChat(senderId);
    };

    return (
        <>
            <ListItem
                {...clickableProps(() => handleOpenChat(props.senderId))}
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
                        alt=""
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
