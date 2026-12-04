import { useState, useEffect } from "react";
import { Divider, Stack, Typography, Box } from "@mui/material";
import { User } from "../../interface/User";
import { Item } from "../../App";

import { useParams } from "react-router-dom";
import { api } from "../../data";

export default function AboutMe() {
	const { userId } = useParams();
	const [inFoUser, setInFoUser] = useState<User[]>([]);

	useEffect(() => {
		const unsubscribe = api.users.watchOne(userId ?? "", (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
	}, [userId]);

	return (
		<div>
			<Box>
				<Stack
					direction="row"
					divider={<Divider orientation="vertical" flexItem />}
					sx={{
						backgroundColor: "var(--app-paper)",
						display: "flex",
						justifyContent: "center",
						borderRadius: "10px"
					}}
				>
					<Item
						sx={{
							fontSize: "30px",
							width: "50%",
							alignSelf: "center",
							textAlign: "center",
						}}
					>
						About me
						{inFoUser.map((m) => m.aboutMe && (
							<Typography key={m.uid} sx={{ mt: 1, fontSize: 16, color: "text.secondary", whiteSpace: "pre-wrap" }}>
								{m.aboutMe}
							</Typography>
						))}
					</Item>
					{inFoUser.map((m) => (
						<Item
							key={m.uid}
							sx={{
								padding: "50px",
								width: "50%",
								textAlign: "left",
								display: "flex",
								flexDirection: "column",
								gap: "10px",
							}}
						>
							<Typography>
								<b>Faculty:</b> {m.faculty}
							</Typography>
							<Typography>
								<b>Year:</b> {m.year}
							</Typography>
							<Typography>
								<b>Status:</b> {m.status}
							</Typography>
							<Typography>
								<b>IG:</b> {m.instagram}
							</Typography>
						</Item>
					))}
				</Stack>
			</Box>
		</div>
	);
}
