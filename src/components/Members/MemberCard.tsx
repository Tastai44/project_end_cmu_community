import { useState, useEffect } from "react";
import Card from "@mui/material/Card";
import CardMedia from "@mui/material/CardMedia";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Typography from "@mui/material/Typography";
import { Box, Button } from "@mui/material";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import { NavLink } from "react-router-dom";
import { handleAddFriend } from "../Functions/AddUnFriend";
import { api } from "../../data";

interface IData {
    username: string;
    profilePhoto: string;
    uId: string;
}

export default function MemberCard(props: IData) {
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [imageUrls, setImageUrls] = useState<string[]>([]);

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

    return (
        <Card sx={{ width: 250, borderRadius: "20px" }}>
            <CardActions
                disableSpacing
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 1,
                    background: "var(--app-paper)",
                }}
            >
                <Button
                    sx={{
                        fontSize: "14px",
                        color: "white",
                        borderRadius: "5px",
                        backgroundColor: "var(--app-primary)",
                        "&:hover": { backgroundColor: "var(--app-primary-dark)" },
                    }}
                    onClick={() => handleAddFriend(props.uId, userInfo.uid)}
                >
                    Add Friend
                </Button>
                <NavLink to={`/profileBlog/${props.uId}`}>
                    <Button
                        sx={{
                            color: "var(--app-text)",
                            borderRadius: "5px",
                            backgroundColor: "var(--app-surface-strong)",
                            "&:hover": { backgroundColor: "var(--app-surface-hover)", color: "var(--app-text)" },
                        }}
                    >
                        View
                    </Button>
                </NavLink>
            </CardActions>
            {imageUrls.some((item) => item.includes(props.profilePhoto)) && props.profilePhoto ? (
                <CardMedia
                    component="img"
                    height="194"
                    image={imageUrls.find((item) => item.includes(props.profilePhoto))}
                    alt="userPicture"
                />
            ) : (
                <Box sx={{ width: "100%", height: 194, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "var(--app-surface-strong)" }}>
                    <AccountBoxIcon sx={{ fontSize: "120px", color: "var(--app-text-secondary)" }} />
                </Box>
            )}

            <CardContent>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontSize: "20px", textAlign: "center" }}
                >
                    {props.username}
                </Typography>
            </CardContent>
        </Card>
    );
}
