import { useState, useEffect } from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import Typography from "@mui/material/Typography";
import { Avatar, Box } from "@mui/material";

import { NavLink } from "react-router-dom";
import { User } from "../../interface/User";
import { api } from "../../data";

interface IData {
	eventId: string;
	startDate: string;
	startTime: string;
	title: string;
	endDate: string;
	endTime: string;
	ownerId: string;
	coverPhoto: string;
}

export default function MediaCard(props: IData) {
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const [imageUrls, setImageUrls] = useState<string[]>([]);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const queriedData = await api.users.get(props.ownerId);
				setInFoUser(queriedData ? [queriedData] : []);
			} catch (error) {
				console.error("Error fetching data:", error);
			}
		};
		fetchData();
	}, [props.ownerId]);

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
		<Card sx={{ width: 258, height: 360, borderRadius: "20px" }}>
			<NavLink to={`/eventsDetail/${props.eventId}`}>
				{imageUrls.length !== 0 && (
					<CardMedia
						sx={{ height: 194 }}
						image={imageUrls.find((item) => item.includes(props.coverPhoto ?? ""))}
						title="Event cover photo"
					/>
				)}
				<CardContent sx={{ textAlign: "justify" }}>
					<Typography gutterBottom sx={{ fontSize: "20px", color: "var(--app-text)" }} component="div">
						{props.title}
					</Typography>
					<Typography sx={{ color: "var(--app-text-secondary)" }}>
						<b>Start:</b> {props.startDate}, {props.startTime} <br />
						<b>End:</b> {props.endDate}, {props.endTime}
					</Typography>
					{inFoUser.map((user) => (
						<Box
							key={user.uid}
							sx={{ display: "flex", alignItems: "end", gap: 1, color: "var(--app-text)" }}
						>
							<Avatar
								src={imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))}
								sx={{ width: "30px", height: "30px", marginTop: 2 }}
								aria-label="recipe"
							/>
							<Typography>
								{user.firstName} is owner.
							</Typography>
						</Box>
					))}
				</CardContent>
			</NavLink>
		</Card >
	);
}
