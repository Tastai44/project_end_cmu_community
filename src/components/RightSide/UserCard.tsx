import { useState, useEffect } from "react";
import { styled } from "@mui/material/styles";
import Badge from "@mui/material/Badge";
import Avatar from "@mui/material/Avatar";
import Stack from "@mui/material/Stack";
import { Typography, Box } from "@mui/material";
import { User } from "../../interface/User";
import { api } from "../../data";

export const StyledBadge = styled(Badge)(({ theme }) => ({
	"& .MuiBadge-badge": {
		backgroundColor: "#44b700",
		color: "#44b700",
		boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
		"&::after": {
			position: "absolute",
			top: 0,
			left: 0,
			width: "100%",
			height: "100%",
			borderRadius: "50%",
			animation: "ripple 1.2s infinite ease-in-out",
			border: "1px solid currentColor",
			content: '""',
		},
	},
	"@keyframes ripple": {
		"0%": {
			transform: "scale(.8)",
			opacity: 1,
		},
		"100%": {
			transform: "scale(2.4)",
			opacity: 0,
		},
	},
}));

interface IData {
	username?: string;
	userId?: string;
	members?: string[];
	profilePhoto?: string;
}

export default function UserCard(props: IData) {
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const [imageUrls, setImageUrls] = useState<string[]>([]);

	useEffect(() => {
		const fetchData = async () => {
			try {
				api.users.watchOne(props.userId ?? "", (item) => {
			const queriedData = item ? [item] : [];
					
					setInFoUser(queriedData);
				});
			} catch (error) {
				console.error("Error fetching data:", error);
			}
		};
		if (props.userId) {
			fetchData();
		}
	}, [props.userId]);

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
		<Stack
			direction="row"
			spacing={2}
			sx={{
				px: 1,
				py: 0.75,
				display: "flex",
				alignItems: "center",
				borderRadius: 2,
				color: "text.primary",
				"&:hover": {
					backgroundColor: "var(--app-surface-hover)",
				},
			}}
		>
			{inFoUser.filter((item) => item.uid == props.userId).length !== 0 ? (
				<>
					{inFoUser
						.filter((item) => item.uid == props.userId)
						.map((u) => (
							<Box
								key={u.uid}
								sx={{ display: "flex", alignItems: "center", gap: 1 }}
							>
								<StyledBadge
									overlap="circular"
									anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
									variant={u.isActive ? "dot" : "standard"}
								>
									<Avatar alt={`${u.firstName} ${u.lastName}`} src={imageUrls.find((item) => item.includes(u.profilePhoto ?? ""))} />
								</StyledBadge>

								<Typography sx={{ fontSize: "15px", fontWeight: 500 }}>
									{u.username !== null ? u.firstName + " " + u.lastName : ""}
								</Typography>
							</Box>
						))}
				</>
			) : (
				<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
					<Avatar alt={props.username} src={imageUrls.find((item) => item.includes(props.profilePhoto ?? ""))} />
					<Typography sx={{ fontSize: "15px", fontWeight: 500 }}>{props.username}</Typography>
				</Box>
			)}
		</Stack>
	);
}
