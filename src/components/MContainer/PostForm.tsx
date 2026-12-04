import { useEffect, useState } from "react";
import { Box, Modal } from "@mui/material";
import CreatePost from "./CreatePost";
import ComposerBar from "./ComposerBar";
import { User } from "../../interface/User";
import { api } from "../../data";

interface IData {
    inFoUser: User[];
}

export default function PostForm({
    inFoUser,
}: IData) {
    const [openCreatePost, setOpenCreatePost] = useState(false);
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

    const handletOpenCratePost = () => setOpenCreatePost(true);
    const handleCloseCratePost = () => setOpenCreatePost(false);

    return (
        <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Modal
                open={openCreatePost}
                onClose={handleCloseCratePost}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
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
                avatarUrl={imageUrls.find((item) => item.includes(inFoUser[0]?.profilePhoto ?? ""))}
                onOpen={handletOpenCratePost}
            />
        </Box>
    );
}
