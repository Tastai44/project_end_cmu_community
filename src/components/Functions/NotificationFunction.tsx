import { api } from "../../data";

export const createNoti = async (
    contentId: string, actionMessage: string, actionBy: string, status: string, friends: string[], actionTo?: string,
) => {
    try {
        await api.notifications.create({
            notiId: "",
            contentId: contentId,
            actionMessage: actionMessage,
            actionBy: actionBy,
            actionTo: actionTo ?? "",
            isRead: false,
            receiverId: friends,
            status: status,
            createAt: new Date().toISOString(),
            dateCreated: new Date().toLocaleString(),
        });
    } catch (error) {
        console.error("Error adding post: ", error);
    }
};
