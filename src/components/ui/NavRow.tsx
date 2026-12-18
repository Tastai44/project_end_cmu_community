import { ReactNode } from "react";
import { Box, ListItem, ListItemButton, ListItemText } from "@mui/material";
import { NavLink } from "react-router-dom";

interface NavRowProps {
	/** Link target. Omit and pass `onClick` for an action row. */
	to?: string;
	end?: boolean;
	onClick?: () => void;
	label: ReactNode;
	secondary?: ReactNode;
	/** Avatar or icon. Plain icons are put in a round tinted chip; pass `iconColor` to color them. */
	icon: ReactNode;
	/** True when `icon` is already a finished avatar/picture (no chip around it). */
	rawIcon?: boolean;
	iconColor?: string;
	/** Content at the right edge (badge, switch, chevron). */
	trailing?: ReactNode;
}

const rowSx = {
	py: 0.75,
	px: 1,
	minHeight: 44,
	color: "text.primary",
	"&:hover": { bgcolor: "var(--app-surface-hover)" },
	"&.active": { bgcolor: "var(--app-primary-soft)", color: "var(--app-primary-text)" },
	"&.active .MuiListItemText-primary": { fontWeight: 600 },
} as const;

/** Sidebar / menu row: round icon or avatar, label, optional secondary text. Active links are tinted purple. */
export default function NavRow({ to, end, onClick, label, secondary, icon, rawIcon, iconColor, trailing }: NavRowProps) {
	const content = (
		<>
			{rawIcon ? (
				<Box sx={{ mr: 1.5, display: "flex", flexShrink: 0 }}>{icon}</Box>
			) : (
				<Box
					aria-hidden
					sx={{
						width: 36,
						height: 36,
						mr: 1.5,
						flexShrink: 0,
						borderRadius: "50%",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						bgcolor: "var(--app-surface-strong)",
						color: iconColor ?? "text.primary",
					}}
				>
					{icon}
				</Box>
			)}
			<ListItemText
				primary={label}
				secondary={secondary}
				primaryTypographyProps={{ fontWeight: 500, fontSize: 15, noWrap: true }}
				secondaryTypographyProps={{ fontSize: 13, noWrap: true }}
				sx={{ my: 0, minWidth: 0 }}
			/>
			{trailing}
		</>
	);

	return (
		<ListItem disablePadding>
			{to ? (
				<ListItemButton component={NavLink} to={to} end={end} onClick={onClick} sx={rowSx}>
					{content}
				</ListItemButton>
			) : onClick ? (
				<ListItemButton onClick={onClick} sx={rowSx}>
					{content}
				</ListItemButton>
			) : (
				// Information only (no link or action): not focusable, no hover.
				<Box sx={{ ...rowSx, display: "flex", alignItems: "center", width: "100%", "&:hover": undefined }}>{content}</Box>
			)}
		</ListItem>
	);
}
