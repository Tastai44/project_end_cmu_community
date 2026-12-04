import { useState, useEffect } from "react";
import { Paper, Divider, CardMedia, Box } from "@mui/material";
import { User } from "../../interface/User";
import { NavLink } from "react-router-dom";
import { api } from "../../data";

interface IData {
    hostId: string;
    imageUrls: string[];
}
export default function Host({ hostId, imageUrls }: IData) {
    const [inFoUser, setInFoUser] = useState<User[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const queriedData = await api.users.get(hostId);
				setInFoUser(queriedData ? [queriedData] : []);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };
        fetchData();
    }, [hostId]);

    return (
        <div>
            {inFoUser.map((u) => (
                <Paper key={u.uid} sx={{ borderRadius: "10px", height: "310px" }}>
                    <NavLink to={`/profileBlog/${u.uid}`} style={{ color: "var(--app-text)" }}>
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            <Box sx={{ p: 1, fontSize: "20px", fontWeight: "bold" }}>
                                Host
                            </Box>
                        </Box>
                        <Divider light />
                        <Box sx={{ display: "flex", justifyContent: "center" }}>
                            <CardMedia
                                component="img"
                                sx={{ width: 200, m: 1, height: 200, borderRadius: "10px" }}
                                image={imageUrls.find((item) => item.includes(u.profilePhoto ?? ""))}
                                alt="Host"
                            />
                        </Box>
                        <Divider light />
                        <Box sx={{ m: 1, fontSize: "18px", textAlign: "center" }}>
                            {u.firstName} {u.lastName}
                        </Box>
                    </NavLink>
                </Paper>
            ))}
        </div>
    );
}
