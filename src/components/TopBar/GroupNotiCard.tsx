import { Fragment, useEffect, useState } from 'react';
import { ListItem, ListItemAvatar, Avatar, ListItemText, Typography } from '@mui/material';

import { User } from '../../interface/User';
import { IGroup } from '../../interface/Group';
import { api } from "../../data";
import { clickableProps } from "../../helper/a11y";

interface IData {
    message: string;
    dateCreated: string;
    senderId: string;
    notiId: string;
    groupId: string;
    isRead: boolean;
    imageUrls: string[];
    /** Opens the group chat (rendered by the parent, outside the menu). */
    onOpenGroupChat: (groupId: string) => void;
}

export default function GroupNotiCard(props: IData) {
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [inFoGroup, setInFoGroup] = useState<IGroup[]>([]);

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

    const handleOpenChat = (groupId: string) => {
        handleReaded();
        props.onOpenGroupChat(groupId);
    };

    return (
        <>
            <ListItem
                {...clickableProps(() => handleOpenChat(props.groupId))}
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
                            {`${inFoUser[0]?.firstName ?? ""} ${inFoUser[0]?.lastName ?? ""}`.trim()}
                            {inFoGroup[0]?.groupName ? ` (${inFoGroup[0].groupName})` : ""}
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
