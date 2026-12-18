import { Post } from "./PostContent";

export interface User {
	uid: string;
	username: string;
	userRole?: string;
	firstName: string;
	lastName: string;
	email: string;
	profilePhoto?: string;
	coverPhoto?: string;
	aboutMe: string;
	faculty: string;
	instagram: string;
	status?: string;
	year: string;
	isActive?: boolean;
	posts?: Post[];
	friendList?: IFriendList[];
	/** Posts this user saved, newest last. */
	savedPosts?: ISavedPost[];
	createdAt?: string;
}

export interface ISavedPost {
	postId: string;
	/** ISO-8601 */
	savedAt: string;
}

export interface IFriendList {
	friendId: string;
	createdAt: string;
}
