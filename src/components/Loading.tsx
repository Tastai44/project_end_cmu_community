import { CircularProgress, Modal, Paper, Typography } from '@mui/material';
import { styleLoading } from '../utils/styleBox';

interface ILoading {
    openLoading: boolean;
    /** Text next to the spinner. */
    label?: string;
}

/**
 * Blocking overlay for actions in progress (saving, signing in). For content that is still
 * loading, show a skeleton from `components/ui` instead so the page stays usable.
 */
export default function Loading({ openLoading, label = "Please wait..." }: ILoading) {
    return (
        <Modal open={openLoading} aria-label={label}>
            <Paper
                role="status"
                aria-live="polite"
                sx={{ ...styleLoading, display: "flex", alignItems: "center", gap: 2, px: 3, py: 2, boxShadow: "var(--app-shadow-menu)" }}
            >
                <CircularProgress size={28} />
                <Typography variant="subtitle1">{label}</Typography>
            </Paper>
        </Modal>
    );
}
