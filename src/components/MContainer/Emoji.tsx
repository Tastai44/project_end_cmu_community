import { useState, useEffect } from "react";
import { Box, Paper, Grid, IconButton, Divider } from "@mui/material";
import CancelIcon from "@mui/icons-material/Cancel";
import { styleBoxEmoji } from "../../utils/styleBox";
import { EMOTION_EMOJIS } from "../../helper/emoji";

interface IHandle {
    handleClose: () => void;
    handleChangeEmoji: (e: string) => void;
}

export default function Emoji({ handleClose, handleChangeEmoji }: IHandle) {
    const emotionEmojis = EMOTION_EMOJIS;
    const [emojiKey, setEmojiKey] = useState("");

    useEffect(() => {
        handleChangeEmoji(emojiKey);
        if (emojiKey) {
            handleClose();
        }
    }, [emojiKey, handleChangeEmoji, handleClose]);

    const handleGetEmoji = (e: string) => {
        setEmojiKey(e);
    };

    return (
        <Box sx={styleBoxEmoji}>
            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <IconButton aria-label="Close" onClick={handleClose}>
                    <CancelIcon />
                </IconButton>
            </Box>
            <Box
                sx={{
                    display: "flex",
                    fontSize: "25px",
                    justifyContent: "left",
                    pb: 1,
                }}
            >
                Emoji Feeling
            </Box>
            <Divider sx={{ background: "var(--app-divider)", marginBottom: 3 }} />
            <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
                {emotionEmojis.map((emoji) => (
                    <Grid item xs={4} key={emoji.unified}>
                        <Paper
                            component="button"
                            type="button"
                            aria-label={emoji.shortName.replace(/_/g, " ")}
                            title={emoji.shortName.replace(/_/g, " ")}
                            sx={{
                                width: "100%",
                                py: 0.5,
                                border: 0,
                                font: "inherit",
                                fontSize: 24,
                                color: "inherit",
                                cursor: "pointer",
                                textAlign: "center",
                                "&:hover": {
                                    backgroundColor: "var(--app-primary-soft)",
                                },
                            }}
                            onClick={() => handleGetEmoji(emoji.unified)}
                        >
                            {String.fromCodePoint(parseInt(emoji.unified, 16))}
                        </Paper>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
}
