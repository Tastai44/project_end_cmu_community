import { useState, useEffect } from "react";
import {
	ListItem,
	ListItemAvatar,
	Avatar,
	ListItemText,
	Box,
	Typography,
	Paper,
} from "@mui/material";

import { User } from "../../interface/User";
import { api } from "../../data";

interface IData {
	text: string;
	createAt: string;
	userId: string;
	imageUrls: string[];
}

export default function ReasonContent(props: IData) {
	const [inFoUser, setInFoUser] = useState<User[]>([]);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const queriedData = await api.users.get(props.userId);
				setInFoUser(queriedData ? [queriedData] : []);
			} catch (error) {
				console.error("Error fetching data:", error);
			}
		};
		fetchData();
	}, [props.userId]);

	return (
		<Box>
			<Paper sx={{ backgroundColor: "primary.contrastText", mb: 1 }}>
				{inFoUser.map((user) => (
					<ListItem key={user.uid}>
						<ListItemAvatar>
							<Avatar src={props.imageUrls.find((item) => item.includes(user.profilePhoto ?? ""))}
								sx={{ width: "40px", height: "40px" }} />
						</ListItemAvatar>
						<ListItemText
							primary={
								<Box sx={{ fontSize: "16px" }}>
									<b>{user.firstName} {user.lastName}</b>
								</Box>
							}
							secondary={
								<Typography
									sx={{
										display: "flex",
										alignItems: "center",
										gap: 0.5,
										fontSize: "16px",
									}}
								>
									{props.createAt}
								</Typography>
							}
						/>
					</ListItem>
				))}

				<Box sx={{ ml: 1, pb: 1, fontSize: "16px" }}>{props.text}</Box>
			</Paper>
		</Box>
	);
}
