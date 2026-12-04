import { Box } from "@mui/material";

export default function TitleMessage() {
    return (
        <Box
            sx={{
                fontSize: "20px",
                padding: "5px",
                fontWeight: "bold",
                color: "var(--app-text)",
                margin: 2,
                width: "300px",
                borderRadius: "10px",
                "&:hover": {
                    color: "var(--app-text)",
                    backgroundColor: "transparent",
                },
            }}
        >
            {"Messages"}
        </Box>
    );
}
