import { Box, Button } from "@mui/material";
import { styleBoxReport } from "../../utils/styleBox";

interface IFunction {
    handleCloseAsk: () => void;
    handleDelete: (id: string) => void;
    eventId: string;
}

export default function AskPopDeleteEvent(props: IFunction) {

    return (
        <Box sx={styleBoxReport}>
            <Box sx={{ display: "flex", mb: 1 }}>
                <Box
                    id="modal-modal-title"
                    sx={{ fontSize: "25px", fontWeight: "500", color: "var(--app-text)" }}
                >
                    Are you sure?
                </Box>
            </Box>
            <Box
                sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 2 }}
            >
                <Button
                    sx={{
                        backgroundColor: "var(--app-surface-strong)",
                        color: "var(--app-text)",
                        "&:hover": { backgroundColor: "var(--app-divider)" },
                    }}
                    onClick={props.handleCloseAsk}
                >
                    Cancel
                </Button>
                <Button
                    sx={{
                        backgroundColor: "primary.main",
                        color: "primary.contrastText",
                        "&:hover": { backgroundColor: "primary.dark" },
                    }}
                    onClick={() => props.handleDelete(props.eventId)}
                >
                    Confirm
                </Button>
            </Box>
        </Box>
    );
}
