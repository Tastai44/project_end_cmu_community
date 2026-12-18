import { ReactNode } from "react";
import { Box, Button, Divider, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

/** Title row of a popup form, with a close button. Give the popup `aria-labelledby={id}`. */
export function FormHeader({ title, onClose, id = "form-dialog-title" }: { title: ReactNode; onClose: () => void; id?: string }) {
	return (
		<>
			<Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 1.5 }}>
				<Typography id={id} variant="h2" sx={{ fontSize: 20 }}>
					{title}
				</Typography>
				<IconButton aria-label="Close" onClick={onClose} sx={{ mr: -1 }}>
					<CloseIcon />
				</IconButton>
			</Box>
			<Divider sx={{ mb: 2 }} />
		</>
	);
}

/** Turns ["a group name", "a cover photo"] into "Add a group name and a cover photo." */
function missingText(missing: string[]): string {
	if (missing.length === 0) return "";
	const list = missing.length === 1 ? missing[0] : `${missing.slice(0, -1).join(", ")} and ${missing[missing.length - 1]}`;
	return `Add ${list} to continue.`;
}

interface FormActionsProps {
	onCancel: () => void;
	onSubmit: () => void;
	submitLabel: string;
	/** What the user still has to fill in; the submit button stays disabled and this is said out loud. */
	missing?: string[];
	busy?: boolean;
}

/** Cancel / submit row of a popup form. When fields are missing it says which ones instead of silently disabling. */
export function FormActions({ onCancel, onSubmit, submitLabel, missing = [], busy }: FormActionsProps) {
	const hint = missingText(missing);
	return (
		<Box sx={{ mt: 2 }}>
			{hint && (
				<Typography variant="body2" color="text.secondary" role="status" sx={{ mb: 1, textAlign: "right" }}>
					{hint}
				</Typography>
			)}
			<Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
				<Button onClick={onCancel} sx={{ bgcolor: "var(--app-surface-strong)", color: "var(--app-text)", "&:hover": { bgcolor: "var(--app-divider)" } }}>
					Cancel
				</Button>
				<Button variant="contained" onClick={onSubmit} disabled={missing.length > 0 || busy}>
					{submitLabel}
				</Button>
			</Box>
		</Box>
	);
}
