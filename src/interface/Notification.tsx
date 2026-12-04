export interface INoti {
    notiId: string;
    contentId: string;
    actionMessage: string;
    actionBy: string;
    actionTo?: string;
    receiverId?: string[];
    isRead: boolean;
    status: string;
    dateCreated: string;
    /** ISO-8601 timestamp */
    createAt: string;
}

export interface IMessageNoti {
    notiId: string;
    conversationId: string;
    message: string;
    senderId: string,
    receiverId: string,
    dateCreated: string;
    isRead: boolean;
    /** ISO-8601 timestamp */
    createAt: string;
}

export interface IGroupMessageNoti {
    notiId: string;
    conversationId: string;
    message: string;
    senderId: string,
    groupId: string,
    receiverId: string[],
    dateCreated: string;
    isRead: boolean;
    /** ISO-8601 timestamp */
    createAt: string;
}