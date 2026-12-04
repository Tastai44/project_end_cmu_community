import { User } from "../../interface/User";
import PopupAlert from "../PopupAlert";
import { api } from "../../data";

export const handleAddFriend = async (userId: string | undefined, loginUserId: string) => {
    if (!userId) return;
    try {
        await api.users.addFriend(loginUserId, userId);
        PopupAlert("Successfully added friend to the friendList", "success");
    } catch (error) {
        console.error("Error adding friend to the friendList: ", error);
    }
};

export const unFriend = async (_inFoUser: User[], _loginUser: User[], userId: string | undefined, loginUserId: string) => {
    if (!userId) return;
    try {
        await api.users.removeFriend(loginUserId, userId);
        PopupAlert("Unfriend successfully", "success");
    } catch (error) {
        console.error("Error deleting friend:", error);
    }
};
