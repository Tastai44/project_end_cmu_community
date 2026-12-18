import { Post } from "../interface/PostContent";
import { User } from "../interface/User";

/**
 * Who can see a post: its owner always; everyone for "Public"; the owner's friends for "Friend";
 * nobody else for "Private". UI-side rule only: the future API must apply the same rule server-side.
 */
export function canSeePost(post: Pick<Post, "owner" | "status">, viewer: Pick<User, "uid" | "friendList"> | undefined): boolean {
	if (!viewer) return post.status === "Public";
	if (post.owner === viewer.uid || post.status === "Public") return true;
	if (post.status === "Friend") return viewer.friendList?.some((friend) => friend.friendId === post.owner) ?? false;
	return false;
}
