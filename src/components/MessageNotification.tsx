
import { api } from "../data";
export const createMessageNoti = async (
    conversationId: string, senderId: string, receiverId: string, message: string
) => {
    try {
        await api.messageNotifications.upsert(conversationId, senderId, receiverId, message);
    } catch (error) {
        console.error("Error sending message:", error);
    }
};

export const createGroupMessageNoti = async (
    conversationId: string, senderId: string, groupId: string, members: string[], message: string
) => {
    try {
        await api.groupMessageNotifications.upsert(conversationId, senderId, groupId, members, message);
    } catch (error) {
        console.error("Error sending message:", error);
    }
};
