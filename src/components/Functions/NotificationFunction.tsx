import { api } from "../../data";

export const createNoti = async (
    contentId: string, actionMessage: string, actionBy: string, status: string, friends: string[], actionTo?: string,
) => {
    // Never notify people about their own actions.
    const receivers = friends.filter((uid) => uid && uid !== actionBy);
    if (receivers.length === 0) return;
    try {
        await api.notifications.create({
            notiId: "",
            contentId: contentId,
            actionMessage: actionMessage,
            actionBy: actionBy,
            actionTo: actionTo ?? "",
            isRead: false,
            receiverId: receivers,
            status: status,
            createAt: new Date().toISOString(),
            dateCreated: new Date().toLocaleString(),
        });
    } catch (error) {
        console.error("Error adding post: ", error);
    }
};
