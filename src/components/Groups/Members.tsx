import { useState, useEffect, lazy, Suspense } from "react";
import { Box, Button, Modal } from "@mui/material";
import { SectionCard } from "../ui";
import UserCard from "../RightSide/UserCard";
import { NavLink } from "react-router-dom";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
// Host-only popups; DeleteMember uses the data-grid library, so both download only when opened.
const AddMembers = lazy(() => import("./AddMembers"));
const DeleteMember = lazy(() => import("./DeleteMember"));
import { api } from "../../data";

interface IData {
    members: string[];
    hostId: string;
    gId: string;
}

export default function Members(props: IData) {
    const userInfo = JSON.parse(localStorage.getItem("user") || "null");
    const [openAdd, setOpenAdd] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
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

    const handleOpenAdd = () => {
        setOpenAdd(true);
    };
    const handleCloseAdd = () => setOpenAdd(false);
    const handleOpenDelete = () => {
        setOpenDelete(true);
    };
    const handleCloseDelete = () => setOpenDelete(false);

    return (
        <div>
            <Modal
                open={openAdd}
                onClose={handleCloseAdd}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box>
                    <Suspense fallback={null}>
                    <AddMembers
                        hostId={props.hostId}
                        gId={props.gId}
                        members={props.members}
                        handleClose={handleCloseAdd}
                    />
                    </Suspense>
                </Box>
            </Modal>

            <Modal
                open={openDelete}
                onClose={handleCloseDelete}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box>
                    <Suspense fallback={null}>
                    <DeleteMember
                        gId={props.gId}
                        hostId={props.hostId}
                        imageUrls={imageUrls}
                        members={props.members}
                        handleCloseDelete={handleCloseDelete}
                    />
                    </Suspense>
                </Box>
            </Modal>

            <SectionCard
                title={`Members · ${props.members.length}`}
                action={
                    props.hostId === userInfo.uid && (
                        <Box sx={{ display: "flex", gap: 0.5 }}>
                            <Button size="small" startIcon={<AddCircleOutlineOutlinedIcon />} onClick={handleOpenAdd}>
                                Add
                            </Button>
                            {props.members.length > 1 && (
                                <Button size="small" color="inherit" startIcon={<DeleteOutlineOutlinedIcon />} onClick={handleOpenDelete} sx={{ color: "text.secondary" }}>
                                    Remove
                                </Button>
                            )}
                        </Box>
                    )
                }
                disablePadding
            >
                <Box sx={{ maxHeight: 360, overflow: "auto", px: 1, pb: 1 }}>
                    {props.members.map((member, index) => (
                        <NavLink key={member + index} to={`/profileBlog/${member}`} style={{ color: "var(--app-text)", display: "block" }}>
                            <UserCard userId={member} />
                        </NavLink>
                    ))}
                </Box>
            </SectionCard>
        </div>
    );
}
