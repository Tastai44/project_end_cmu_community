import { ReactNode, useId } from "react";
import { Box, Paper, SxProps, Theme, Typography } from "@mui/material";

interface SectionCardProps {
	title?: ReactNode;
	/** Shown at the right of the title row (e.g. a "See all" link). */
	action?: ReactNode;
	children: ReactNode;
	/** Remove the body padding, e.g. for full-bleed lists or images. */
	disablePadding?: boolean;
	sx?: SxProps<Theme>;
}

/** White card with an optional title row: the standard container for page sections and sidebar widgets. */
export default function SectionCard({ title, action, children, disablePadding, sx }: SectionCardProps) {
	const titleId = useId();
	return (
		<Paper component="section" aria-labelledby={title ? titleId : undefined} sx={[{ overflow: "hidden" }, ...(Array.isArray(sx) ? sx : [sx])]}>
			{(title || action) && (
				<Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, px: 2, pt: 1.5, pb: disablePadding ? 1 : 0 }}>
					{title && (
						<Typography id={titleId} variant="h6" component="h2">
							{title}
						</Typography>
					)}
					{action}
				</Box>
			)}
			<Box sx={disablePadding ? undefined : { p: 2 }}>{children}</Box>
		</Paper>
	);
}
