import { useState, useEffect } from "react";
import Card from "@mui/material/Card";
import CardMedia from "@mui/material/CardMedia";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Typography from "@mui/material/Typography";
import { Button } from "@mui/material";
import { NavLink, useParams } from "react-router-dom";
import { IFriendList, User } from "../../interface/User";
import PopupAlert from "../PopupAlert";
import { api } from "../../data";

interface IData {
    username: string;
    profilePhoto?: string;
    uid: string;
    friendList: IFriendList[];
}

export default function FriendCard(props: IData) {
    const { userId } = useParams();
    const [inFoUser, setInFoUser] = useState<User[]>([]);
    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");

    useEffect(() => {
        const unsubscribe = api.users.watchOne(props.uid, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
    }, [props.uid]);

    useEffect(() => {
        const fetchImages = async () => {
            try {
                const urls = await api.files.listUrls();
                setImageUrls(urls);
            } catch (error) {
                console.error('Error fetching images:', error);
            }
        };
        fetchImages();
    }, []);

    const unFriendOtherSide = async (id: string) => {
        const IndexFriend = props.friendList.findIndex((index) => index.friendId === id);
        try {
            const doc = await api.users.get(props.uid);
            if (doc) {
                const friendData = { ...doc } as User;
                if (friendData.friendList !== undefined) {
                    const updateFriend = [...friendData.friendList];
                    updateFriend.splice(IndexFriend, 1);
                    const updatedData = { ...friendData, friendList: updateFriend };
                    await api.users.update(props.uid, updatedData);
                }
            } else {
                console.log("No post found with the specified ID");
            }
        } catch (error) {
            console.error("Error deleting friend:", error);
        }
    };

    const unFriend = async (id: string) => {
        const IndexFriend = props.friendList.findIndex((index) => index.friendId === id);
        try {
            const doc = await api.users.get(userId ?? "");
            if (doc) {
                const friendData = { ...doc } as User;
                if (friendData.friendList !== undefined) {
                    const updateFriend = [...friendData.friendList];
                    updateFriend.splice(IndexFriend, 1);
                    const updatedData = { ...friendData, friendList: updateFriend };
                    await api.users.update(userId ?? "", updatedData);
                }
                unFriendOtherSide(userId ? userId : "");
                PopupAlert("Unfriend successfully", "success");
            } else {
                console.log("No post found with the specified ID");
            }
        } catch (error) {
            console.error("Error deleting friend:", error);
        }
    };

    return (
        <>
            {inFoUser.map((user) => (
                <Card
                    key={user.uid}
                    sx={{
                        width: 210,
                        background: "linear-gradient(to bottom, #000000, #CECCCC8A)",
                        margin: "10px",
                        borderRadius: "20px"
                    }}
                >
                    <CardMedia
                        component="img"
                        height="184"
                        image={imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))}
                        alt="userPicture"
                    />
                    <CardContent>
                        <Typography variant="body2" color="white" sx={{ fontSize: "20px", textAlign: "center" }}>
                            {`${user.firstName} ${user.lastName}`}
                        </Typography>
                    </CardContent>
                    {userInfo.uid == userId && (
                        <CardActions
                            disableSpacing
                            sx={{ display: "flex", justifyContent: "center", gap: 1 }}
                        >
                            <NavLink to={`/profileBlog/${props.uid}`}>
                                <Button
                                    sx={{
                                        color: "white",
                                        borderRadius: "5px",
                                        backgroundColor: "var(--app-primary)",
                                        "&:hover": { backgroundColor: "var(--app-primary-dark)" },
                                    }}
                                >
                                    View
                                </Button>
                            </NavLink>
                            <Button
                                sx={{
                                    color: "var(--app-text)",
                                    borderRadius: "5px",
                                    backgroundColor: "var(--app-surface-strong)",
                                    "&:hover": { backgroundColor: "var(--app-surface-hover)" },
                                }}
                                onClick={() => unFriend(props.uid)}
                            >
                                UnFriend
                            </Button>
                        </CardActions>
                    )}
                </Card>
            ))}
        </>
    );
}
