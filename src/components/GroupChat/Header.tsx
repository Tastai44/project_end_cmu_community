import {
	ListItem,
	ListItemAvatar,
	Avatar,
	ListItemText,
	Box,
} from "@mui/material";
import { IGroup } from "../../interface/Group";
import { NavLink } from "react-router-dom";

interface IData {
	groupData: IGroup[];
	imageUrls: string[];
}

export default function Header(props: IData) {

	return (
		<div>
			{props.groupData.map((group) => (
				<ListItem key={group.gId}>
					<ListItemAvatar>
						<Avatar
							src={props.imageUrls.find((item) => item.includes(group.coverPhoto ?? ''))}
							sx={{ width: "40px", height: "40px" }}
						/>
					</ListItemAvatar>
					<ListItemText
						primary={
							<Box component="span" sx={{ display: "block", fontSize: "15px", ml: -1 }}>
								<NavLink to={`profileBlog/${group.gId}`} style={{ color: "var(--app-text)" }}>
									<b>{group.groupName} </b>
								</NavLink>
							</Box>
						}
					/>
				</ListItem>
			))}
		</div>
	);
}
