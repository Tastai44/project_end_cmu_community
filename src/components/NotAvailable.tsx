import { Box, Button, Paper, Typography } from "@mui/material";
import { NavLink } from "react-router-dom";

interface NotAvailableProps {
	/** What was not found, e.g. "group" or "event". */
	kind: string;
	backTo: string;
	backLabel: string;
}

/** Shown on detail pages when the item was deleted or the link is wrong. */
export default function NotAvailable({ kind, backTo, backLabel }: NotAvailableProps) {
	return (
		<Box sx={{ display: "flex", justifyContent: "center", px: 2, py: 6 }}>
			<Paper sx={{ p: 4, maxWidth: 420, textAlign: "center" }}>
				<Typography component="h1" sx={{ fontSize: 20, fontWeight: 700, mb: 1 }}>This {kind} isn't available</Typography>
				<Typography sx={{ color: "text.secondary", mb: 3 }}>
					It may have been deleted, or the link may be incorrect.
				</Typography>
				<Button component={NavLink} to={backTo} variant="contained">
					{backLabel}
				</Button>
			</Paper>
		</Box>
	);
}
