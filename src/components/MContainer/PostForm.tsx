import { useState } from "react";
import { Box, Modal } from "@mui/material";
import CreatePost from "./CreatePost";
import ComposerBar from "./ComposerBar";
import { User } from "../../interface/User";
import { useImageUrls } from "../../hooks/useImageUrls";

interface IData {
    inFoUser: User[];
}

export default function PostForm({
    inFoUser,
}: IData) {
    const [openCreatePost, setOpenCreatePost] = useState(false);
    const { urlFor } = useImageUrls();

    const handletOpenCratePost = () => setOpenCreatePost(true);
    const handleCloseCratePost = () => setOpenCreatePost(false);

    return (
        <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Modal
                open={openCreatePost}
                onClose={handleCloseCratePost}
                aria-label="Create post"
            >
                <Box>
                    <CreatePost
                        handleCloseCratePost={handleCloseCratePost}
                    />
                </Box>
            </Modal>
            <ComposerBar
                firstName={inFoUser[0]?.firstName}
                lastName={inFoUser[0]?.lastName}
                avatarUrl={urlFor(inFoUser[0]?.profilePhoto)}
                onOpen={handletOpenCratePost}
            />
        </Box>
    );
}
