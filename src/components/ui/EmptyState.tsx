import { ReactNode } from "react";
import { Box, Button, Typography } from "@mui/material";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

interface EmptyStateProps {
	title: ReactNode;
	description?: ReactNode;
	icon?: ReactNode;
	/** A next step for the user, e.g. a "Create post" button. */
	action?: ReactNode;
	/** Less padding, for sidebars and small cards. */
	compact?: boolean;
}

/** Shown in place of an empty list: says what's missing and what to do next. */
export default function EmptyState({ title, description, icon, action, compact }: EmptyStateProps) {
	return (
		<Box
			role="status"
			sx={{
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				textAlign: "center",
				gap: 1,
				py: compact ? 3 : 6,
				px: 2,
				color: "text.secondary",
			}}
		>
			<Box
				aria-hidden
				sx={{
					width: compact ? 48 : 64,
					height: compact ? 48 : 64,
					borderRadius: "50%",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					bgcolor: "var(--app-surface)",
					color: "text.secondary",
					mb: 0.5,
					"& svg": { fontSize: compact ? 26 : 32 },
				}}
			>
				{icon ?? <InboxOutlinedIcon />}
			</Box>
			<Typography variant={compact ? "subtitle1" : "h3"} component="p" color="text.primary">
				{title}
			</Typography>
			{description && (
				<Typography variant="body1" sx={{ maxWidth: 420 }}>
					{description}
				</Typography>
			)}
			{action && <Box sx={{ mt: 1 }}>{action}</Box>}
		</Box>
	);
}

interface ErrorStateProps {
	title?: ReactNode;
	description?: ReactNode;
	onRetry?: () => void;
	compact?: boolean;
}

/** Friendly error message with an optional retry button. */
export function ErrorState({
	title = "Something went wrong",
	description = "We couldn't load this. Check your connection and try again.",
	onRetry,
	compact,
}: ErrorStateProps) {
	return (
		<EmptyState
			compact={compact}
			icon={<ErrorOutlineIcon />}
			title={title}
			description={description}
			action={onRetry && <Button variant="contained" onClick={onRetry}>Try again</Button>}
		/>
	);
}
