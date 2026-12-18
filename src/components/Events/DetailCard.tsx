import { Box, Button, Modal, Typography } from "@mui/material";
import { SectionCard } from "../ui";
import FlagCircleIcon from "@mui/icons-material/FlagCircle";

import Tooltip from "@mui/material/Tooltip";
import EventReportCard from "../Report/EventReportCard";
import React from "react";

interface IData {
    details: string;
    eventId: string;
}

export default function DetailCard(props: IData) {
    const [openReportPost, setOpenReportPost] = React.useState(false);

    const handletOpenReport = () => {
        setOpenReportPost(true);
    };
    const handleCloseReport = () => setOpenReportPost(false);

    return (
        <Box sx={{ width: "100%" }}>
            <Modal
                open={openReportPost}
                onClose={handleCloseReport}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box>
                    <EventReportCard
                        handleCloseReport={handleCloseReport}
                        eventId={props.eventId}
                    />
                </Box>
            </Modal>
            <SectionCard
                title="Details"
                action={
                    <Tooltip title="Report this event">
                        <Button size="small" color="inherit" onClick={handletOpenReport} startIcon={<FlagCircleIcon />} sx={{ color: "text.secondary" }}>
                            Report
                        </Button>
                    </Tooltip>
                }
            >
                <Typography sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{props.details || "No details yet."}</Typography>
            </SectionCard>
        </Box>
    );
}
