import { useState } from "react";
import { Box, Modal } from "@mui/material";
import { User } from "../../interface/User";
import CreateGroupPost from "./CreateGroupPost";
import ComposerBar from "../MContainer/ComposerBar";

interface IData {
	inFoUser: User[];
	groupName: string;
	groupId: string;
	groupStatus: string;
	imageUrls: string[];
}

export default function PostGroupForm(props: IData) {
	const [openCreatePost, setOpenCreatePost] = useState(false);

	const handletOpenCratePost = () => setOpenCreatePost(true);
	const handleCloseCratePost = () => setOpenCreatePost(false);

	return (
		<div>
			<Modal
				open={openCreatePost}
				onClose={handleCloseCratePost}
				aria-labelledby="modal-modal-title"
				aria-describedby="modal-modal-description"
			>
				<Box>
					<CreateGroupPost
						handleCloseCratePost={handleCloseCratePost}
						groupName={props.groupName}
						groupId={props.groupId}
						groupStatus={props.groupStatus}
					/>
				</Box>
			</Modal>
			<ComposerBar
				firstName={props.inFoUser[0]?.firstName}
				lastName={props.inFoUser[0]?.lastName}
				avatarUrl={props.imageUrls.find((item) => item.includes(props.inFoUser[0]?.profilePhoto ?? ""))}
				onOpen={handletOpenCratePost}
			/>
		</div>
	);
}
